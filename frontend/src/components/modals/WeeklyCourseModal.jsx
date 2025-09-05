import React from 'react';
import { BUTTERHEAD_COURSE } from '../../constants';

const WeeklyCourseModal = ({ onClose, profile, onStartMission }) => {
  const isWeekUnlocked = (weekNum) => {
    if (weekNum === 1) return true;
    const prevWeekUnlockMission = BUTTERHEAD_COURSE
      .find(w => w.week === weekNum - 1)?.missions
      .find(m => m.isUnlockMission);

    if (!prevWeekUnlockMission) return true;
    return profile.clearedMissions.includes(prevWeekUnlockMission.id);
  };

  const getWeekProgress = (week) => {
    const clearedInWeek = week.missions.filter(m => profile.clearedMissions.includes(m.id)).length;
    return (clearedInWeek / week.missions.length) * 100;
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-light-panel dark:bg-dark-panel rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-fadeInUp">
        <header className="flex items-center justify-between p-4 border-b border-light-border dark:border-dark-border">
          <h3 className="text-xl font-bold">🏆 도전과제: 버터헤드 코스</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition text-2xl"
          >
            &times;
          </button>
        </header>
        <div className="p-6 overflow-y-auto space-y-6">
          {BUTTERHEAD_COURSE.map((weekData) => {
            const unlocked = isWeekUnlocked(weekData.week);
            const progress = getWeekProgress(weekData);

            return (
              <div
                key={weekData.week}
                className={`p-4 rounded-lg transition-all ${
                  unlocked
                    ? 'bg-light-panel dark:bg-dark-panel border border-light-border dark:border-dark-border'
                    : 'bg-gray-100 dark:bg-gray-800 opacity-70'
                }`}
              >
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-3">
                    <h4 className="font-bold text-lg">{weekData.title}</h4>
                    {!unlocked && (
                      <span className="text-xs font-bold bg-gray-500 text-white px-2 py-0.5 rounded-full">
                        잠김
                      </span>
                    )}
                  </div>
                  {unlocked && <div className="text-sm font-semibold">{Math.round(progress)}% 완료</div>}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{weekData.description}</p>
                {unlocked && (
                  <div className="space-y-3">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-3">
                      <div
                        className="bg-primary h-2.5 rounded-full"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    {weekData.missions.map((mission) => {
                      const isCleared = profile.clearedMissions.includes(mission.id);
                      return (
                        <div
                          key={mission.id}
                          className={`flex justify-between items-center p-3 rounded-md ${
                            isCleared
                              ? 'bg-green-100 dark:bg-green-900/50'
                              : 'bg-gray-100 dark:bg-dark-bg'
                          }`}
                        >
                          <div>
                            <p
                              className={`font-semibold ${
                                isCleared ? 'text-green-700 dark:text-green-300' : ''
                              }`}
                            >
                              {isCleared && '✅ '}
                              {mission.title}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{mission.desc}</p>
                          </div>
                          {!isCleared && (
                            <button
                              onClick={() => onStartMission(mission)}
                              className="btn-secondary text-sm py-1 px-3 whitespace-nowrap"
                            >
                              도전!
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WeeklyCourseModal;
