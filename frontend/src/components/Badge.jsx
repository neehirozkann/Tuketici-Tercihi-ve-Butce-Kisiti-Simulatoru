import React from 'react';

export const Badge = ({ 
  label, 
  variant = 'default', // 'default', 'success', 'warning', 'info', 'primary', 'achievement'
  className = '' 
}) => {
  const baseClasses = 'inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-300';
  
  const variants = {
    default: 'bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/50',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800/50',
    info: 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800/50',
    primary: 'bg-primary-50 text-primary-700 border border-primary-200 dark:bg-primary-950/30 dark:text-primary-400 dark:border-primary-800/50',
    // Special variant for achievements
    achievement: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-orange-500/20 border-none animate-pulse-slow'
  };

  return (
    <span className={`${baseClasses} ${variants[variant] || variants.default} ${className}`}>
      {variant === 'achievement' && <span className="mr-1.5">🏆</span>}
      {label}
    </span>
  );
};
export default Badge;
