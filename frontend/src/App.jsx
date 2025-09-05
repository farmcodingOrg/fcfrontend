import React, { useState, useEffect, useRef, useCallback } from 'react';
import { auth, db, isFirebaseConfigured } from './services/firebaseService';
import { UserProfile, DeviceStatus, WeatherData, UserSettings, EventLog, Mission, ModalType, ChartDataPoint, User } from './types';
import { CROPS, getXpForNextLevel, XP_PER_CHECKIN, XP_PER_MISSION, DEFAULT_PROFILE, COINS_PER_MISSION, COINS_PER_CHECKIN, STORE_ITEMS, PHYSICAL_STORE_ITEMS, ADMIN_UIDS, WMO_CODES, BUTTERHEAD_COURSE } from './constants';
import { getAiAssistantResponse, generateBlocksFromPrompt } from './services/geminiService';

import BlocklyEditor, { BlocklyEditorHandles } from './components/BlocklyEditor';
import SensorChart from './components/dashboards/SensorChart';
import Tutorial from './components/Tutorial';
import UserProfileCard from './components/dashboards/UserProfileCard';
import { CctvModal, SettingsModal, CodeViewModal, AiAssistantModal, AiBlockGeneratorModal } from './components/modals/TinyModals';
import CropSelectionModal from './components/modals/CropSelectionModal';
import StoreModal from './components/modals/StoreModal';
import AdminModal from './components/modals/AdminModal';
import WeeklyCourseModal from './components/modals/WeeklyCourseModal';
import { SunIcon, MoonIcon, CodeIcon, SparklesIcon } from './components/Icons';
import LoginScreen from './components/LoginScreen';
import LoadingScreen from './components/LoadingScreen';
import ControlPanel from './components/ControlPanel';
import TopInfoBar from './components/dashboards/TopInfoBar';
import AlertBanner from './components/AlertBanner';
import OtaCard from './components/OtaCard';
import UserMenu from './components/dashboards/UserMenu';

const TUTORIAL_STEPS = [
  { selector: 'body', title: '🌱 팜코딩에 오신 것을 환영합니다!', content: 'AI와 블록코딩으로 스마트팜을 제어하는 방법을 안내합니다.', position: 'center' },
  { selector: '#control-panel-card', title: '👆 제어판', content: '펌프, LED 같은 장치를 제어하거나 AI 농부에게 질문하세요.', position: 'left' },
  { selector: '#blockly-editor-wrapper', title: '🤖 블록 코딩', content: '블록을 조합해 자동화 규칙을 만드세요.', position: 'right' },
  { selector: '#ai-block-generator-button', title: '✨ AI 블록 생성', content: '문장으로 입력하면 AI가 블록을 만들어줍니다!', position: 'bottom' },
  { selector: '#run-code-button', title: '🚀 코드 실행', content: '만든 코드를 실행합니다.', position: 'top' },
  { selector: '#event-log-container', title: '📰 이벤트 로그', content: '코드 실행 결과나 알림이 여기에 표시됩니다.', position: 'top' },
  { selector: '#missions-button', title: '🏆 도전과제', content: '코딩 실력을 키울 수 있는 도전과제를 확인하세요.', position: 'top' },
];

