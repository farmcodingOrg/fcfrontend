import { BUTTERHEAD_COURSE } from "../constants/butterHeadCourse";

// ======================
// 블록코딩 관련 유틸
// ======================
const checkBlockly = (blocklyCode, expected) => {
  if (!blocklyCode) return false;
  return expected.every((block) => blocklyCode.includes(block));
};

// ======================
// Timestamp normalize 유틸 (안전하게)
// ======================
const normalizeTs = (ts) => {
  if (!ts) return 0;
  return typeof ts === "string" ? new Date(ts).getTime() : ts;
};

// ======================
// 액션 로그 매칭 (status용)
// ======================
const statusActionMatchers = {
  led_status: {
    ON: (msg) => msg.includes("명령 실행: led_on"),
    OFF: (msg) => msg.includes("명령 실행: led_off"),
  },
  pump_status: {
    ON: (msg) => msg.includes("명령 실행: pump_on"),
    OFF: (msg) => msg.includes("명령 실행: pump_off"),
  },
};

// ======================
// 커스텀 미션 로직 모음
// ======================
const customChecks = {
  // LED ON 후 5초 이상 경과 후 OFF 로그 확인
  led_sequence: (_status, _profile, logs, _blockly, _courses, mission) => {
    if (!logs || logs.length === 0) return false;

    const isOnMsg = (m) => m.includes("명령 실행: led_on");
    const isOffMsg = (m) => m.includes("명령 실행: led_off");

    // ✅ 미션 시작 이후 로그만 사용
    const ordered = logs
      .filter((l) => l.timestamp > (mission?.startTime || 0))
      .sort((a, b) => normalizeTs(a.timestamp) - normalizeTs(b.timestamp));

    for (let i = 0; i < ordered.length; i++) {
      if (isOnMsg(ordered[i].message)) {
        const onTime = normalizeTs(ordered[i].timestamp);
        const offLog = ordered.slice(i + 1).find((l) => isOffMsg(l.message));
        if (offLog) {
          const offTime = normalizeTs(offLog.timestamp);
          if (offTime - onTime >= 5000) {
            return true;
          }
        }
      }
    }
    return false;
  },

  // 환경 최적 조건
  optimal_environment: (status) => {
    return (
      status.temperature >= 20 &&
      status.temperature <= 28 &&
      status.humidity >= 50 &&
      status.humidity <= 70 &&
      status.co2 >= 400 &&
      status.co2 <= 800
    );
  },

  // 모든 미션 클리어 확인 (DB 기준)
  all_missions_cleared: (_, __, ___, ____, courses) => {
    if (!courses?.butterhead?.weeks) return false;
    return Object.values(courses.butterhead.weeks).every((week) =>
      Object.values(week.missions).every((m) => m.status === "cleared")
    );
  },
};

// ======================
// 미션 실행 함수
// ======================
export const executeMission = async (mission, setStatus, addLog, setActiveMission) => {
  if (!mission) return;

  if (!mission.startTime) {
    mission.startTime = Date.now();
  }
  console.log(`▶️ Mission ${mission.id} 시작 at ${mission.startTime}`);

  switch (mission.id) {
    case 101: // LED 켜기
      setStatus((prev) => ({ ...prev, led_status: "ON" }));
      addLog("명령 실행: led_on", "💡");
      break;

    case 102: // LED 끄기
      setStatus((prev) => ({ ...prev, led_status: "OFF" }));
      addLog("명령 실행: led_off", "🔌");
      break;

    case 103: // 순차 제어 (켜고 5초 뒤 끔)
      setStatus((prev) => ({ ...prev, led_status: "ON" }));
      addLog("명령 실행: led_on", "💡");

      await new Promise((resolve) => setTimeout(resolve, 5000));
      setStatus((prev) => ({ ...prev, led_status: "OFF" }));
      addLog("명령 실행: led_off", "⏱️");
      break;

    default:
      console.warn("⚠️ 실행 로직이 정의되지 않은 미션:", mission.id);
  }
};

// ======================
// 미션 판정 함수
// ======================
export function checkMission(mission, status, logs, profile, blocklyCode, courses) {
  if (!mission) return false;

  console.log("🔍 checkMission 호출:", mission.id, mission.type, mission.expected);

  // ✅ 미션 시작 직후(예: <1초)에는 판정 스킵 → 바로 클리어 방지
  if (mission.startTime && Date.now() - mission.startTime < 1000) {
    return false;
  }

  switch (mission.type) {
    case "status": {
      const currentVal = status[mission.checkTarget];
      const messages = logs
        .filter((l) => l.timestamp > (mission.startTime || 0)) // ✅ 시작 이후 로그만
        .map((l) => l.message);

      return mission.expected.some((exp) => {
        const matcher = statusActionMatchers[mission.checkTarget]?.[exp];
        return currentVal === exp && matcher && messages.some(matcher);
      });
    }

    case "blockly":
      return checkBlockly(blocklyCode, mission.expected);

    case "custom":
      return mission.expected.some((rule) =>
        customChecks[rule]?.(status, profile, logs, blocklyCode, courses, mission)
      );

    case "askAI":
      return mission.expected.some((keyword) =>
        (mission.lastPrompt || "").includes(keyword)
      );
    default:
      return false;
  }
}
