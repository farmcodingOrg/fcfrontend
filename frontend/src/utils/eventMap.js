// utils/eventMap.js

export const EVENT_MAP = {
    MISSION_START: (title) => ({
      message: `도전 시작: ${title}`,
      icon: "🏆",
      type: "info"
    }),
    MISSION_SUCCESS: (title) => ({
      message: `🎉 성공: ${title}`,
      icon: "🏆",
      type: "success"
    }),
    MISSION_FAIL: (title) => ({
      message: `⚠️ 실패: ${title}`,
      icon: "⚠️",
      type: "danger"
    }),
    COMMAND: (cmd) => ({
      message: `명령 실행: ${cmd}`,
      icon: "⚙️",
      type: "info"
    }),
    ASK_AI: (prompt) => ({
        message: `🤖 AI 질문: ${prompt}`,
        icon: "✨",
        type: "info",
      }),
    CODE_RUN_START: () => ({
      message: "블록코드 실행 시작",
      icon: "🤖",
      type: "info"
    }),
    CODE_RUN_DONE: () => ({
      message: "블록코드 실행 완료!",
      icon: "✅",
      type: "success"
    }),
    CODE_ERROR: (err) => ({
      message: `코드 실행 오류: ${err}`,
      icon: "❌",
      type: "danger"
    }),
    COURSE_PURCHASE: (cropId) => ({
      message: `🌱 ${cropId} 코스 구매 완료`,
      icon: "📦",
      type: "success"
    }),
    TEMP_HIGH: (t) => ({
      message: `🔥 고온 경고! ${t}°C`,
      icon: "🌡️",
      type: "danger"
    }),
    TEMP_LOW: (t) => ({
      message: `❄️ 저온 경고! ${t}°C`,
      icon: "🌡️",
      type: "info"
    }),
  };
  