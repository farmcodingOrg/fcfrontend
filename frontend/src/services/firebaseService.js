// firebaseService.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getDatabase } from "firebase/database";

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
export const isFirebaseConfigured = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY";

// ✅ 로그인 / 로그아웃 함수
export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  await signInWithPopup(auth, provider);
};

export const logout = async () => {
  await signOut(auth);
};

export { auth, db };
