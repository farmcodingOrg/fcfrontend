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
  apiKey: "AIzaSyD8naqqpZWX2Xoa3MusCygJduBQEhYU1AE",
  authDomain: "farmcoding-454a1.firebaseapp.com",
  projectId: "farmcoding-454a1",
  storageBucket: "farmcoding-454a1.firebasestorage.appspot.com",
  messagingSenderId: "697705324877",
  appId: "1:697705324877:web:86b1988aef582993b0d704",
  measurementId: "G-5747HB5BMN"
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
