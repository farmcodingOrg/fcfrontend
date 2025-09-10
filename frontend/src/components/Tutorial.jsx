import React, { useEffect, useState, useLayoutEffect } from 'react';

const Tutorial = ({ steps, currentStepIndex, onNext, onPrev, onClose }) => {
  const [highlightStyle, setHighlightStyle] = useState(null);
  const [tooltipStyle, setTooltipStyle] = useState({});

  const step = steps[currentStepIndex];

  useLayoutEffect(() => {
    if (!step) {
      setHighlightStyle(null);
      return;
    }

    const updatePosition = () => {
      const element = document.querySelector(step.selector);
      if (element) {
        const rect = element.getBoundingClientRect();
        const newHighlightStyle = {
          width: rect.width + 16,
          height: rect.height + 16,
          top: rect.top - 8,
          left: rect.left - 8,
        };
        setHighlightStyle(newHighlightStyle);

        const newTooltipStyle = {};
        const tooltipHeight = 150; // Approximate height
        const tooltipWidth = 320;  // Approximate width

        if (step.position === 'center') {
          newTooltipStyle.top = '50%';
          newTooltipStyle.left = '50%';
          newTooltipStyle.transform = 'translate(-50%, -50%)';
        } else {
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

          // Boundary check
          if (leftValue < 10) leftValue = 10;
          if (topValue < 10) topValue = 10;
          if (leftValue + tooltipWidth > window.innerWidth - 10) {
            leftValue = window.innerWidth - tooltipWidth - 10;
          }
          if (topValue + tooltipHeight > window.innerHeight - 10) {
            topValue = window.innerHeight - tooltipHeight - 10;
          }

          newTooltipStyle.top = `${topValue}px`;
          newTooltipStyle.left = `${leftValue}px`;
        }

        setTooltipStyle(newTooltipStyle);

      } else if (step.selector === 'body') {
        setHighlightStyle({ width: 0, height: 0, top: 0, left: 0 });
        setTooltipStyle({ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' });
      } else {
        setHighlightStyle(null);
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    return () => window.removeEventListener('resize', updatePosition);
  }, [step]);

  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === steps.length - 1;

  if (!step) return null;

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

      <div
        className="fixed bg-gray-900 rounded-lg shadow-2xl p-4 w-80 animate-fadeInUp"
        style={tooltipStyle}
      >
        <h4 className="font-bold text-lg mb-2 text-white/80">{step.title}</h4>
        <p className="text-sm mb-4 text-white/80">{step.content}</p>

        <div className="flex justify-between items-center">
          <button onClick={onClose} className="text-xs hover:underline text-white/80">
            튜토리얼 종료
          </button>
          <div className="flex gap-2">
            {!isFirstStep && (
              <button onClick={onPrev} className="btn-secondary text-sm py-1 px-3 text-white/80">
                이전
              </button>
            )}
            {isLastStep ? (
              <button onClick={onClose} className="btn-primary text-sm py-1 px-3 text-white/80">
                완료!
              </button>
            ) : (
              <button onClick={onNext} className="btn-primary text-sm py-1 px-3 text-white/80">
                다음
              </button>
            )}
          </div>
        </div>
        <div className="text-center text-xs mt-2 text-gray-500">
          {currentStepIndex + 1} / {steps.length}
        </div>
      </div>
    </div>
  );
};

export default Tutorial;
