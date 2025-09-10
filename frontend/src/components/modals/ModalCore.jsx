import React from 'react';

const ModalCore = ({ title, onClose, children, maxWidth = 'max-w-2xl' }) => (
  <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
    <div
      className={`bg-gray-900 rounded-xl shadow-2xl w-full ${maxWidth} max-h-[90vh] flex flex-col animate-fadeInUp`}
      onClick={(e) => e.stopPropagation()}
    >
      <header className="flex items-center justify-between p-4 border-b border-light-border dark:border-dark-border">
        <h3 className="text-xl font-bold text-white/80">{title}</h3>
        <button
          onClick={onClose}
          className="p-1 rounded-full text-white transition text-2xl "
        >
          &times;
        </button>
      </header>
      <div className="p-6 overflow-y-auto text-white/80">{children}</div>
    </div>
  </div>
);

export default ModalCore;