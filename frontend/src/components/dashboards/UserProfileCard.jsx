import React from 'react';
import { AwardIcon, LeafIcon, CoinIcon } from '../Icons';
import { CROPS, getXpForNextLevel } from '../../constants';

const UserProfileCard = ({ user, profile }) => {
  const currentCrop = CROPS.find(c => c.id === profile.currentCrop);

  const level = profile.level ?? 1;
  const xpForNextLevel = getXpForNextLevel(level) || 1;
  const xpProgress = Math.min((profile.xp / xpForNextLevel) * 100, 100);

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-2xl p-6 w-full max-w-md">
      {/* 상단 프로필 */}
      <div className="flex items-center gap-4 mb-6">
        {user?.photoURL && (
          <img
            src={user?.photoURL}
            alt="User"
            className="w-14 h-14 rounded-full object-cover shadow-sm"
            loading="lazy"
          />
        )}
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {user?.displayName || '게스트 농부'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">나의 농장 현황</p>
        </div>
      </div>

      {/* 정보 리스트 */}
      <div className="space-y-4 text-gray-700 dark:text-gray-200">
        <div className="flex justify-between items-center">
          <span className="flex items-center gap-2">
            <AwardIcon className="w-5 h-5 text-yellow-500" /> 레벨
          </span>
          <span className="font-medium">{level}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="flex items-center gap-2">
            <CoinIcon className="w-5 h-5 text-amber-500" /> 코인
          </span>
          <span className="font-medium">{profile.coins ?? 0}</span>
        </div>

        <div>
          <span className="text-sm font-medium">
            XP {profile.xp ?? 0}/{xpForNextLevel}
          </span>
          <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full mt-1">
            <div
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${xpProgress}%` }}
            ></div>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <span className="flex items-center gap-2">
            <LeafIcon className="w-5 h-5 text-green-500" /> 재배 중
          </span>
          <span className="font-medium">{currentCrop ? currentCrop.name : '없음'}</span>
        </div>
      </div>
    </div>
  );
};

export default UserProfileCard;
