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
      className={`bg-growNavy-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 transition-all duration-300 ${
        hoverEffect ? 'hover:border-growBlue-500/40 hover:shadow-xl hover:shadow-growBlue-500/5 hover:-translate-y-1' : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

