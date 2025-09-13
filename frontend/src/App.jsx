import React, { useState, useEffect, useRef, useCallback } from 'react';

import { UserProfile, DeviceStatus, WeatherData, UserSettings, EventLog, Mission, ModalType, ChartDataPoint, User } from './types';
import { CROPS, getXpForNextLevel, XP_PER_CHECKIN, XP_PER_MISSION, DEFAULT_PROFILE, COINS_PER_MISSION, COINS_PER_CHECKIN, STORE_ITEMS, PHYSICAL_STORE_ITEMS, ADMIN_UIDS, WMO_CODES, BUTTERHEAD_COURSE } from './constants';
import { SunIcon, MoonIcon, CodeIcon, SparklesIcon } from './components/Icons';

import { auth, signInWithGoogle, logout, db, isFirebaseConfigured } 
  from "./services/firebaseService";
import { onAuthStateChanged } from "firebase/auth";
import { ref, set, onValue, off} from "firebase/database";

import { getAiAssistantResponse, generateBlocksFromPrompt } from './services/geminiService';

import { checkMission, findMissionById, executeMission } from './utils/missionChecker';

import BlocklyWorkspace from './components/BlocklyWorkspace';
import SensorChart from './components/dashboards/SensorChart';
import Tutorial from './components/Tutorial';

import { CctvModal, SettingsModal, CodeViewModal, AiAssistantModal, AiBlockGeneratorModal } from './components/modals/TinyModals';
import CropSelectionModal from './components/modals/CropSelectionModal';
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

const TUTORIAL_STEPS = [
  { selector: 'body', title: '🌱 팜코딩에 오신 것을 환영합니다!', content: 'AI와 블록코딩으로 스마트팜을 제어하는 방법을 안내합니다.', position: 'center' },
  { selector: '#control-panel-card', title: '🕹️ 제어판', content: '펌프, LED 같은 장치를 제어하거나 AI 농부에게 질문하세요.', position: 'left' },
  { selector: '#blockly-editor-wrapper', title: '🤖 블록 코딩', content: '블록을 조합해 자동화 규칙을 만드세요.', position: 'right' },
  { selector: '#ai-block-generator-button', title: '✨ AI 힌트 생성', content: '문장으로 입력하면 AI가 블록을 만들어줍니다!', position: 'bottom' },
  { selector: '#run-code-button', title: '🚀 코드 실행', content: '만든 코드를 실행합니다.', position: 'top' },
  { selector: '#event-log-container', title: '📰 이벤트 로그', content: '코드 실행 결과나 알림이 여기에 표시됩니다.', position: 'top' },
  { selector: '#missions-button', title: '🏆 도전과제', content: '코딩 실력을 키울 수 있는 도전과제를 확인하세요.', position: 'top' },
];

