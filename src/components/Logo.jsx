import { useId } from 'react';

/** Geometric Q mark: octagonal ring, core node and a diagonal tail — blue → cyan. */
export function QMark({ size = 36, className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`qg${id}`} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2583FF" />
          <stop offset="1" stopColor="#38D5F2" />
        </linearGradient>
      </defs>
      <path d="M24 5.5 37.1 10.9 42.5 24 37.1 37.1 24 42.5 10.9 37.1 5.5 24 10.9 10.9Z" fill="none" stroke={`url(#qg${id})`} strokeWidth="5" strokeLinejoin="round" />
      <path d="M28.5 28.5 42 42" stroke={`url(#qg${id})`} strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="24" cy="24" r="4.2" fill="#38D5F2" />
    </svg>
  );
}

export default function Logo({ dark = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <QMark size={34} />
      <span className="leading-none">
        <span className={`block font-display text-[19px] font-bold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>Qelvion</span>
        <span className={`block text-[9.5px] font-semibold uppercase tracking-[0.32em] ${dark ? 'text-cyan/80' : 'text-electric'}`}>Technologies</span>
      </span>
    </span>
  );
}
