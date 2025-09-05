import React from 'react';
import { AwardIcon, LeafIcon, CoinIcon } from '../Icons';
import { CROPS, getXpForNextLevel } from '../../constants';

const UserProfileCard = ({ user, profile }) => {
  const currentCrop = CROPS.find(c => c.id === profile.currentCrop);
  const xpForNextLevel = getXpForNextLevel(profile.level);
  const xpProgress = (profile.xp / xpForNextLevel) * 100;

  return (
    <div className="card">
      <div className="flex items-center gap-4 mb-4">
        {user?.photoURL && <img src={user.photoURL} alt="User" className="w-14 h-14 rounded-full" />}
        <div>
          <h3 className="text-xl font-bold">{user?.displayName || '게스트 농부'}</h3>
          <p className="text-sm text-gray-500">나의 농장 현황</p>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="flex gap-2"><AwardIcon className="w-5 h-5 text-yellow-500"/>레벨</span>
          <span>{profile.level}</span>
        </div>
        <div className="flex justify-between">
          <span className="flex gap-2"><CoinIcon className="w-5 h-5 text-amber-500"/>코인</span>
          <span>{profile.coins}</span>
        </div>
        <div>
          <span>XP {profile.xp}/{xpForNextLevel}</span>
          <div className="w-full bg-gray-200 h-2 rounded-full">
            <div className="bg-primary h-2 rounded-full" style={{ width: `${xpProgress}%` }}></div>
          </div>
        </div>
        <div className="flex justify-between">
          <span className="flex gap-2"><LeafIcon className="w-5 h-5 text-green-500"/>재배 중</span>
          <span>{currentCrop ? currentCrop.name : '없음'}</span>
        </div>
      </div>
    </div>
  );
};

export default UserProfileCard;
