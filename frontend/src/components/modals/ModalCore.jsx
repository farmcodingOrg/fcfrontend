import React from 'react';

const ModalCore = ({ title, onClose, children, maxWidth = 'max-w-2xl' }) => (
  <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
    <div
      className={`bg-light-panel dark:bg-dark-panel rounded-xl shadow-2xl w-full ${maxWidth} max-h-[90vh] flex flex-col animate-fadeInUp`}
      onClick={(e) => e.stopPropagation()}
    >
      <header className="flex items-center justify-between p-4 border-b border-light-border dark:border-dark-border">
        <h3 className="text-xl font-bold">{title}</h3>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition text-2xl"
        >
          &times;
        </button>
      </header>
      <div className="p-6 overflow-y-auto">{children}</div>
    </div>
  </div>
);

export default ModalCore;