const App = () => {
  const [theme, setTheme] = useState('light');
  const [activeModal, setActiveModal] = useState(null);
  const [alert, setAlert] = useState({ message: '', type: 'info', show: false });
  const [user, setUser] = useState(null);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [latestStatus, setLatestStatus] = useState({});
  const [chartData, setChartData] = useState([]);
  const [weatherData, setWeatherData] = useState({});
  const [locationName, setLocationName] = useState('위치 확인 중...');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userSettings, setUserSettings] = useState({ highTemp: 30, lowTemp: 10 });
  const [eventLogs, setEventLogs] = useState([]);
  const [isOtaMenuVisible, setOtaMenuVisible] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [activeMission, setActiveMission] = useState(null);
  const blocklyEditorRef = useRef(null);
  const [blocklyCode, setBlocklyCode] = useState('');
  const [isGeneratingBlocks, setIsGeneratingBlocks] = useState(false);
  const [isTutorialActive, setIsTutorialActive] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  const startTutorial = () => {
    setTutorialStep(0);
    setIsTutorialActive(true);
  };

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');


  const handleLogin = () => {
    console.log("Google 로그인 실행");
    // Firebase Auth 로직 연결
  };

  const handleGuestMode = () => {
    console.log("게스트 모드 실행");
    setIsGuestMode(true);
  };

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

  if (isAuthLoading) return <LoadingScreen />;
  if (!user && !isGuestMode) {
    return <LoginScreen onLogin={handleLogin} onGuestMode={handleGuestMode} isFirebaseConfigured={isFirebaseConfigured} />;
  }

  return (
    <div className="min-h-screen transition-colors duration-300">
      {isTutorialActive && (
        <Tutorial steps={TUTORIAL_STEPS} currentStepIndex={tutorialStep} onNext={() => setTutorialStep(s => s + 1)} onPrev={() => setTutorialStep(s => s - 1)} onClose={() => setIsTutorialActive(false)} />
      )}
      <header className="bg-gradient-to-r from-primary to-green-400 text-white p-6 text-center shadow-md relative">
        <div className="absolute top-4 right-4 flex items-center gap-4">
          {user && <UserMenu user={user} onLogout={() => {}} isAdmin={isAdmin} />}
          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-white/20 transition-colors">
            {theme === 'light' ? <MoonIcon className="w-6 h-6"/> : <SunIcon className="w-6 h-6"/>}
          </button>
        </div>
        <h1 className="text-4xl font-bold">🌱 팜코딩</h1>
      </header>

      <TopInfoBar status={latestStatus} weather={weatherData} location={locationName} time={currentTime} />
      <AlertBanner message={alert.message} show={alert.show} type={alert.type} />

      <main className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div id="blockly-editor-wrapper" className="bg-light-panel rounded-xl shadow-lg h-full p-4 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2"><CodeIcon className="w-6 h-6 text-primary" /> 블록 코딩</h3>
              <button id="ai-block-generator-button" onClick={() => setActiveModal('ai-block')} className="btn-primary flex items-center gap-2"><SparklesIcon className="w-5 h-5" /> AI로 만들기</button>
            </div>
            <div className="flex-grow">
              <BlocklyEditor ref={blocklyEditorRef} onCodeChange={setBlocklyCode} />
            </div>
          </div>
        </div>
        <div className="lg:col-span-1 flex flex-col gap-6">
          {userProfile && <UserProfileCard user={user} profile={userProfile} />}
          <ControlPanel onCommand={() => {}} onRunCode={() => {}} onOpenModal={setActiveModal} onStartTutorial={startTutorial} latestStatus={latestStatus} eventLogs={eventLogs} isAdmin={isAdmin}/>
          <div className="card"><h3 className="card-title">📈 실시간 데이터</h3><SensorChart data={chartData} /></div>
          {isOtaMenuVisible && <OtaCard addEventLog={() => {}} showAlert={() => {}} />}
        </div>
      </main>

      {activeModal === 'cctv' && <CctvModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'settings' && <SettingsModal onClose={() => setActiveModal(null)} onSave={() => {}} currentSettings={userSettings} />}
      {activeModal === 'code' && <CodeViewModal code={blocklyCode} onClose={() => setActiveModal(null)} />}
      {activeModal === 'mission' && userProfile && <WeeklyCourseModal onClose={() => setActiveModal(null)} profile={userProfile} />}
      {activeModal === 'ai' && <AiAssistantModal status={latestStatus} onClose={() => setActiveModal(null)} />}
      {activeModal === 'ai-block' && <AiBlockGeneratorModal onClose={() => setActiveModal(null)} onGenerate={() => {}} isLoading={isGeneratingBlocks} />}
      {activeModal === 'store' && userProfile && <StoreModal onClose={() => setActiveModal(null)} profile={userProfile} onPurchase={() => {}} />}
      {activeModal === 'admin' && isAdmin && <AdminModal onClose={() => setActiveModal(null)} db={db} showAlert={() => {}} />}
    </div>
  );
};

export default App;
