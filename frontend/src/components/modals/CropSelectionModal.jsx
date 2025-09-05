import React, { useState } from 'react';
import { LockIcon } from '../Icons';
import { CROPS } from '../../constants';


const CropSelectionModal = ({ onClose, profile, onSave, isInitialSelection = false }) => {
    const [selectedCropId, setSelectedCropId] = useState(null);
    const [isApproving, setIsApproving] = useState(false);
  
    const handleApply = () => {
      if (!selectedCropId || isApproving) return;
      setIsApproving(true);
      onSave(selectedCropId);
    };
  
    const handleOverlayClick = () => {
      if (!isInitialSelection && !isApproving) {
        onClose();
      }
    };
  
    return (
      <div
        className="fixed inset-0 bg-black/70 z-[101] flex items-center justify-center p-4"
        onClick={handleOverlayClick}
      >
        <div
          className="bg-light-panel dark:bg-dark-panel rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-fadeInUp"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="flex items-center justify-between p-4 border-b border-light-border dark:border-dark-border">
            <h3 className="text-xl font-bold">🌱 첫 작물 선택하기</h3>
            {!isInitialSelection && (
              <button
                onClick={onClose}
                disabled={isApproving}
                className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition text-2xl"
              >
                &times;
              </button>
            )}
          </header>
  
          <div className="p-6 overflow-y-auto">
            <p className="text-center mb-6 text-gray-600 dark:text-gray-300">
              팜코딩에 오신 것을 환영합니다! 당신의 코딩 여정과 함께할 첫 작물을 선택해주세요.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {CROPS.map((crop) => {
                const isUnlocked = profile.level >= crop.unlockLevel;
                const isSelected = selectedCropId === crop.id;
  
                return (
                  <div
                    key={crop.id}
                    onClick={() => isUnlocked && !isApproving && setSelectedCropId(crop.id)}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 relative overflow-hidden ${
                      !isUnlocked
                        ? 'bg-gray-100 dark:bg-gray-800/50 opacity-60 cursor-not-allowed'
                        : isSelected
                        ? 'border-primary bg-primary/10 ring-2 ring-primary'
                        : 'border-light-border dark:border-dark-border hover:border-primary/50 cursor-pointer'
                    }`}
                  >
                    {!isUnlocked && (
                      <div className="absolute top-2 right-2 bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
                        <LockIcon /> 잠김
                      </div>
                    )}
                    <div className="text-5xl mb-3">{crop.emoji}</div>
                    <h4 className="text-xl font-bold mb-1">{crop.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 h-16 mb-2">{crop.description}</p>
                    <div className="text-xs space-y-1 font-medium text-gray-500 dark:text-gray-400">
                      <p>
                        <strong>필요 레벨:</strong>{' '}
                        <span
                          className={
                            isUnlocked ? 'text-green-500 font-bold' : 'text-red-500 font-bold'
                          }
                        >
                          {crop.unlockLevel}
                        </span>
                      </p>
                      <p>
                        <strong>예상 수확:</strong>{' '}
                        <span className="font-bold">{crop.harvestTime}</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
  
          <footer className="p-4 border-t border-light-border dark:border-dark-border mt-auto text-center">
            <p className="text-sm text-gray-500 mb-3">
              작물 선택은 관리자 승인 후 완료되며, 이후 변경할 수 없습니다.
            </p>
            <button
              onClick={handleApply}
              className="btn-primary w-full max-w-sm mx-auto"
              disabled={!selectedCropId || isApproving}
            >
              {isApproving ? '신청서 제출 중...' : '이 작물로 재배 신청하기'}
            </button>
          </footer>
        </div>
      </div>
    );
  };

export default CropSelectionModal;