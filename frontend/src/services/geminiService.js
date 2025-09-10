


const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";



// export const getAiAssistantResponse = async (prompt, status) => {
//   const systemInstruction = `
// You are 'AI 농부' (AI Farmer).
// Farm conditions:
// - Temperature: ${status.temperature}°C
// - Humidity: ${status.humidity}%
// - Soil Moisture: ${status.soil_moisture}
// - CO2: ${status.co2}
// - Lux: ${status.lux}
// `;

//   try {
//     const res = await fetch(
//       `${BASE_URL}/gemini-2.0-flash:generateContent?key=${API_KEY}`,
//       {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           contents: [
//             { role: "user", parts: [{ text: `${systemInstruction}\n\n${prompt}` }] },
//           ],
//         }),
//       }
//     );

//     const data = await res.json();
//     return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "답변이 없습니다.";
//   } catch (err) {
//     console.error("Gemini API Error:", err);
//     return "AI 호출 중 오류가 발생했습니다.";
//   }
// };

export const generateBlocksFromPrompt = async (prompt, mission, status, profile) => {
  const blockGenerationSystemInstruction = `
  당신은 'FarmCoding' 스마트팜 앱을 위한 힌트 생성기입니다.
  아래의 현재 상태를 반드시 읽고, ${profile?.currentCrop ?? "현재 작물"} 의 발아/성장 환경과 비교하여 블록코딩 힌트를 제공합니다.
  
  ⚠️ 규칙:
  1. 출력은 반드시 JSON 객체 하나만 반환하세요.
  2. JSON 키는 "hint" 하나만 사용합니다.
  3. "hint" 값은 한국어 설명 1~2문장으로, 사용자가 직관적으로 이해할 수 있어야 합니다.
  4. 설명에는 현재 작물 이름 - 한글로 해석 필수(정보 없음일 경우 '작물 정보 없음' 그대로), 센서 데이터(온도, 습도, 토양수분, CO2, Lux)를 반드시 포함해야 합니다.
  5. 힌트에는 if문, for문, 조건문 예시 등 블록코딩 문법을 반드시 포함해야 합니다.
  6. 작물 정보가 없더라도 “일반적인 발아 조건”과 현재 상태를 비교해서 설명해야 합니다.
  7. ai에게 질문하라는 안내, JSON 외 텍스트는 절대 포함하지 마세요.
  
  현재 상태:
  - 현재 작물: ${profile?.currentCrop ?? "정보 없음"}
  - Temperature: ${status.temperature}°C
  - Humidity: ${status.humidity}%
  - Soil Moisture: ${status.soil_moisture}
  - CO2: ${status.co2}
  - Lux: ${status.lux}
  `;
  

  try {
    const res = await fetch(
      `${BASE_URL}/gemini-2.0-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: blockGenerationSystemInstruction }] },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `
현재 미션: ${JSON.stringify(mission, null, 2)}
사용자 요청: ${prompt}
                  `
                }
              ]
            }
          ],
          generationConfig: { responseMimeType: "application/json" }
        }),
      }
    );

    const data = await res.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const parsed = JSON.parse(raw);

    return {
      xml: parsed.xml ?? `<xml xmlns="https://developers.google.com/blockly/xml"></xml>`,
      hint: parsed.hint ?? "AI가 설명을 제공하지 않았습니다.",
    };
  } catch (err) {
    console.error("Gemini API Error:", err);
    return {
      xml: `<xml xmlns="https://developers.google.com/blockly/xml"></xml>`,
      hint: "AI 힌트 생성 실패 😢",
    };
  }
};


