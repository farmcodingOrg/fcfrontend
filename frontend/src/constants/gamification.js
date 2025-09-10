// Gamification 상수
export const XP_PER_MISSION = 50;
export const XP_PER_CHECKIN = 20;
export const COINS_PER_MISSION = 10;
export const COINS_PER_CHECKIN = 5;

export const getXpForNextLevel = (level) => 100 + (level - 1) * 50;
