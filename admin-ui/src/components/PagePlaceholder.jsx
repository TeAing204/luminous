import React from 'react';

export default function PagePlaceholder({ title, description = 'This page is currently under construction. Please check back later.' }) {
  return (
    <div className="flex flex-col h-full min-h-[60vh] md:min-h-[80vh] items-center justify-center text-center px-4">
      <div className="w-24 h-24 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 text-primary">
        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      </div>
      <h2 className="text-3xl md:text-4xl font-black text-on-surface tracking-tight mb-4">{title}</h2>
      <p className="text-on-surface-variant max-w-md">{description}</p>
    </div>
  );
}
