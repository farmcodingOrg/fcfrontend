// constants/BUTTERHEAD_COURSE.js
// 버터헤드 코스: 스마트팜 제어 + AI 프롬프트 학습 포함 커리큘럼
// - 학습 흐름: 기본 제어 → 조건/센서 → 시간/이벤트 → 종합 제어·수확
// - 미션 해금 규칙: 코스 첫 미션만 오픈, 나머지는 nextMissionId 체인을 따라 순차 해금

export const BUTTERHEAD_COURSE = [
  {
    id: "butterhead",
    title: "버터헤드 코스",
    description: "스마트팜 제어 학습용 과정",
    weeks: [
      // ------------------- 1주차 -------------------
      {
        week: 1,
        title: "기본 제어와 순차",
        description: "LED 제어와 순차 구조 학습",
        missions: [
          {
            id: 101,
            title: "LED 켜기",
            type: "status",
            checkTarget: "led_status",
            expected: ["ON"],
            nextMissionId: 102,
            startTime: null,
          },
          {
            id: 102,
            title: "LED 끄기",
            type: "status",
            checkTarget: "led_status",
            expected: ["OFF"],
            nextMissionId: 103,
            startTime: null,
          },
          {
            id: 103,
            title: "순차 제어 (켜고 5초 뒤 끄기)",
            type: "custom",
            expected: ["led_sequence"],
            nextMissionId: 104,
            startTime: null,
          },
          {
            id: 104,
            title: "AI에게 묻기: 발아 환경",
            type: "askAI",
            expected: ["발아 환경"],
            nextMissionId: 201,
            startTime: null,
          },
        ],
      },

      // ------------------- 2주차 -------------------
      {
        week: 2,
        title: "조건문과 환기",
        description: "센서 값을 활용한 조건 제어",
        missions: [
          {
            id: 201,
            title: "고온 대처(팬 자동)",
            type: "status",
            checkTarget: "fan_status",
            expected: ["ON"],
            condition: { key: "temperature", operator: ">", value: 28 },
            nextMissionId: 202,
            startTime: null,
          },
          {
            id: 202,
            title: "건조 대처(펌프 자동)",
            type: "blockly",
            expected: ["if", "soil_moisture", "pump_on"],
            nextMissionId: 203,
            startTime: null,
          },
          {
            id: 203,
            title: "AI에게 묻기: 조건 개선 제안",
            type: "askAI",
            expected: ["조건 개선 제안"],
            nextMissionId: 204,
            startTime: null,
          },
          {
            id: 204,
            title: "센서 로그 주기 기록",
            type: "blockly",
            expected: ["repeat_every", "log_append"],
            nextMissionId: 205,
            startTime: null,
          },
          {
            id: 205,
            title: "이동평균으로 물주기 결정",
            type: "blockly",
            expected: ["log_avg", "actuator_set_simple"],
            isUnlockMission: true, // 3주차 해금
            nextMissionId: 301,
            startTime: null,
          },
        ],
      },

      // ------------------- 3주차 -------------------
      {
        week: 3,
        title: "시간과 이벤트",
        description: "시간 기반 자동 제어",
        missions: [
          {
            id: 301,
            title: "야간 소등 (블록코딩)",
            type: "blockly",
            expected: ["if", "hour", "led_off"],
            nextMissionId: 302,
            startTime: null,
          },
          {
            id: 302,
            title: "주간 조명 (블록코딩)",
            type: "blockly",
            expected: ["if", "hour", "lux", "led_on"],
            nextMissionId: 303,
            startTime: null,
          },
          {
            id: 303,
            title: "자동 물주기 (블록코딩)",
            type: "blockly",
            expected: ["if", "soil_moisture", "pump_on"],
            nextMissionId: 304,
            startTime: null,
          },
          {
            id: 304,
            title: "AI에게 묻기: 버그 원인 찾기",
            type: "askAI",
            expected: ["버그 원인 찾기"],
            nextMissionId: 305,
            startTime: null,
          },
          {
            id: 305,
            title: "스케줄 실행(특정 시각 동작)",
            type: "blockly",
            expected: ["schedule_at", "actuator_set_simple"],
            isUnlockMission: true, // 4주차 해금
            nextMissionId: 401,
            startTime: null,
          },
        ],
      },

      // ------------------- 4주차 -------------------
      {
        week: 4,
        title: "종합 관리",
        description: "복합 상황에 대응하는 종합 제어",
        missions: [
          {
            id: 401,
            title: "고온 건조 대처 (블록코딩)",
            type: "blockly",
            expected: ["if", "temperature", "soil_moisture", "fan_on", "pump_on"],
            nextMissionId: 402,
            startTime: null,
          },
          {
            id: 402,
            title: "최적 환경 유지 (블록코딩)",
            type: "blockly",
            expected: ["while", "check_sensors", "adjust_environment"],
            nextMissionId: 403,
            startTime: null,
          },
          {
            id: 403,
            title: "AI에게 묻기: 수확 조건 점검",
            type: "askAI",
            expected: ["수확 조건 점검"],
            nextMissionId: 404,
            startTime: null,
          },
          {
            id: 404,
            title: "수확! (블록코딩)",
            type: "blockly",
            expected: ["harvest"],
            nextMissionId: 405,
            startTime: null,
          },
          {
            id: 405,
            title: "수확 결과 공유 (블록코딩)",
            type: "blockly",
            expected: ["ui_request_photo", "share_upload"],
            isUnlockMission: true, // 코스 완료
            startTime: null,
          },
        ],
      },
    ],
  },
];
