import React from 'react';
import { BUTTERHEAD_COURSE } from '../../constants';
import ModalCore from './ModalCore';

const WeeklyCourseModal = ({ onClose, profile, onStartMission }) => {
  const allWeeks = BUTTERHEAD_COURSE[0].weeks;

  // 🔑 미션 해금 규칙: 첫 미션만 오픈, 그 외는 이전 미션의 nextMissionId 완료 여부로 결정
  const isMissionUnlocked = (mission, profile) => {
    // 버터헤드 코스의 첫 미션은 항상 열려 있음
    const firstMissionId = allWeeks[0].missions[0].id;
    if (mission.id === firstMissionId) return true;

    // 이 미션을 가리키는 이전 미션 찾기
    const prevMission = allWeeks
      .flatMap((w) => w.missions)
      .find((m) => m.nextMissionId === mission.id);

    if (!prevMission) return false; // 연결 없으면 열리지 않음
    return profile.clearedMissions.includes(prevMission.id);
  };

  const getWeekProgress = (week) => {
    const clearedInWeek = week.missions.filter((m) =>
      profile.clearedMissions.includes(m.id)
    ).length;
    return (clearedInWeek / week.missions.length) * 100;
  };

  return (
    <ModalCore
      onClose={onClose}
      title="🏆 도전과제: 버터헤드 코스"
      maxWidth="max-w-4xl"
    >
      <div className="space-y-6">
        {allWeeks.map((weekData) => {
          const progress = getWeekProgress(weekData);

          return (
            <div
              key={weekData.week}
              className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
            >
              {/* 주차 헤더 */}
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-lg">{weekData.title}</h4>
                <div className="text-sm font-semibold">
                  {Math.round(progress)}% 완료
                </div>
              </div>

              {/* 주차 설명 */}
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                {weekData.description}
              </p>

              {/* 미션 리스트 */}
              <div className="space-y-3">
                {/* 프로그레스 바 */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-3">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>

                {weekData.missions.map((mission) => {
                  const isCleared = profile.clearedMissions.includes(mission.id);
                  const missionUnlocked = isMissionUnlocked(mission, profile);

                  return (
                    <div
                      key={mission.id}
                      className={`flex justify-between items-center p-3 rounded-md ${
                        isCleared
                          ? 'bg-green-100 dark:bg-green-900/50'
                          : missionUnlocked
                          ? 'bg-gray-100 dark:bg-gray-900'
                          : 'bg-gray-50 dark:bg-gray-800 opacity-50'
                      }`}
                    >
                      <div>
                        <p
                          className={`font-semibold ${
                            isCleared
                              ? 'text-green-700 dark:text-green-300'
                              : missionUnlocked
                              ? 'text-gray-800 dark:text-gray-200'
                              : 'text-gray-400 dark:text-gray-600'
                          }`}
                        >
                          {isCleared && '✅ '}
                          {mission.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {mission.desc}
                        </p>
                      </div>
                      {!isCleared && missionUnlocked && (
                        <button
                          onClick={() => onStartMission(mission)}
                          className="px-3 py-1 text-sm rounded-md bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 transition"
                        >
                          도전!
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
