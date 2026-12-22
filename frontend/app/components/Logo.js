import React from 'react';
import { Sparkles } from 'lucide-react';

export default function Logo({ size = 'md', showText = true }) {
  const box = size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-8 w-8 rounded-lg';
  const icon = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  const text = size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <div className="flex items-center gap-2.5">
      <div className={`${box} flex items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 shadow-sm`}>
        <Sparkles className={`${icon} text-white`} />
      </div>
      {showText && (
        <span className={`${text} font-semibold tracking-tight text-slate-900`}>AudienceAI</span>
      )}
    </div>
  );
}
