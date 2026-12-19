import { useState } from 'react';

export function GameLogo({ compact = false }: { compact?: boolean }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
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
          </defs>
          <text
            x="190"
            y="62"
            textAnchor="middle"
            fontFamily="Oxanium, sans-serif"
            fontWeight="800"
            fontSize="44"
            letterSpacing="5"
            fill="url(#ns-text-grad)"
          >
            NOVA
          </text>
          <text
            x="190"
            y="88"
            textAnchor="middle"
            fontFamily="Oxanium, sans-serif"
            fontWeight="700"
            fontSize="19"
            letterSpacing="12"
            fill="#e2e8f0"
          >
            STRIKE
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <img
        src="/src/assets/images/nova_strike_logo_1797698888727.jpg"
        alt="Nova Strike"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        draggable={false}
        className={`h-auto object-contain mix-blend-screen drop-shadow-[0_0_24px_rgba(34,211,238,0.35)] ${
          compact ? 'w-52 sm:w-60' : 'w-[270px] sm:w-[350px] max-h-[175px]'
        }`}
      />
    </div>
  );
}
