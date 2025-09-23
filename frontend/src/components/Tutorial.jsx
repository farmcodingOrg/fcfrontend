import React, { useState, useLayoutEffect } from 'react';

const TUTORIAL_STEPS = [
  { selector: 'body', title: '🌱 팜코딩에 오신 것을 환영합니다!', content: 'AI와 블록코딩으로 스마트팜을 제어하는 방법을 안내합니다.', position: 'center' },
  { selector: '#control-panel-card', title: '🕹️ 제어판', content: '펌프, LED 같은 장치를 제어하거나 AI 농부에게 질문하세요.', position: 'left' },
  { selector: '#blockly-editor-wrapper', title: '🤖 블록 코딩', content: '블록을 조합해 자동화 규칙을 만드세요.', position: 'right' },
  { selector: '#ai-block-generator-button', title: '✨ AI 힌트 생성', content: '문장으로 입력하면 AI가 블록을 만들어줍니다!', position: 'bottom' },
  { selector: '#run-code-button', title: '🚀 코드 실행', content: '만든 코드를 실행합니다.', position: 'top' },
  { selector: '#event-log-container', title: '📰 이벤트 로그', content: '코드 실행 결과나 알림이 여기에 표시됩니다.', position: 'top' },
  { selector: '#missions-button', title: '🏆 도전과제', content: '코딩 실력을 키울 수 있는 도전과제를 확인하세요.', position: 'top' },
];

const Tutorial = ({ onClose }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [highlightStyle, setHighlightStyle] = useState(null);
  const [tooltipStyle, setTooltipStyle] = useState({});

  const step = TUTORIAL_STEPS[currentStepIndex];

  useLayoutEffect(() => {
    if (!step) return;

    const updatePosition = () => {
      const element = document.querySelector(step.selector);
      if (element) {
        const rect = element.getBoundingClientRect();
        setHighlightStyle({
          width: rect.width + 16,
          height: rect.height + 16,
          top: rect.top - 8,
          left: rect.left - 8,
        });

        const tooltipHeight = 150, tooltipWidth = 320;
        let topValue, leftValue;

        switch (step.position) {
          case 'bottom':
            topValue = rect.bottom + 15;
            leftValue = rect.left + rect.width / 2 - tooltipWidth / 2;
            break;
          case 'top':
            topValue = rect.top - tooltipHeight - 15;
            leftValue = rect.left + rect.width / 2 - tooltipWidth / 2;
            break;
          case 'left':
            topValue = rect.top + rect.height / 2 - tooltipHeight / 2;
            leftValue = rect.left - tooltipWidth - 15;
            break;
          case 'right':
            topValue = rect.top + rect.height / 2 - tooltipHeight / 2;
            leftValue = rect.right + 15;
            break;
          default:
            topValue = rect.bottom + 15;
            leftValue = rect.left + rect.width / 2 - tooltipWidth / 2;
            break;
        }

        if (leftValue < 10) leftValue = 10;
        if (topValue < 10) topValue = 10;
        if (leftValue + tooltipWidth > window.innerWidth - 10) {
          leftValue = window.innerWidth - tooltipWidth - 10;
        }
        if (topValue + tooltipHeight > window.innerHeight - 10) {
          topValue = window.innerHeight - tooltipHeight - 10;
        }

        setTooltipStyle({ top: `${topValue}px`, left: `${leftValue}px` });
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    return () => window.removeEventListener('resize', updatePosition);
  }, [step]);

  if (!step) return null;

  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === TUTORIAL_STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[100]">
      <div
        className="absolute inset-0 bg-black/60 transition-all duration-300"
        style={
          highlightStyle
            ? {
                clipPath: `path('M0 0 H ${window.innerWidth} V ${window.innerHeight} H 0 Z M${highlightStyle.left} ${highlightStyle.top} H ${
                  highlightStyle.left + highlightStyle.width
                } V ${highlightStyle.top + highlightStyle.height} H ${highlightStyle.left} Z')`,
              }
            : {}
        }
      ></div>

      <div className="fixed bg-gray-900 rounded-lg shadow-2xl p-4 w-80 animate-fadeInUp" style={tooltipStyle}>
        <h4 className="font-bold text-lg mb-2 text-white/80">{step.title}</h4>
        <p className="text-sm mb-4 text-white/80">{step.content}</p>

        <div className="flex justify-between items-center">
          <button onClick={onClose} className="text-xs hover:underline text-white/80">
            튜토리얼 종료
          </button>
          <div className="flex gap-2">
            {!isFirstStep && (
              <button onClick={() => setCurrentStepIndex((i) => i - 1)} className="btn-secondary text-sm py-1 px-3 text-white/80">
                이전
              </button>
            )}
            {isLastStep ? (
              <button onClick={onClose} className="btn-primary text-sm py-1 px-3 text-white/80">
                완료!
              </button>
            ) : (
              <button onClick={() => setCurrentStepIndex((i) => i + 1)} className="btn-primary text-sm py-1 px-3 text-white/80">
                다음
              </button>
            )}
          </div>
        </div>
        <div className="text-center text-xs mt-2 text-gray-500">
          {currentStepIndex + 1} / {TUTORIAL_STEPS.length}
        </div>
      </div>
    </div>
  );
};

export default Tutorial;
