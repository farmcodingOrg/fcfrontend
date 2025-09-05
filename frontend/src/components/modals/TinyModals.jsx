import React from 'react';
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
    <textarea className="w-full h-64 font-mono" readOnly value={code} />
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

// ✨ AI 블록 생성
export const AiBlockGeneratorModal = ({ onClose, onGenerate, isLoading }) => (
  <ModalCore title="✨ AI 블록 생성" onClose={onClose}>
    <textarea className="w-full h-24" placeholder="자동화 규칙을 입력하세요..." />
    <button className="btn-primary w-full mt-2" disabled={isLoading}>생성하기</button>
  </ModalCore>
);
