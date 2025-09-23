import React, { useEffect, useState } from "react";
import { ref, onValue, off } from "firebase/database";
import { db } from "../../services/firebaseService";
import ModalCore from "./ModalCore";

const WeeklyCourseModal = ({
  onClose,
  onStartMission,
  onOpenStore,        // ✅ 스토어 모달 열기 콜백 추가
  userId,
  userProfile,
  activeMission,
}) => {
  const [weeks, setWeeks] = useState([]);

  useEffect(() => {
    if (!userId) return;
    const weeksRef = ref(db, `users/${userId}/courses/butterhead/weeks`);

    const cb = (snap) => {
      if (snap.exists()) {
        const weeksObj = snap.val() || {};
        const weeksArr = Object.entries(weeksObj).map(([wi, w]) => ({
          ...w,
          _key: wi,
          missions: Object.entries(w.missions || {}).map(([mi, m]) => ({
            ...m,
            _key: mi,
          })),
        }));
        setWeeks(weeksArr);
      } else {
        setWeeks([]);
      }
    };

    onValue(weeksRef, cb);
    console.log("📌 Firebase Path:", weeksRef.toString());
    return () => off(weeksRef, "value", cb);
  }, [userId]);

  // ✅ 재배 중인 작물이 없을 때 → 안내 + 스토어 버튼
  if (!userProfile?.currentCrop) {
    return (
      <ModalCore
        onClose={onClose}
        title="🏆 도전과제: 버터헤드 코스"
        maxWidth="max-w-4xl"
      >
        <div className="flex flex-col items-center justify-center py-10">
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
            아직 재배 중인 작물이 없습니다 🌱
          </p>
          <button
            onClick={onOpenStore}
            className="px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600"
          >
            작물 구매하기
          </button>
        </div>
      </ModalCore>
    );
  }

  // ✅ 작물이 있을 때 → 기존 미션 UI
  return (
    <ModalCore
      onClose={onClose}
      title="🏆 도전과제: 버터헤드 코스"
      maxWidth="max-w-4xl"
    >
      <div className="space-y-6">
        {weeks.map((weekData) => {
          const clearedCount = weekData.missions.filter(
            (m) => m.status === "cleared"
          ).length;
          const progress =
            weekData.missions.length > 0
              ? (clearedCount / weekData.missions.length) * 100
              : 0;

          return (
            <div key={weekData._key} className="p-4 rounded-lg bg-gray-800">
              {/* 주차 헤더 */}
              <div className="flex justify-between mb-3">
                <h4 className="font-bold text-lg">{weekData.title}</h4>
                <span className="text-sm font-semibold">
                  {Math.round(progress)}% 완료
                </span>
              </div>

              {/* 주차 설명 */}
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                {weekData.description}
              </p>

              {/* 미션 리스트 */}
              <div className="space-y-2">
                {weekData.missions.map((mission) => {
                  const isActive =
                    activeMission &&
                    activeMission.weekIndex == weekData._key &&
                    activeMission.missionIndex == mission._key;

                  return (
                    <div
                      key={mission._key}
                      className={`flex justify-between items-center p-3 rounded-md ${
                        mission.status === "cleared"
                          ? "bg-green-100 dark:bg-green-900/50"
                          : mission.status === "unlocked"
                          ? "bg-gray-100 dark:bg-gray-900"
                          : "bg-gray-50 dark:bg-gray-800 opacity-50"
                      } ${isActive ? "ring-2 ring-blue-400" : ""}`}
                    >
                      {/* 미션 제목 + 상태 */}
                      <span>
                        {mission.status === "cleared" && "✅ "}
                        {mission.title}
                        {isActive && (
                          <span className="ml-2 text-blue-400">(진행중)</span>
                        )}
                      </span>

                      {/* 🔓 unlocked 상태일 때만 버튼 표시 */}
                      {mission.status === "unlocked" && (
                        <button
                          onClick={() =>
                            onStartMission({
                              ...mission,
                              weekIndex: weekData._key,
                              missionIndex: mission._key,
                            })
                          }
                          disabled={isActive}
                          className={`px-3 py-1 text-sm rounded-md text-white ${
                            isActive
                              ? "bg-blue-400 cursor-default"
                              : "bg-blue-500 hover:bg-blue-600"
                          }`}
                        >
                          {isActive ? "진행중..." : "도전!"}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </ModalCore>
  );
};

export default WeeklyCourseModal;
