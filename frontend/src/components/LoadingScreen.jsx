// src/components/LoadingScreen.jsx
const LoadingScreen = () => (
  <div className="w-full h-screen flex flex-col items-center justify-center bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
    <div className="text-center animate-fadeInUp">
      <h1 className="text-4xl font-bold text-shadow text-primary mb-4">🌱 팜코딩</h1>
      <p className="text-lg">로딩 중입니다. 잠시만 기다려주세요...</p>
      <div className="mt-8 border-4 border-gray-200 border-t-primary rounded-full w-12 h-12 animate-spin mx-auto"></div>
    </div>
  </div>
);

export default LoadingScreen;
