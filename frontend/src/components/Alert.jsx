import React from 'react';

export const Alert = ({ 
  type = 'info', // 'info', 'success', 'warning', 'error'
  message, 
  onClose,
  className = '' 
}) => {
  if (!message) return null;

  const baseClasses = 'flex items-start p-4 rounded-xl border text-sm font-medium transition-all duration-300 animate-slide-up shadow-sm';
  
  const types = {
    info: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-800/60',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-800/60',
    warning: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-800/60',
    error: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/20 dark:text-rose-300 dark:border-rose-800/60'
  };

  const icons = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️',
    error: '❌'
  };

  return (
    <div className={`${baseClasses} ${types[type] || types.info} ${className}`}>
      <span className="mr-3 text-base flex-shrink-0">{icons[type]}</span>
      <div className="flex-grow">{message}</div>
      {onClose && (
        <button 
          onClick={onClose}
          className="ml-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none"
        >
          ✕
        </button>
      )}
    </div>
  );
};
export default Alert;
