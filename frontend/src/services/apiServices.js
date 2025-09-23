// services/apiServices.js (정리된 버전)
import { ref as dbRef, push, update, set } from "firebase/database";
import { db } from "./firebaseService";

// 이벤트 로그 추가
export async function addEventLog(userId, message, icon = "📜") {
  const log = { message, icon, timestamp: Date.now() };
  const ref = dbRef(db, `users/${userId}/eventLogs`);
  await push(ref, log);
  return { log };
}

// 센서 제어 명령 (Flask 직접 호출 ❌ → Firebase commands에 기록)
export async function sendCommand(userId, command) {
  const ref = dbRef(db, `users/${userId}/smartfarm/commands`);
  await push(ref, {
    command,
    timestamp: Date.now()
  });
  return { success: true };
}
