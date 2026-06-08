import React from 'react';

export default function Button({ children, variant = 'primary', icon, className = '', isLoading = false, ...props }) {
  const baseClasses = 'flex flex-shrink-0 items-center justify-center gap-2 font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap active:scale-95';
  
  const variants = {
    primary: 'px-5 py-2.5 signature-gradient text-white shadow-lg shadow-primary/20 hover:opacity-90 rounded-xl',
    secondary: 'px-5 py-2.5 bg-surface-container-highest text-primary hover:bg-surface-bright rounded-xl',
    danger: 'px-5 py-2.5 bg-error/20 text-error hover:bg-error/30 rounded-xl border border-error/30',
    outline: 'px-5 py-2.5 bg-transparent border-2 border-primary/50 text-primary hover:bg-primary/10 rounded-xl',
    icon: 'p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-higher transition-colors'
  };

  return (
    <button className={`${baseClasses} ${variants[variant]} ${className}`} disabled={isLoading || props.disabled} {...props}>
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        icon && <span className="text-lg flex items-center">{icon}</span>
      )}
      {children}
    </button>
  );
}
