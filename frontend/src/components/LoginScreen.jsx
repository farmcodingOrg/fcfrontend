import React from 'react';
import { GoogleIcon } from './Icons';

const LoginScreen = ({ onLogin, onGuestMode, isFirebaseConfigured }) => {
  return (
    <div className="w-full h-screen flex items-center justify-center dark:bg-gray-900 p-4">
      <div className="w-full max-w-md text-center card animate-fadeInUp bg-white/10 p-12 rounded-2xl">
        <h1 className="text-4xl font-bold text-shadow text-primary dark:text-white mb-4">🌱 팜코딩 🌱</h1>
        <p className="mt-2 mb-8 text-light-text dark:text-white opacity-80">
          AI와 블록코딩으로 집에서 직접 식물을 키워보세요!
        </p>

        {isFirebaseConfigured ? (
          <p className="mb-6">
            시작하려면 구글 계정으로 로그인하세요. 재배 코스를 구매하면 씨앗 키트가 배송되고,
            앱을 통해 재배 과정을 안내받을 수 있습니다.
          </p>
        ) : (
          <div
            className="bg-yellow-100 dark:bg-yellow-900/20 border-l-4 border-yellow-500 text-yellow-700 dark:text-yellow-200 p-4 mb-6 text-left rounded"
            role="alert"
          >
            <p className="font-bold">⚠️ 설정 안내</p>
            <p className="text-sm mt-1">
              로그인 및 클라우드 저장 기능을 사용하려면 Firebase 설정이 필요합니다. 게스트 모드로
              계속할 수 있으며, 이 경우 작업 내용은 브라우저에 임시 저장됩니다.
            </p>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={onLogin}
            disabled={!isFirebaseConfigured}
            className="w-full flex items-center justify-center gap-3
             bg-green-600 hover:bg-green-700 
             text-white font-semibold py-2 px-4 rounded-lg 
             transition duration-200"
          >
            <GoogleIcon className="w-6 h-6" />
            <p className="dark:text-white">
              Google 계정으로 로그인
            </p>
          </button>

          <button onClick={onGuestMode} className="btn-secondary w-full">
              <p className="dark:text-white">
                  게스트모드
                </p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
