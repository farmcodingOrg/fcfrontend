import React from 'react';

const AlertBanner = ({ message, show, type }) => {
  const bgColor = { danger: 'bg-red-500', info: 'bg-blue-500', success: 'bg-green-500' }[type];
  const icon = { danger: '🚨', info: 'ℹ️', success: '✅' }[type];

  return (  
    <div
      className={`fixed top-5 left-1/2 -translate-x-1/2 ${bgColor} text-white py-3 px-6 rounded-lg shadow-xl transition-all duration-500 z-50 flex items-center gap-3 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-20'
      }`}
    >
      <span>{icon}</span>
      <span>{message}</span>
    </div>
  );
};

export default AlertBanner;
