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
      className={`bg-white dark:bg-growNavy-900/80 border border-slate-200 dark:border-slate-800 backdrop-blur-md rounded-2xl p-6 transition-all duration-300 ${
        hoverEffect ? 'hover:border-growBlue-500/40 hover:shadow-xl hover:shadow-growBlue-500/5 hover:-translate-y-1' : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
