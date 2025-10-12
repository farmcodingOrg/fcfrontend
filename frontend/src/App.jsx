import React, { useState, useEffect, useRef, useCallback } from 'react';

import {
  UserProfile, DeviceStatus, WeatherData, UserSettings, EventLog, Mission, ModalType, ChartDataPoint, User
} from './types';
import { CROPS, getXpForNextLevel, DEFAULT_PROFILE, ADMIN_UIDS, WMO_CODES, BUTTERHEAD_COURSE } from './constants';

import { SunIcon, MoonIcon, CodeIcon } from './components/Icons';

import { auth, signInWithGoogle, db, isFirebaseConfigured } from "./services/firebaseService";
import { onAuthStateChanged } from "firebase/auth";
import { ref, set, onValue, off, get, update } from "firebase/database";

import { generateBlocksFromPrompt } from './services/geminiService';
import { addEventLog, sendCommand } from "./services/apiServices";

import { checkMission } from './utils/missionChecker';
import { EVENT_MAP } from './utils/eventMap';

import BlocklyWorkspace from './components/BlocklyWorkspace';
import SensorChart from './components/dashboards/SensorChart';
import Tutorial from './components/Tutorial';

import {
  CctvModal, SettingsModal, CodeViewModal, AiAssistantModal, AiBlockGeneratorModal
} from './components/modals/TinyModals';
import StoreModal from './components/modals/StoreModal';
import AdminModal from './components/modals/AdminModal';
import WeeklyCourseModal from './components/modals/WeeklyCourseModal';
import LoginScreen from './components/LoginScreen';
import LoadingScreen from './components/LoadingScreen';
import ControlPanel from './components/ControlPanel';
import TopInfoBar from './components/dashboards/TopInfoBar';
import AlertBanner from './components/AlertBanner';
import OtaCard from './components/OtaCard';
import UserMenu from './components/dashboards/UserMenu';
import UserProfileCard from './components/dashboards/UserProfileCard';

import './App.css'