const App = () => {
  const [theme, setTheme] = useState('dark');

  const [activeModal, setActiveModal] = useState(null);

  const [alert, setAlert] = useState({ message: '', type: 'info', show: false });

  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [latestStatus, setLatestStatus] = useState({
    temperature: 24.5,
    humidity: 65,
    soil_moisture: 750,
    co2: 600,
    lux: 8000,
    pump_status: 'OFF',
    led_status: 'OFF',
    fan_status: 'OFF',
    flap_status: 'CLOSE',
  });

  const [chartData, setChartData] = useState([]);
  const [weatherData, setWeatherData] = useState({});
  const [locationName, setLocationName] = useState('위치 확인 중...');
  const [currentTime, setCurrentTime] = useState(new Date());

  const [userSettings, setUserSettings] = useState({ highTemp: 30, lowTemp: 10 });
  const [userProfile, setUserProfile] = useState(DEFAULT_PROFILE);
  const [isOtaMenuVisible, setOtaMenuVisible] = useState(false);
  
  const [isTutorialActive, setIsTutorialActive] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  const blocklyEditorRef = useRef(null);
  const [blocklyCode, setBlocklyCode] = useState('');
  const [isGeneratingBlocks, setIsGeneratingBlocks] = useState(false);
  const [aiHint, setAiHint] = useState("")

  const [eventLogs, setEventLogs] = useState([]);
  const [activeMission, setActiveMission] = useState(null);

  const mockStatusRef = useRef({
    temperature: 24.5,
    humidity: 65,
    soil_moisture: 750,
    co2: 600,
    lux: 8000,
    pump_status: 'OFF',
    led_status: 'OFF',
    fan_status: 'OFF',
    flap_status: 'CLOSE',
  });

  // firebase google auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const addEventLog = useCallback((message, icon) => {
    const newLog = {
      id: crypto.randomUUID(),      // 고유 식별자는 UUID로
      message,
      icon,
      timestamp: Date.now(), 
      time: new Date().toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    
    setEventLogs((prev) => [newLog, ...prev.slice(0, 19)]);
  }, []);

  const showAlert = useCallback((message, type) => {
    setAlert({ message, type, show: true });
    setTimeout(() => setAlert((prev) => ({ ...prev, show: false })), 5000);
  }, []);

  const startTutorial = () => {
    setTutorialStep(0);
    setIsTutorialActive(true);
  };


  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const handleGuestMode = () => {
    console.log("게스트 모드 실행");
  };
  const handleCommand = (cmd) => {
    addEventLog(`명령 실행: ${cmd}`, "⚙️");
  
    setLatestStatus((prev) => {
      const newStatus = { ...prev };
  
      switch (cmd) {
        case "led_on":
          newStatus.led_status = "ON";
          break;
        case "led_off":
          newStatus.led_status = "OFF";
          break;
        case "pump_on":
          newStatus.pump_status = "ON";
          break;
        case "pump_off":
          newStatus.pump_status = "OFF";
          break;
        case "fan_on":
          newStatus.fan_status = "ON";
          break;
        case "fan_off":
          newStatus.fan_status = "OFF";
          break;
        case "flap_open":
          newStatus.flap_status = "OPEN";
          break;
        case "flap_close":
          newStatus.flap_status = "CLOSE";
          break;
        default:
          console.warn("⚠️ Unknown command:", cmd);
      }
  
      // mock 상태도 동기화
      mockStatusRef.current = { ...mockStatusRef.current, ...newStatus };
      return newStatus;
    });
  };
  
  
  


  const handlePurchaseCourse = (cropId) => {
    const crop = CROPS.find(c => c.id === cropId);
    if (!crop) return;

    addEventLog(`🌱 ${crop.name} 코스 구매 완료. 씨앗 키트 배송이 시작됩니다.`, '📦');
    showAlert(`${crop.name} 1개월 코스 구매가 완료되었습니다. 씨앗 키트가 배송될 예정입니다.`, 'success');

    updateUserProfile({ 
        currentCrop: cropId,
        hasSelectedInitialCrop: true 
    });
    setActiveModal(null);
  };

  const updateUserProfile = useCallback((updates) => {
    setUserProfile(prev => {
        if (!prev) return null; // Should not happen when logged in
        // Deep merge for activeBoosts and clearedMissions
        const newProfile = { 
            ...prev, 
            ...updates,
            activeBoosts: { ...(prev.activeBoosts || {}), ...(updates.activeBoosts || {}) },
            clearedMissions: updates.clearedMissions || prev.clearedMissions
        };

        if (user && db) {
          set(ref(db, `users/${user.uid}/profile`), newProfile);
        } else if (isGuestMode) {
            localStorage.setItem('farmcoding_profile_react', JSON.stringify(newProfile));
        }
        return newProfile;
    });
}, [user]);

const gainXp = useCallback((amount, type) => {
  if (!userProfile) return;

  let xpToGain = amount;
  const updates = {};
  const newActiveBoosts = JSON.parse(JSON.stringify(userProfile.activeBoosts || {})); // Deep copy

  // Mission-specific rewards (XP Boost & Coins)
  if (type === 'mission') {
      updates.coins = (userProfile.coins || 0) + COINS_PER_MISSION;

      if (newActiveBoosts.xpMultiplier) {
          const boost = newActiveBoosts.xpMultiplier;
          xpToGain *= boost.multiplier;
          showAlert(`✨ XP 부스터! ${boost.multiplier}배 보너스!`, 'success');

          const newRemaining = boost.remaining - 1;
          if (newRemaining > 0) {
              boost.remaining = newRemaining;
          } else {
              delete newActiveBoosts.xpMultiplier;
              addEventLog("XP 부스터 효과가 종료되었습니다.", "✨");
          }
          updates.activeBoosts = newActiveBoosts;
      }
  }

  let newXp = userProfile.xp + xpToGain;
  let newLevel = userProfile.level;
  let newUnlockedCrops = [...userProfile.unlockedCrops];

  const alertMessage = type === 'mission' 
      ? `+${xpToGain} XP & +${COINS_PER_MISSION} 코인!` 
      : `+${xpToGain} XP!`;
  showAlert(alertMessage, 'success');
  addEventLog(`${xpToGain} XP를 획득했습니다.`, '⭐');

  let xpForNextLevel = getXpForNextLevel(newLevel);
  while (newXp >= xpForNextLevel) {
      newXp -= xpForNextLevel;
      newLevel++;
      showAlert(`레벨 업! 🎉 레벨 ${newLevel} 달성!`, 'success');
      addEventLog(`레벨 ${newLevel}으로 올랐습니다!`, '🏆');

      const newlyUnlockedCrop = CROPS.find(crop => crop.unlockLevel === newLevel);
      if (newlyUnlockedCrop && !newUnlockedCrops.includes(newlyUnlockedCrop.id)) {
          newUnlockedCrops.push(newlyUnlockedCrop.id);
          showAlert(`새로운 작물 해제: ${newlyUnlockedCrop.name} ${newlyUnlockedCrop.emoji}`, 'success');
          addEventLog(`${newlyUnlockedCrop.name}을 재배할 수 있게 되었습니다.`, '🌱');
      }
      xpForNextLevel = getXpForNextLevel(newLevel);
  }

  updates.xp = newXp;
  updates.level = newLevel;
  updates.unlockedCrops = newUnlockedCrops;

  updateUserProfile(updates);
}, [userProfile, updateUserProfile, showAlert, addEventLog]);


