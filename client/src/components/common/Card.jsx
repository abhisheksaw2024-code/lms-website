import React from 'react';

export const Card = ({
  children,
  className = '',
  hoverEffect = true,
  onClick,
  ...props
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-growNavy-900/90 border border-[#DCE6E0] dark:border-slate-800 rounded-2xl p-6 shadow-card transition-all duration-200 ${
        hoverEffect ? 'hover:border-[#258B67]/45 hover:shadow-card-hover hover:-translate-y-0.5' : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
