import React from 'react';

export const Card = ({ 
  children, 
  title, 
  subtitle, 
  className = '', 
  footer, 
  hoverable = false 
}) => {
  return (
    <div className={`glass-card rounded-2xl p-6 ${
      hoverable ? 'glass-card-hover' : ''
    } ${className}`}>
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{title}</h3>}
          {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
      )}
      <div className="text-slate-600 dark:text-slate-300">{children}</div>
      {footer && (
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          {footer}
        </div>
      )}
    </div>
  );
};
export default Card;