const App = () => {
  const [theme, setTheme] = useState('dark');
  const [activeModal, setActiveModal] = useState(null);
  const [alert, setAlert] = useState({ message: '', type: 'info', show: false });

  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [latestStatus, setLatestStatus] = useState({
          "temperature": 0,
          "humidity": 0,
          "soil_moisture": 0,
          "soil_moisture2": 0,   
          "co2": 0,
          "lux": 0,
          "pump_status": "OFF",
          "led_status": "OFF",
          "fan_status": "OFF",
          "flap_status": "CLOSE",
          "lcd_status": "OFF"
        });

  const [chartData, setChartData] = useState([]);
  const [weatherData, setWeatherData] = useState({ temperature: 0, humidity: 0, description: "정보 없음" });
  const [locationName, setLocationName] = useState('위치 확인 중...');
  const [currentTime, setCurrentTime] = useState(new Date());

  const [userSettings, setUserSettings] = useState({ highTemp: 30, lowTemp: 10 });
  const [userProfile, setUserProfile] = useState(DEFAULT_PROFILE);
  const [isOtaMenuVisible, setOtaMenuVisible] = useState(false);

  const [isTutorialActive, setIsTutorialActive] = useState(true);

  const blocklyEditorRef = useRef(null);
  const [blocklyCode, setBlocklyCode] = useState('');
  const [isGeneratingBlocks, setIsGeneratingBlocks] = useState(false);
  const [aiHint, setAiHint] = useState("");

  const [eventLogs, setEventLogs] = useState([]);
  const [activeMission, setActiveMission] = useState(null);

  // ===== courses 구독 =====
  const [courses, setCourses] = useState(null);

  useEffect(() => {
    if (!user) return;

    const coursesRef = ref(db, `users/${user.uid}/courses`);
    const cb = (snap) => {
      if (snap.val()) setCourses(snap.val());
    };
    onValue(coursesRef, cb);

    return () => off(coursesRef, "value", cb);
  }, [user]);

  // ===== 알림 =====
  const showAlert = useCallback((message, type) => {
    setAlert({ message, type, show: true });
    setTimeout(() => setAlert(prev => ({ ...prev, show: false })), 5000);
  }, []);


  const lastLogRef = useRef({ message: null, timestamp: 0 });

  const logAndAlert = useCallback(async (eventKey, payload) => {
    if (!user) return;
    const { message, icon, type } = EVENT_MAP[eventKey](payload);
    const now = Date.now();
    const skip =
      lastLogRef.current.message === message &&
      now - lastLogRef.current.timestamp < 2000;
  
    console.log("[LOG]", {
      eventKey,
      message,
      skip,
      now,
      last: lastLogRef.current,
    });
  
    if (skip) return;
  
    lastLogRef.current = { message, timestamp: now };
  
    try {
      await addEventLog(user.uid, message, icon);
      console.log("[LOG:pushed]", { uid: user.uid, message, icon });
      showAlert(message, type);
    } catch (err) {
      console.log("[LOG:error]", err);
    }
  }, [user, showAlert]);
  
// ===== Auth =====
useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
    setIsAuthLoading(false);
    if (!currentUser) {
      setUser(null);
      return;
    }
    setUser(currentUser);

    const uid = currentUser.uid;
    const userRef = ref(db, `users/${uid}`);
    const snapshot = await get(userRef);
    const userData = snapshot.val();

    // 🟩 1️⃣ UID 인덱스 등록 (UNO R4가 user_keys에서 탐색)
    await set(ref(db, `user_keys/${uid}`), true);

    if (!snapshot.exists()) {
      // ✅ 새 유저일 때 전체 기본 구조
      const baseData = {
        esp_ip: {
          esp1: "",
          esp2: ""
        },
        profile: {
          ...DEFAULT_PROFILE,
          email: currentUser.email,
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
          createdAt: Date.now(),
        },
        purchases: {},
        eventLogs: {},
        smartfarm: { status: latestStatus, commands: {} },
        courses: {
          butterhead: {
            ...BUTTERHEAD_COURSE[0],
            weeks: Object.fromEntries(
              BUTTERHEAD_COURSE[0].weeks.map((w, wi) => [
                wi,
                {
                  ...w,
                  missions: Object.fromEntries(
                    w.missions.map((m, mi) => [
                      mi,
                      {
                        ...m,
                        status: mi === 0 && wi === 0 ? "unlocked" : "locked",
                      },
                    ])
                  ),
                },
              ])
            ),
          },
        },
      };
      await set(userRef, baseData);
      console.log(`✅ 새 사용자 등록 및 user_keys 연결 완료: ${uid}`);
    } else {
      // ✅ 기존 유저 → courses 없으면 추가
      if (!userData.courses) {
        const coursesRef = ref(db, `users/${uid}/courses`);
        await set(coursesRef, {
          butterhead: {
            ...BUTTERHEAD_COURSE[0],
            weeks: Object.fromEntries(
              BUTTERHEAD_COURSE[0].weeks.map((w, wi) => [
                wi,
                {
                  ...w,
                  missions: Object.fromEntries(
                    w.missions.map((m, mi) => [
                      mi,
                      {
                        ...m,
                        status: mi === 0 && wi === 0 ? "unlocked" : "locked",
                      },
                    ])
                  ),
                },
              ])
            ),
          },
        });
      }
    }

    setIsAdmin(ADMIN_UIDS?.includes(uid));
  });

  return () => unsubscribe();
}, []);


  // ===== 프로필 구독 =====
  useEffect(() => {
    if (!user) return;
    const profileRef = ref(db, `users/${user.uid}/profile`);
    const cb = (snap) => {
      if (snap.val()) {
        const profile = snap.val();
        setUserProfile(profile);
        if (!profile.tutorialCompleted) {
          setIsTutorialActive(true);
        } else {
          setIsTutorialActive(false);
        }
      }
    };
    onValue(profileRef, cb);
  return () => off(profileRef, 'value', cb);
  }, [user]);

  // ===== 상태 구독 =====
  useEffect(() => {
    if (!user) return;
    const statusRef = ref(db, `users/${user.uid}/smartfarm/status`);
    const cb = (snap) => setLatestStatus(snap.val() || latestStatus);
    onValue(statusRef, cb);
    return () => off(statusRef, "value", cb);
  }, [user]);

  // ===== 로그 구독 =====
  useEffect(() => {
    if (!user) return;
    const logsRef = ref(db, `users/${user.uid}/eventLogs`);
    const cb = (snap) => {
      const v = snap.val() || {};
      const arr = Object.entries(v).map(([id, log]) => ({
        id, ...log,
        time: new Date(log.timestamp || Date.now()).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      })).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setEventLogs(arr.slice(0, 50));
    };
    onValue(logsRef, cb);
    return () => off(logsRef, 'value', cb);
  }, [user]);

  useEffect(() => {
    if (!activeMission || !user) return;
  
    const filteredLogs = eventLogs.filter((log) => {
      const ts =
        typeof log.timestamp === "string"
          ? new Date(log.timestamp).getTime()
          : log.timestamp || 0;
      return ts >= (activeMission.startTime || 0);
    });
  
    const currentVal =
      activeMission.checkTarget
        ? latestStatus[activeMission.checkTarget]
        : undefined;
  
    console.log("[MCHK:trigger]", {
      missionId: activeMission.id,
      title: activeMission.title,
      type: activeMission.type,
      startTime: activeMission.startTime,
      checkTarget: activeMission.checkTarget,
      currentVal,
      eventLogsTotal: eventLogs.length,
      logsSinceStart: filteredLogs.length,
    });
  
    const success = checkMission(
      activeMission,
      latestStatus,
      filteredLogs,
      userProfile,
      blocklyCode,
      courses
    );
  
    console.log("[MCHK:result]", { missionId: activeMission.id, success });
  
    if (success) {
      const missionRef = ref(
        db,
        `users/${user.uid}/courses/butterhead/weeks/${activeMission.weekIndex}/missions/${activeMission.missionIndex}/status`
      );
  
      get(missionRef).then((snap) => {
        if (snap.val() === "cleared") {
          console.log("[MCHK:already-cleared]", activeMission.id);
          return;
        }
  
        set(missionRef, "cleared");
        console.log("[MCHK:set-cleared]", activeMission.id);
        logAndAlert("MISSION_SUCCESS", activeMission.title);
  
        const profileRef = ref(db, `users/${user.uid}/profile`);
        get(profileRef).then((profileSnap) => {
          const profile = profileSnap.val() || {};
          const currentLevel = profile.level ?? 1;
          const currentXp = profile.xp ?? 0;
          const currentCoins = profile.coins ?? 100;
  
          const newXp = currentXp + 20;
          const xpForNext = getXpForNextLevel(currentLevel);
  
          if (newXp >= xpForNext) {
            update(profileRef, {
              level: currentLevel + 1,
              xp: newXp - xpForNext,
              coins: currentCoins + 10,
            });
            console.log("[MCHK:level-up]", { from: currentLevel, to: currentLevel + 1 });
          } else {
            update(profileRef, {
              level: currentLevel,
              xp: newXp,
              coins: currentCoins + 10,
            });
            console.log("[MCHK:xp-up]", { level: currentLevel, xp: newXp });
          }
        });
      });
  
      if (activeMission.nextMissionId) {
        const allWeeksRef = ref(db, `users/${user.uid}/courses/butterhead/weeks`);
        get(allWeeksRef).then((snap) => {
          if (!snap.exists()) return;
          const weeks = snap.val();
          Object.entries(weeks).forEach(([wi, w]) => {
            Object.entries(w.missions).forEach(([mi, m]) => {
              if (m.id === activeMission.nextMissionId) {
                const nextRef = ref(
                  db,
                  `users/${user.uid}/courses/butterhead/weeks/${wi}/missions/${mi}/status`
                );
                set(nextRef, "unlocked");
                console.log("[MCHK:unlock-next]", { nextId: m.id, wi, mi });
              }
            });
          });
        });
      }
    }
  }, [latestStatus, activeMission, user, blocklyCode, eventLogs, userProfile, courses]);
  

  // ===== 명령 실행 =====
  const handleCommand = useCallback((cmd) => {
    if (!user) return;

    const newStatus = { ...latestStatus };
    switch (cmd) {
      case "led_on": newStatus.led_status = "ON"; break;
      case "led_off": newStatus.led_status = "OFF"; break;
      case "pump_on": newStatus.pump_status = "ON"; break;
      case "pump_off": newStatus.pump_status = "OFF"; break;
      case "fan_on": newStatus.fan_status = "ON"; break;
      case "fan_off": newStatus.fan_status = "OFF"; break;
      default: break;
    }

    const statusRef = ref(db, `users/${user.uid}/smartfarm/status`);
    update(statusRef, newStatus);

    sendCommand(user.uid, cmd);
    logAndAlert("COMMAND", cmd);
    setLatestStatus(newStatus);
  }, [user, latestStatus, logAndAlert]);

  const handlePurchaseCourse = async (cropId) => {
    if (!user) return;
    const profileRef = ref(db, `users/${user.uid}/profile`);
    await update(profileRef, { currentCrop: cropId }); 
    logAndAlert("COURSE_PURCHASE", cropId);
    setActiveModal("mission");
  };
  

  const startMission = useCallback((mission) => {
    if (!mission || !user) return;
    const started = { ...mission, startTime: Date.now() };
    setActiveMission(started);
    logAndAlert("MISSION_START", started.title);
  }, [user, logAndAlert]);

  // ===== 블록코드 실행 =====
  const runBlocklyCode = async () => {
    if (!blocklyEditorRef.current || !userProfile) return;
    const code = blocklyEditorRef.current.getJsCode();
    logAndAlert("CODE_RUN_START");

    try {
      const currentStatusForEval = { ...latestStatus };

      const getSensorValue = (key) => currentStatusForEval[key] ?? 0;
      const getSettingValue = (key) => userSettings[key];
      const addLog = (message) => logAndAlert("COMMAND", message);
      const getCurrentHour = () => currentTime.getHours();
      const getWeatherData = (type) => weatherData[type] ?? 0;
      const applyCooldown = async (device, seconds) => {
        logAndAlert("COMMAND", `${device}에 ${seconds}초 쿨다운 적용`);
        await new Promise((resolve) => setTimeout(resolve, 10));
      };

      const asyncFunc = new Function(
        "uploadCodeToFirebase",
        "getSensorValue",
        "getSettingValue",
        "addLog",
        "getCurrentHour",
        "getWeatherData",
        "applyCooldown",
        `return (async () => { ${code} })();`
      );

      await asyncFunc(
        handleCommand,
        getSensorValue,
        getSettingValue,
        addLog,
        getCurrentHour,
        getWeatherData,
        applyCooldown
      );

      logAndAlert("CODE_RUN_DONE");
    } catch (e) {
      logAndAlert("CODE_ERROR", e.message);
    }
  };

  // ===== 차트 업데이트 & 온도 경고 =====
  const prevTempRef = useRef(null);

  useEffect(() => {
    const now = new Date();
    const newPoint = {
      time: now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      Temperature: latestStatus.temperature ?? null,
      Humidity: latestStatus.humidity ?? null,
      'Soil Moisture': latestStatus.soil_moisture ?? null,
      CO2: latestStatus.co2 ?? null,
      Lux: latestStatus.lux ?? null,
    };
    setChartData(prev => [...prev.slice(-29), newPoint]);

    if (latestStatus.temperature !== undefined) {
      if (latestStatus.temperature > userSettings.highTemp) logAndAlert("TEMP_HIGH", latestStatus.temperature);
      else if (latestStatus.temperature < userSettings.lowTemp) logAndAlert("TEMP_LOW", latestStatus.temperature);
      prevTempRef.current = latestStatus.temperature;
    }
  }, [latestStatus.temperature, userSettings]);

  // ===== 날씨 API =====
  useEffect(() => {
    const fetchWeather = async (lat, lon) => {
      try {
        const [weatherPromise, geocodePromise] = await Promise.allSettled([
          fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=Asia%2FSeoul`),
          fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=ko`)
        ]);
        if (geocodePromise.status === 'fulfilled' && geocodePromise.value.ok) {
          const geocodeData = await geocodePromise.value.json();
          setLocationName(geocodeData.city || geocodeData.principalSubdivision || "위치 정보 없음");
        } else setLocationName("위치 정보 로드 실패");

        if (weatherPromise.status === 'fulfilled' && weatherPromise.value.ok) {
          const weatherDataApi = await weatherPromise.value.json();
          const w = weatherDataApi.current;
          setWeatherData({
            temperature: w?.temperature_2m ?? 0,
            humidity: w?.relative_humidity_2m ?? 0,
            description: WMO_CODES[w?.weather_code] || "정보 없음"
          });
        } else setWeatherData({ temperature: 0, humidity: 0, description: "정보 없음" });
      } catch (e) {
        setLocationName("정보 처리 중 오류 발생");
        setWeatherData({ temperature: 0, humidity: 0, description: "정보 없음" });
      }
    };
    let watchId = null;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => fetchWeather(37.57, 126.98),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else fetchWeather(37.57, 126.98);
    return () => { if (watchId !== null) navigator.geolocation.clearWatch(watchId); };
  }, []);

  // ===== 시간 틱 =====
  useEffect(() => {
    const timerId = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-900 pb-8">
      {isAuthLoading ? (
        <LoadingScreen />
      ) : !user ? (
        <LoginScreen onLogin={signInWithGoogle} isFirebaseConfigured={isFirebaseConfigured} />
      ) : (
        <>
          {isTutorialActive && (
            <Tutorial 
              onClose={() => {
                setIsTutorialActive(false); 
                if (user) {
                  const profileRef = ref(db, `users/${user.uid}/profile`);
                  update(profileRef, { tutorialCompleted: true });
                }
                if (!userProfile?.currentCrop) {
                  setActiveModal("store");
                }
              }}
            />
          )}

          <header className="bg-gradient-to-r from-blue-500 to-green-400 text-white p-6 text-center shadow-md relative">
            <div className="absolute top-4 right-4 flex items-center gap-4">
              {user && <UserMenu user={user} isAdmin={isAdmin} />}
              <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-white/20">
                {theme === 'light' ? <MoonIcon className="w-6 h-6"/> : <SunIcon className="w-6 h-6"/>}
              </button>
            </div>
            <h1 className="text-4xl font-bold mb-4 mt-2">🌱 팜코딩 (FARMCODING) 🌱</h1>
            <h4>AI와 블록코딩으로 나만의 스마트팜 만들기</h4>
          </header>
          <TopInfoBar status={latestStatus} weather={weatherData} location={locationName} time={currentTime} />
          <AlertBanner message={alert.message} show={alert.show} type={alert.type} />
          <main className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div id="blockly-editor-wrapper" className="bg-gray-900 rounded-xl shadow-lg h-full p-4 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <CodeIcon className="w-6 h-6 text-white" />
                    <p className="text-white">블록 코딩</p>
                    <button
                      id="run-code-button"
                      onClick={runBlocklyCode}
                      className="col-span-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-green-400 text-white font-semibold text-base transition ml-4"
                    >
                      코드 실행
                    </button>
                  </h3>
                  <button
                    id="ai-block-generator-button"
                    onClick={() => { if (!activeMission || activeMission.type === "askAI") setActiveModal("ai-block"); }}
                    disabled={!!activeMission && activeMission.type !== "askAI"}
                    className={`col-span-2 px-4 py-2 rounded-lg font-semibold transition bg-gray-900 
                      ${activeMission && activeMission.type !== "askAI" ? "cursor-not-allowed" : ""}
                    `}
                  >
                    <span className="bg-gradient-to-r from-blue-500 to-green-400 bg-clip-text text-transparent text-xl">
                      {activeMission
                        ? activeMission.type === "askAI" ? `${activeMission.title}` : activeMission.title
                        : "AI에게 묻기"}
                    </span>
                  </button>
                </div>
                <div className="flex-grow">
                  <BlocklyWorkspace ref={blocklyEditorRef} onCodeChange={setBlocklyCode} />
                </div>
              </div>
            </div>
            <div className="lg:col-span-1 flex flex-col gap-6">
              {userProfile && (<UserProfileCard user={user} profile={userProfile} />)}
              <ControlPanel
                onCommand={handleCommand}
                onStartMission={(m) => startMission(m)}
                onOpenModal={setActiveModal}
                onStartTutorial={isTutorialActive}
                latestStatus={latestStatus}
                eventLogs={eventLogs}
                isAdmin={isAdmin}
                activeMission={activeMission}
              />
              <div className="bg-gray-800 shadow-md rounded-2xl p-6 w-full max-w-md">
                <SensorChart data={chartData} />
              </div>
              {isOtaMenuVisible && <OtaCard addEventLog={addEventLog} showAlert={showAlert} />}
            </div>
          </main>
          {activeModal === 'cctv' && <CctvModal onClose={() => setActiveModal(null)} />}
          {activeModal === 'settings' && <SettingsModal onClose={() => setActiveModal(null)} onSave={() => {}} currentSettings={userSettings} />}
          {activeModal === 'code' && <CodeViewModal code={blocklyCode} onClose={() => setActiveModal(null)} />}
          {activeModal === 'mission' && user && (
            <WeeklyCourseModal
              onClose={() => setActiveModal(null)}
              onStartMission={(m) => {
                startMission(m);           
                setActiveModal(null);
              }}
              onOpenStore={() => setActiveModal("store")}
              userId={user.uid}
              userProfile={userProfile}
              activeMission={activeMission}
            />
          )}

          {activeModal === 'ai' && <AiAssistantModal status={latestStatus} onClose={() => setActiveModal(null)} />}
          {activeModal === 'ai-block' && (
            <AiBlockGeneratorModal
            onClose={() => setActiveModal(null)}
            onGenerate={async (prompt) => {
              setActiveMission((prev) => prev ? { ...prev, lastPrompt: prompt } : prev);
          
              try {
                setIsGeneratingBlocks(true);
                const { hint } = await generateBlocksFromPrompt(prompt, activeMission, latestStatus, userProfile);
                setAiHint(hint);
                logAndAlert("ASK_AI", prompt); 
              } finally {
                setIsGeneratingBlocks(false);
              }
            }}
            isLoading={isGeneratingBlocks}
            hint={aiHint}
          />
          
          )}
          {activeModal === 'store' && userProfile && (
            <StoreModal onClose={() => setActiveModal(null)} profile={userProfile} onPurchaseCourse={handlePurchaseCourse} />
          )}
          {activeModal === 'admin' && isAdmin && (
            <AdminModal onClose={() => setActiveModal(null)} db={db} showAlert={showAlert} />
          )}
        </>
      )}
    </div>
  );
};

export default App;
