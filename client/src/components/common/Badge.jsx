import React from 'react';

export const Badge = ({
  children,
  variant = 'primary',
  size = 'sm',
  className = '',
  icon: Icon
}) => {
  const sizeStyles = {
    xs: 'text-[10px] px-2 py-0.5 font-medium',
    sm: 'text-xs px-2.5 py-1 font-semibold',
    md: 'text-sm px-3 py-1.5 font-semibold',
  };

  const variantStyles = {
    primary: 'bg-growBlue-500/10 text-growBlue-600 dark:text-growBlue-400 border border-growBlue-500/20',
    success: 'bg-growGreen-500/10 text-growGreen-700 dark:text-growGreen-400 border border-growGreen-500/20',
    warning: 'bg-growAmber-500/10 text-growAmber-600 dark:text-growAmber-400 border border-growAmber-500/20',
    info: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20',
    neutral: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700',
    danger: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20',
    brand: 'bg-gradient-to-r from-growBlue-500/15 to-growGreen-500/15 text-slate-900 dark:text-white border border-growBlue-400/30'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}>
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </span>
  );
};
