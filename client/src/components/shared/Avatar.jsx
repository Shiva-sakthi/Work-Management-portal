import React from 'react';

const COLOR_MAP = {
  indigo: 'from-blue-600 to-indigo-800 text-white ring-blue-300/60',
  emerald: 'from-teal-600 to-emerald-800 text-white ring-teal-300/60',
  amber: 'from-amber-500 to-orange-700 text-white ring-amber-300/60',
  rose: 'from-rose-600 to-pink-800 text-white ring-rose-300/60',
  sky: 'from-cyan-600 to-blue-800 text-white ring-cyan-300/60',
  violet: 'from-violet-600 to-purple-800 text-white ring-violet-300/60',
};

export default function Avatar({ name = 'User', color = 'indigo', size = 'md', className = '' }) {
  const initials =
    String(name)
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'U';

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'lg'
      ? 'h-12 w-12 text-base'
      : size === 'xl'
      ? 'h-16 w-16 text-xl'
      : 'h-10 w-10 text-sm';

  const gradient = COLOR_MAP[color] || COLOR_MAP.indigo;

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br font-display font-bold shadow-md ring-2 ${gradient} ${sizeClass} ${className}`}
    >
      {initials}
    </div>
  );
}
