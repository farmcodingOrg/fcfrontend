// firebaseService.js
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from "firebase/auth";
import {
  getDatabase,
  ref,
  set,
  get,
  update
} from "firebase/database";

// ✅ Firebase 설정
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID,
};

// ✅ Firebase 초기화
const app = initializeApp(firebaseConfig);

// ✅ Firebase 인증 & DB
const auth = getAuth(app);
const db = getDatabase(app);

// ✅ Firebase 설정 여부 체크
export const isFirebaseConfigured =
  !!firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY";

// ✅ Google 로그인 함수 (UID 등록 + 인덱스 + ESP 연결용)
export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const user = result.user;
  const uid = user.uid;

  // ✅ UID 인덱스 등록 (ESP가 이걸 통해 UID를 탐색)
  await set(ref(db, `user_keys/${uid}`), true);

  // ✅ users/{uid}/esp_ip 기본 구조 보장
  await update(ref(db, `users/${uid}/esp_ip`), {
    esp1: "",
    esp2: ""
  });

  // ✅ users/{uid}/profile 기본값 보장 (없을 경우 자동 생성)
  await update(ref(db, `users/${uid}/profile`), {
    email: user.email || null,
    displayName: user.displayName || null,
    createdAt: Date.now(),
    coins: 100,
    xp: 0,
    level: 1,
    unlockedCrops: ["lettuce"],
    tutorialCompleted: false
  });

  console.log(`✅ Firebase user_keys 등록 및 기본 프로필 초기화 완료: ${uid}`);
  return user;
};

// ✅ 로그아웃 함수
export const logout = async () => {
  await signOut(auth);
};

// ✅ 기기 초기화 (ESP 재부팅용)
export const handleDeviceReset = async (uid) => {
  if (!uid) return alert("로그인 후 이용 가능합니다.");
  if (
    !window.confirm(
      "정말 기기를 초기화하시겠습니까?\n(와이파이 및 연결정보가 삭제됩니다)"
    )
  )
    return;

  await set(ref(db, `users/${uid}/smartfarm/status/reset`), true);
  alert("📡 기기 초기화 명령이 전송되었습니다.\n잠시 후 ESP가 재부팅됩니다.");
};

// ✅ export
export { auth, db };