const handleStartMission = () => {
  if (!activeMission) return;

  addEventLog(`미션 실행: ${activeMission.title}`, "🤖");

  // 실제 장치 동작 (ON/OFF 등)
  executeMission(activeMission, setLatestStatus, addEventLog);

  // 약간의 지연 후 미션 성공 여부 판정
  setTimeout(() => {
    const success = checkMission(
      activeMission,       
      latestStatus,        // 현재 상태
      eventLogs,           // 로그
      userProfile,         // 유저 프로필
      blocklyCode          // 블록코드
    );

    if (success) {
      updateUserProfile({
        clearedMissions: [
          ...userProfile.clearedMissions,
          activeMission.id
        ]
      });
      showAlert(`🎉 성공: ${activeMission.title}`, "success");
    } else {
      showAlert(`⚠️ 실패: ${activeMission.title}`, "danger");
    }
  }, 1000);
};

const handleGenerate = async (prompt) => {
  try {
    setIsGeneratingBlocks(true);

    // Gemini에서 힌트만 받아오기
    const { hint } = await generateBlocksFromPrompt(prompt, activeMission, latestStatus, userProfile);

    setAiHint(hint);   // 힌트만 저장

    addEventLog(`AI 힌트 생성: ${prompt}`, "🤖");
  } catch (error) {
    console.error(error);
    setAiHint("AI 힌트 생성 실패 😢");
  } finally {
    setIsGeneratingBlocks(false);
  }
};


