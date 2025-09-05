export const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "xxx.firebaseapp.com",
  databaseURL: "https://xxx.firebaseio.com",
  projectId: "xxx",
  storageBucket: "xxx.appspot.com",
  messagingSenderId: "xxx",
  appId: "xxx"
};

export const CROPS = [
  { id: 'tomato', name: '토마토', emoji: '🍅', unlockLevel: 1 },
];

export const DEFAULT_PROFILE = {
  level: 1,
  xp: 0,
  coins: 0,
  currentCrop: null,
  unlockedCrops: [],
  clearedMissions: [],
};

export const XP_PER_CHECKIN = 10;
export const XP_PER_MISSION = 50;
export const COINS_PER_CHECKIN = 5;
export const COINS_PER_MISSION = 20;

export const STORE_ITEMS = [];
export const PHYSICAL_STORE_ITEMS = [];

export const ADMIN_UIDS = ["admin_uid"];
export const WMO_CODES = { 0: "맑음", 1: "흐림" };

export const BUTTERHEAD_COURSE = [
  { week: 1, title: "Week 1", description: "설명", missions: [] }
];

export const getXpForNextLevel = (level) => level * 100;
