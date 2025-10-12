import React from "react";
import {
  HelpCircleIcon,
  SettingsIcon,
  ShieldCheckIcon,
} from "./Icons";

const ControlPanel = ({
  onCommand,
  onStartMission,
  onOpenModal,
  onStartTutorial,
  latestStatus,
  eventLogs,
  isAdmin,
}) => {
  const pumpOn = latestStatus?.pump_status === "ON";
  const ledOn = latestStatus?.led_status === "ON";
  const FanOn = latestStatus?.fan_status === "ON";

  return (
    <div
      id="control-panel-card"
      className="bg-gray-800 rounded-2xl max-w-md shadow-md p-4"
    >
      {/* 헤더 */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-white">🕹️ 제어판</h3>
        <div className="flex items-center gap-1">
          <button
            onClick={onStartTutorial}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition"
            title="튜토리얼 시작"
          >
            <HelpCircleIcon className="w-6 h-6" />
          </button>
          <button
            onClick={() => onOpenModal("settings")}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition"
          >
            <SettingsIcon className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* 버튼 영역 */}
      <div className="grid grid-cols-2 gap-3">
        {/* 도전과제 버튼 */}
        <button
          id="missions-button"
          onClick={() => onOpenModal("mission")}
          className="col-span-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-green-400 text-white font-semibold transition"
        >
          🏆 도전과제 🏆
        </button>

        {/* 상점 버튼 */}
        <button
          onClick={() => onOpenModal("store")}
          className="col-span-2 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-green-400 text-white font-semibold transition"
        >
          🛍️ 상점 🛍️
        </button>
        
        {/* 펌프 제어 */}
        <button
          onClick={() => onCommand(pumpOn ? "pump_off" : "pump_on")}
          className={`px-4 py-2 rounded-lg font-semibold transition ${
            pumpOn
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100"
          }`}
        >
          {pumpOn ? "🛑 펌프 끄기" : "💧 펌프 켜기"}
        </button>

        {/* LED 제어 */}
        <button
          onClick={() => onCommand(ledOn ? "led_off" : "led_on")}
          className={`px-4 py-2 rounded-lg font-semibold transition ${
            ledOn
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100"
          }`}
        >
          {ledOn ? "🔌 LED 끄기" : "💡 LED 켜기"}

        </button>
        {/* LED 제어 */}
        <button
          onClick={() => onCommand(FanOn ? "fan_off" : "fan_on")}
          className={`px-4 py-2 rounded-lg font-semibold transition ${
            FanOn
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100"
          }`}
        >
          {fanOn ? "🔌 환풍기 끄기" : "💡 환풍기 켜기"}
        </button>

        {/* 관리자 패널 */}
        {isAdmin && (
          <button
            onClick={() => onOpenModal("admin")}
            className="col-span-2 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 font-semibold transition"
          >
            <ShieldCheckIcon className="w-5 h-5" /> 관리자 패널
          </button>
        )}

        {/* CCTV 보기 */}
        <button
          onClick={() => onOpenModal("cctv")}
          className="col-span-2 px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 font-semibold transition"
        >
          📹 CCTV 보기
        </button>
      </div>

      {/* 이벤트 로그 */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
        <h4 className="font-bold mb-2 text-white">이벤트 로그</h4>
        <div className="h-32 overflow-y-auto text-sm space-y-1 pr-2">
          {eventLogs.length > 0 ? (
            eventLogs.map((log) => (
              <div
                key={log.id}
                className="flex justify-between items-center opacity-80"
              >
                <span className="text-white">
                  {log.icon} {log.message}
                </span>
                <span className="text-xs text-white">{log.time}</span>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-400 mt-8">이벤트가 없습니다.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
