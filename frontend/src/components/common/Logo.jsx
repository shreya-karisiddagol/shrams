export default function Logo({ size = 36, withWordmark = false, subtitle, compact = false }) {
  const id = `celestial-${size}`
  return (
    <div className="flex items-center gap-3">
      <div
        className="relative grid flex-shrink-0 place-items-center overflow-hidden rounded-[14px] border border-primary-500/30 bg-ink-900/80 shadow-glow"
        style={{ width: size, height: size }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_15%,rgba(255,228,176,0.20),transparent_58%),radial-gradient(circle_at_80%_90%,rgba(105,221,246,0.12),transparent_55%)]" />
        <div className="absolute inset-[3px] rounded-[11px] border border-white/[0.06]" />
        <svg
          viewBox="0 0 40 40"
          fill="none"
          className="relative"
          style={{ width: size * 0.66, height: size * 0.66 }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${id}-g`} x1="8" y1="4" x2="32" y2="36" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFE4B0" />
              <stop offset="0.48" stopColor="#F6CE86" />
              <stop offset="1" stopColor="#C7983F" />
            </linearGradient>
            <linearGradient id={`${id}-c`} x1="0" y1="20" x2="40" y2="20" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8FEAFF" stopOpacity="0" />
              <stop offset="0.5" stopColor="#8FEAFF" />
              <stop offset="1" stopColor="#8FEAFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="14.2" stroke={`url(#${id}-c)`} strokeOpacity="0.32" strokeWidth="0.8" />
          <path d="M20 4.5c2.9 5.4 5.2 8.1 5.2 12.2a5.2 5.2 0 1 1-10.4 0c0-4.1 2.3-6.8 5.2-12.2Z" fill={`url(#${id}-g)`} fillOpacity="0.95" />
          <path d="M20 13.2c1.1 2.2 2 3.5 2 5.2a2 2 0 1 1-4 0c0-1.7.9-3 2-5.2Z" fill="#0a0d1c" fillOpacity="0.55" />
          <path d="M8 27.5h24" stroke={`url(#${id}-g)`} strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.8" />
          <path d="M12 31.2h16" stroke={`url(#${id}-g)`} strokeWidth="0.8" strokeLinecap="round" strokeOpacity="0.4" />
          <circle cx="31.4" cy="9.6" r="1.1" fill="#8FEAFF" />
        </svg>
      </div>
      {withWordmark && !compact && (
        <div className="min-w-0 leading-tight">
          <p className="font-display text-[15px] font-semibold uppercase tracking-[0.24em] text-mist-50">
            SHRAMS
          </p>
          {subtitle && (
            <p className="mt-1 truncate text-[9px] font-medium uppercase tracking-[0.22em] text-primary-500/80">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
