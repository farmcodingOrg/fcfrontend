import React, { useState } from "react";
import ModalCore from './ModalCore';

// 📹 CCTV
export const CctvModal = ({ onClose }) => (
  <ModalCore title="📹 CCTV" onClose={onClose}>
    <iframe
      title="farmcoding-cctv"
      className="w-full aspect-video"
      src="https://www.youtube.com/embed/-JhoMGoAfFc"
    />
  </ModalCore>
);

// ⚙️ 설정
export const SettingsModal = ({ onClose }) => (
  <ModalCore title="⚙️ 설정" onClose={onClose}>
    <p>여기서 온도 기준, OTA 토글 등을 설정할 수 있어요.</p>
  </ModalCore>
);

// </> 코드 보기
export const CodeViewModal = ({ onClose, code }) => (
  <ModalCore title="</> 코드 보기" onClose={onClose}>
    <textarea className="w-full h-64 font-mono p-8" readOnly value={code} />
  </ModalCore>
);

// 🏆 도전과제
export const MissionModal = ({ onClose, onStartMission }) => (
  <ModalCore title="🏆 도전과제" onClose={onClose}>
    <button onClick={() => onStartMission({})} className="btn-secondary">도전 시작</button>
  </ModalCore>
);

// 🤖 AI 농부
export const AiAssistantModal = ({ onClose, status }) => (
  <ModalCore title="🤖 AI 농부" onClose={onClose}>
    <p>센서 데이터: {JSON.stringify(status)}</p>
  </ModalCore>
);


export const AiBlockGeneratorModal = ({ onClose, onGenerate, isLoading, hint }) => {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt || isLoading) return;
  
    // ✅ 사용자가 입력한 프롬프트 로그로 저장
    // (App 쪽 logAndAlert에서 받아서 DB에도 넣어도 됨)
    onGenerate(prompt);
  
    setPrompt(""); // 제출 후 초기화
  };

  return (
    <ModalCore title="✨ AI 힌트 생성" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          className="w-full h-24 text-black p-4"
          placeholder="자동화 규칙을 입력하세요..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          className="btn-primary w-full mt-2"
          disabled={isLoading || !prompt}
        >
          {isLoading ? "🧠 생성 중..." : "생성하기"}
        </button>
      </form>

      {hint && (
        <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">
          💡 <strong>AI 힌트:</strong> {hint}
        </p>
      )}

    </ModalCore>
  );
};


