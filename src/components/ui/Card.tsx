import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  active?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  interactive = false,
  active = false,
  padding = 'md',
  className = '',
  ...props
}) => {
  const paddings = {
    none: '',
    sm: 'p-3 sm:p-4',
    md: 'p-4 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  const baseClass = interactive ? 'glass-panel-interactive cursor-pointer' : 'glass-panel';
  const activeClass = active ? 'ring-2 ring-indigo-500 border-indigo-500/50 bg-slate-800/90' : '';

  return (
    <div
      className={`rounded-2xl shadow-xl backdrop-blur-md ${baseClass} ${activeClass} ${paddings[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
