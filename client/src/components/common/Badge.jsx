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
    primary: 'bg-[#E8F3ED] text-[#123B32] border border-[#258B67]/25 dark:bg-[#258B67]/15 dark:text-[#35A57D] dark:border-[#258B67]/30',
    success: 'bg-[#E8F3ED] text-[#258B67] border border-[#258B67]/30 dark:bg-[#258B67]/15 dark:text-[#35A57D] dark:border-[#258B67]/30',
    warning: 'bg-growAmber-500/10 text-growAmber-600 dark:text-growAmber-400 border border-growAmber-500/20',
    info: 'bg-[#E8F3ED] text-[#123B32] border border-[#258B67]/25 dark:bg-[#258B67]/15 dark:text-[#35A57D] dark:border-[#258B67]/30',
    neutral: 'bg-[#F7F9F7] dark:bg-slate-800 text-[#202B27] dark:text-slate-300 border border-[#DCE6E0] dark:border-slate-700',
    danger: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20',
    brand: 'bg-[#E8F3ED] text-[#123B32] dark:bg-[#258B67]/20 dark:text-white border border-[#258B67]/30'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}>
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </span>
  );
};