const runBlocklyCode = async () => {
  if (!blocklyEditorRef.current || !userProfile) return;
  const code = blocklyEditorRef.current.getJsCode();
  addEventLog("블록코드 실행 시작", "🤖");

  try {
    const currentStatusForEval = { ...latestStatus };

    const getSensorValue = (key) => currentStatusForEval[key] ?? 0;
    const getSettingValue = (key) => userSettings[key];
    const addLog = (message) =>
      addEventLog(typeof message === "string" ? message : JSON.stringify(message), "💬");
    const getCurrentHour = () => currentTime.getHours();
    const getWeatherData = (type) => weatherData[type] ?? 0;

    const applyCooldown = async (device, seconds) => {
      const cooldownEndTime = Date.now() + seconds * 1000;
      cooldowns.current.set(device, cooldownEndTime);
      addLog(`${device}에 ${seconds}초 쿨다운 적용`);
      await new Promise((resolve) => setTimeout(resolve, 10));
    };

    // === 실제 코드 실행 ===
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


    // === ✅ 여기에서 로그 찍기 ===
    console.log("🔍 Generated Blockly code:", code);
    console.log("🔍 Active mission:", activeMission);

    // === 블록코딩 미션 판정 ===
    if (activeMission && activeMission.type === "blockly") {
      const success = checkMission(
        activeMission,
        latestStatus,
        eventLogs,
        userProfile,
        code // blocklyCode 전달
      );

      if (success) {
        updateUserProfile({
          clearedMissions: [...userProfile.clearedMissions, activeMission.id],
        });
        showAlert(`🎉 성공: ${activeMission.title}`, "success");
        addEventLog(`도전과제 성공: ${activeMission.title}`, "🏆");
        gainXp(XP_PER_MISSION, "mission");
      } else {
        showAlert(`⚠️ 실패: ${activeMission.title}`, "danger");
        addEventLog(`도전과제 실패: ${activeMission.title}`, "⚠️");
      }
    }

    showAlert("블록코드 실행 완료!", "success");
    addEventLog("블록코드 실행 완료", "✅");
  } catch (e) {
    console.error("Blockly code execution error:", e);
    showAlert(`코드 실행 오류: ${e.message}`, "danger");
    addEventLog("블록코드 실행 오류", "❌");
  }
};




    // Firebase/Mock Status Listener
    useEffect(() => {
      if (isFirebaseConfigured && user && db) {
        const statusRef = ref(db, 'smartfarm/status');
        const callback = (snapshot) => {
          const data = snapshot.val() || {};
          setLatestStatus(data);
        };
        onValue(statusRef, callback); // 구독 시작
        return () => off(statusRef, 'value', callback); // 구독 해제
      } else {
          setLatestStatus(mockStatusRef.current);
          const intervalId = setInterval(() => {
              const now = Date.now();
              const tempChange = Math.sin(now / 60000) * 5;
              const humidChange = Math.cos(now / 75000) * 10;
              
              let newMoisture = mockStatusRef.current.soil_moisture ?? 750;
              if (mockStatusRef.current.pump_status === 'ON') newMoisture = Math.max(200, newMoisture - 15);
              else newMoisture = Math.min(1023, newMoisture + 1);

              let newTemp = 25 + tempChange;
              if (mockStatusRef.current.led_status === 'ON') newTemp += 1.5;
              if (mockStatusRef.current.fan_status === 'ON') newTemp -= 2.0;

              let newLux = Math.max(0, 4000 + Math.sin(now / 50000) * 3500);
              if(mockStatusRef.current.led_status === 'ON') newLux += 5000;

              let newCo2 = 600 + Math.sin(now / 80000) * 200;
              if(mockStatusRef.current.fan_status === 'ON' || mockStatusRef.current.flap_status === 'OPEN') newCo2 = Math.max(400, newCo2 - 50);
              else newCo2 += 10;
              
              mockStatusRef.current = {
                  ...mockStatusRef.current,
                  temperature: parseFloat(newTemp.toFixed(1)),
                  humidity: Math.round(60 + humidChange),
                  soil_moisture: Math.round(newMoisture),
                  lux: Math.round(newLux),
                  co2: Math.round(newCo2),
                  pump_status: mockStatusRef.current.pump_status,
                  led_status: mockStatusRef.current.led_status,
                  fan_status: mockStatusRef.current.fan_status,
                  flap_status: mockStatusRef.current.flap_status,
              };
              setLatestStatus({ ...mockStatusRef.current });
          }, 2000);
          return () => clearInterval(intervalId);
      }
  }, [user]);
  
  // Update Chart & Check Conditions on New Status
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
          if (latestStatus.temperature > userSettings.highTemp) showAlert(`🔥 고온 경고! ${latestStatus.temperature}°C`, 'danger');
          else if (latestStatus.temperature < userSettings.lowTemp) showAlert(`❄️ 저온 경고! ${latestStatus.temperature}°C`, 'info');
      }
      if (
        userProfile &&
        activeMission?.startTime && // startTime 있는 미션만
        !userProfile.clearedMissions.includes(activeMission.id)
      ) {
        const success = checkMission(activeMission, latestStatus, eventLogs, userProfile);
        if (success) {
          showAlert(`🎉 도전과제 성공: ${activeMission.title}`, 'success');
          addEventLog(`도전과제 성공: ${activeMission.title}`, '🎉');
          gainXp(XP_PER_MISSION, 'mission');
          updateUserProfile({
            clearedMissions: [...userProfile.clearedMissions, activeMission.id],
          });
          setActiveMission(null); // 성공 후 종료
        }
      }
  }, [latestStatus, userSettings, activeMission, addEventLog, showAlert, gainXp, userProfile, updateUserProfile]);


  // Location & Weather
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
                setWeatherData({ temperature: w.temperature_2m, humidity: w.relative_humidity_2m, description: WMO_CODES[w.weather_code] || "정보 없음" });
            } else setWeatherData({});
        } catch (e) {
            console.error("Error processing API responses:", e);
            setLocationName("정보 처리 중 오류 발생");
            setWeatherData({});
        }
    };
    let watchId= null;
    if (navigator.geolocation) {
        watchId = navigator.geolocation.watchPosition( (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
            () => fetchWeather(37.57, 126.98), { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
    } else fetchWeather(37.57, 126.98); // Default to Seoul
    return () => { if (watchId !== null) navigator.geolocation.clearWatch(watchId); };
}, []);

// Time Updater
useEffect(() => {
    const timerId = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timerId);
}, []);

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-900 pb-8">
      {isAuthLoading ? (
        <LoadingScreen />
      ) : !user ? (
        <LoginScreen
          onLogin={signInWithGoogle}
          isFirebaseConfigured={isFirebaseConfigured}
        />
      ) : (
        <>
          {isTutorialActive && (
            <Tutorial
              steps={TUTORIAL_STEPS}
              currentStepIndex={tutorialStep}
              onNext={() => setTutorialStep(s => s + 1)}
              onPrev={() => setTutorialStep(s => s - 1)}
              onClose={() => setIsTutorialActive(false)}
            />
          )}
      <header className="bg-gradient-to-r from-blue-500 to-green-400 text-white p-6 text-center shadow-md relative">
        <div className="absolute top-4 right-4 flex items-center gap-4">
          {user && <UserMenu user={user} onLogout={() => {}} isAdmin={isAdmin} />}
          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-white/20 transition-colors">
            {theme === 'light' ? <MoonIcon className="w-6 h-6"/> : <SunIcon className="w-6 h-6"/>}
          </button>
        </div>
        <h1 className="text-4xl font-bold mb-4 mt-2">🌱 팜코딩 (FARMCODING) 🌱</h1>
        <h4 className="">AI와 블록코딩으로 나만의 스마트팜 만들기</h4>
      </header>

      <TopInfoBar status={latestStatus} weather={weatherData} location={locationName} time={currentTime} />
      <AlertBanner message={alert.message} show={alert.show} type={alert.type} />

      <main className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div id="blockly-editor-wrapper" className="bg-gray-900 rounded-xl shadow-lg h-full p-4 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2"><CodeIcon className="w-6 h-6 text-primary text-white" />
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
                onClick={() => {
                  // activeMission이 askAI 미션일 때만 열리도록
                  if (!activeMission || activeMission.type === "askAI") {
                    setActiveModal("ai-block");
                  }
                }}
                disabled={!!activeMission && activeMission.type !== "askAI"} 
                className={`col-span-2 px-4 py-2 rounded-lg font-semibold transition bg-gray-900 
                  ${activeMission && activeMission.type !== "askAI" ? "cursor-not-allowed" : ""}
                `}
              >
                <span className="bg-gradient-to-r from-blue-500 to-green-400 bg-clip-text text-transparent text-xl">
                  {activeMission
                    ? activeMission.type === "askAI"
                      ? `${activeMission.title}`
                      : activeMission.title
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
          {userProfile && (
            <UserProfileCard user={user} profile={userProfile} />
          )}
          <ControlPanel
            onCommand={handleCommand}
            onStartMission={handleStartMission}
            onOpenModal={setActiveModal}
            onStartTutorial={startTutorial}
            latestStatus={latestStatus}
            eventLogs={eventLogs}
            isAdmin={isAdmin}
          />
          <div className="bg-gray-800 shadow-md rounded-2xl p-6 w-full max-w-md">
            <SensorChart data={chartData} />
          </div>
          {isOtaMenuVisible && (
            <OtaCard addEventLog={() => {}} showAlert={() => {}} />
          )}
        </div>
      </main>

      {activeModal === 'cctv' && <CctvModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'settings' && <SettingsModal onClose={() => setActiveModal(null)} onSave={() => {}} currentSettings={userSettings} />}
      {activeModal === 'code' && <CodeViewModal code={blocklyCode} onClose={() => setActiveModal(null)} />}
      {activeModal === 'mission' && userProfile && (
        <WeeklyCourseModal
          onClose={() => setActiveModal(null)}
          onStartMission={(m) => {
            const started = { ...m, startTime: Date.now() };
            setActiveMission(started);
            setActiveModal(null);
            showAlert(`도전 시작: ${started.title}`, 'info');
            addEventLog(`도전과제 시작: ${started.title}`, '🏆');
          }}
          profile={userProfile}
        />
      )}
      {activeModal === 'ai' && <AiAssistantModal status={latestStatus} onClose={() => setActiveModal(null)} />}
      {activeModal === 'ai-block' && (
  <AiBlockGeneratorModal
    onClose={() => setActiveModal(null)}
    onGenerate={handleGenerate}
    isLoading={isGeneratingBlocks}
    hint={aiHint}
  />
)}


      {activeModal === 'store' && userProfile && <StoreModal onClose={() => setActiveModal(null)} profile={userProfile} onPurchaseCourse={handlePurchaseCourse} />}
      {activeModal === 'admin' && isAdmin && <AdminModal onClose={() => setActiveModal(null)} db={db} showAlert={() => {}} />}
      </>
      )}
    </div>
  );
};

export default App;
