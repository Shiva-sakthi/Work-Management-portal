import React from 'react';

export default function RadialRing({
  value = 75,
  max = 100,
  size = 84,
  strokeWidth = 7,
  color = '#0f766e',
  trackColor = '#e2e8f0',
  label,
  sublabel,
}) {
  const pct = Math.max(0, Math.min(100, (Number(value) / Number(max || 100)) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-base font-extrabold leading-none text-slate-950 tabular-nums">
          {label ?? `${Math.round(pct)}%`}
        </span>
        {sublabel && (
          <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
