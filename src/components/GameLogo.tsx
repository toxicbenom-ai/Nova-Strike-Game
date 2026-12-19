export function GameLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col items-center select-none">
      <svg
        viewBox="0 0 380 104"
        className={compact ? 'w-56 h-auto' : 'w-[280px] sm:w-[340px] h-auto'}
        role="img"
        aria-label="Nova Strike"
      >
        <defs>
          <linearGradient id="ns-text-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="48%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <linearGradient id="ns-ship-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <filter id="ns-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Orbital speed arc */}
        <path
          d="M 28 70 Q 190 12 352 70"
          fill="none"
          stroke="url(#ns-text-grad)"
          strokeWidth="1.5"
          strokeOpacity="0.45"
          strokeDasharray="6 6"
        />

        {/* Center starship crest */}
        <g transform="translate(190, 22)" filter="url(#ns-glow)">
          <path
            d="M 0 -15 L 8 -2 L 22 9 L 17 13 L 6 8 L 0 12 L -6 8 L -17 13 L -22 9 L -8 -2 Z"
            fill="url(#ns-ship-grad)"
            stroke="#e0f2fe"
            strokeWidth="1"
          />
          <circle cx="0" cy="-2" r="2.6" fill="#020611" />
          <line x1="-38" y1="2" x2="-24" y2="2" stroke="#22d3ee" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          <line x1="24" y1="2" x2="38" y2="2" stroke="#a855f7" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </g>

        {/* Main display wordmark */}
        <text
          x="190"
          y="74"
          textAnchor="middle"
          fontFamily="Oxanium, sans-serif"
          fontWeight="800"
          fontSize="44"
          letterSpacing="5"
          fill="url(#ns-text-grad)"
          filter="url(#ns-glow)"
        >
          NOVA
        </text>
        <text
          x="190"
          y="96"
          textAnchor="middle"
          fontFamily="Oxanium, sans-serif"
          fontWeight="700"
          fontSize="18"
          letterSpacing="12"
          fill="#e2e8f0"
        >
          STRIKE
        </text>
      </svg>
    </div>
  );
}
