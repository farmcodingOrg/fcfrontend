import { BUTTERHEAD_COURSE } from "../constants/butterHeadCourse";

// ======================
// 블록코딩 관련 유틸
// ======================
const checkBlockly = (blocklyCode, expected) => {
  if (!blocklyCode) return false;
  return expected.every((block) => blocklyCode.includes(block));
};

// ======================
// Timestamp normalize 유틸
// ======================
const normalizeTs = (ts) =>
  typeof ts === "string" ? new Date(ts).getTime() : ts;

// ======================
// 액션 로그 매칭 (status용)
// 필요 시 pump/fan 등도 추가하세요.
// ======================
const statusActionMatchers = {
  led_status: {
    ON: (m) => m.includes("LED 켜기 실행") || m.includes("명령 실행: led_on"),
    OFF: (m) =>
      m.includes("LED 끄기 실행") ||
      m.includes("5초 대기 후 LED 끔") ||
      m.includes("명령 실행: led_off"),
  },
  pump_status: {
    ON: (m) => m.includes("펌프 켜기 실행") || m.includes("명령 실행: pump_on"),
    OFF: (m) => m.includes("펌프 끄기 실행") || m.includes("명령 실행: pump_off"),
  },
};

// ======================
// 커스텀 미션 로직 모음
// ======================
const customChecks = {
  led_sequence: (_status, _profile, logs) => {
    if (!logs || logs.length === 0) return false;

    const isOnMsg = (m) =>
      m.includes("LED 켜기 실행") || m.includes("명령 실행: led_on");
    const isOffMsg = (m) =>
      m.includes("LED 끄기 실행") ||
      m.includes("5초 대기 후 LED 끔") ||
      m.includes("명령 실행: led_off");

    // 오래된 → 최신 순으로 정렬
    const ordered = [...logs].sort(
      (a, b) => normalizeTs(a.timestamp) - normalizeTs(b.timestamp)
    );

    // 모든 ON → OFF 페어 검사
    for (let i = 0; i < ordered.length; i++) {
      if (isOnMsg(ordered[i].message)) {
        const onTime = normalizeTs(ordered[i].timestamp);

        // 해당 ON 이후의 OFF 찾기
        const offLog = ordered.slice(i + 1).find((l) => isOffMsg(l.message));
        if (offLog) {
          const offTime = normalizeTs(offLog.timestamp);
          const diff = offTime - onTime;
          console.log("LED check pair:", { onTime, offTime, diff });

          if (diff >= 5000) {
            return true; // ✅ 하나라도 조건 만족하면 성공
          }
        }
      }
    }

    return false; // 어떤 페어도 조건 만족 못함
  },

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

  all_missions_cleared: (_, profile) => {
    const allMissions = BUTTERHEAD_COURSE.flatMap((course) =>
      course.weeks.flatMap((week) => week.missions.map((m) => m.id))
    );
    return allMissions.every((id) => profile.clearedMissions.includes(id));
  },
};

// ======================
// 미션 실행 함수 (실행만 담당)
// ======================
export const executeMission = (mission, setStatus, addLog, setActiveMission) => {
  if (!mission) return;

  if (!mission.startTime) {
    mission.startTime = Date.now();
  }
  console.log(`▶️ Mission ${mission.id} 시작 at ${mission.startTime}`);

  switch (mission.id) {
    case 101: // LED 켜기
      setStatus((prev) => {
        const updated = { ...prev, led_status: "ON" };
        return updated;
      });
      addLog("LED 켜기 실행", "💡");
      break;

    case 102: // LED 끄기
      setStatus((prev) => {
        const updated = { ...prev, led_status: "OFF" };
        return updated;
      });
      addLog("LED 끄기 실행", "🔌");
      break;

    case 103: // 순차 제어
      setStatus((prev) => {
        const updated = { ...prev, led_status: "ON" };
        return updated;
      });
      addLog("LED 켜기 실행", "💡");

      setTimeout(() => {
        setStatus((prev) => {
          const updated = { ...prev, led_status: "OFF" };
          return updated;
        });
        addLog("5초 대기 후 LED 끔", "⏱️");
      }, 5000);
      break;

    default:
      console.warn("⚠️ 실행 로직이 정의되지 않은 미션:", mission.id);
  }
};

// ======================
// 미션 판정 함수 (expected 배열 기반)
// ======================
export const checkMission = (
  mission,
  status,
  logs,
  profile,
  blocklyCode,
  userPrompt // askAI 검증 시 필요
) => {
  if (!mission || !Array.isArray(mission.expected)) return false;

  // 기본 필터: startTime 이후 로그만
  let filteredLogs = logs;
  if (mission.startTime) {
    filteredLogs = logs
      .map((l) => ({ ...l, ts: normalizeTs(l.timestamp) }))
      .filter((l) => l.ts >= mission.startTime)
      .sort((a, b) => a.ts - b.ts);

    // console.log(
    //   `📝 Mission ${mission.id} logs after ${mission.startTime}:`,
    //   filteredLogs.map((l) => ({ msg: l.message, ts: l.ts }))
    // );
  }

  switch (mission.type) {
    case "status": {
      const actualValue = status[mission.checkTarget];
      const isStateOk = mission.expected.includes(actualValue);

      let hasRelevantAction = true;
      if (mission.startTime) {
        const matchers = statusActionMatchers[mission.checkTarget];
        if (matchers) {
          hasRelevantAction = mission.expected.some((exp) =>
            filteredLogs.some((l) => matchers[exp]?.(l.message))
          );
        } else {
          hasRelevantAction = filteredLogs.length > 0;
        }
      }

      return isStateOk && hasRelevantAction;
    }

    case "custom": {
      return mission.expected.some((exp) => {
        const checker = customChecks[exp];
        return checker ? checker(status, profile, filteredLogs) : false;
      });
    }

    case "blockly": {
      return checkBlockly(blocklyCode, mission.expected);
    }

    case "askAI": {
      if (!Array.isArray(mission.expected) || mission.expected.length === 0) return false;
    
      // normalize: 공백 제거 + 소문자 변환
      const normalize = (s) => s.replace(/\s+/g, "").toLowerCase();
    
      const normalizedPrompt = userPrompt ? normalize(userPrompt) : "";
      const normalizedExpected = mission.expected.map((k) => normalize(k));
    
      // 1) 프롬프트 직접 입력 검사
      const promptOk = normalizedExpected.some((keyword) =>
        normalizedPrompt.includes(keyword)
      );
    
      // 2) 로그 메시지 검사 (단, "도전과제 시작" 로그는 무시)
      const logOk = filteredLogs.some((l) => {
        if (l.message.startsWith("도전과제 시작")) return false;
        const normalizedMsg = normalize(l.message);
        return normalizedExpected.some((keyword) => normalizedMsg.includes(keyword));
      });
    
      return promptOk || logOk;
    }
    
    
    

    default:
      console.warn("⚠️ 알 수 없는 미션 타입:", mission.type);
      return false;
  }
};
