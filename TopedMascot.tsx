import React from 'react';

interface TopedMascotProps {
  className?: string;
  size?: number | string;
  showText?: boolean;
}

export const TopedMascot: React.FC<TopedMascotProps> = ({
  className = '',
  size = 88,
  showText = false,
}) => {
  const numericSize = typeof size === 'number' ? size : parseInt(size as string, 10) || 88;

  if (showText) {
    return (
      <div
        id="tokopedia-logo-full"
        className={`inline-flex flex-col items-center justify-center select-none ${className}`}
        style={{ width: size }}
      >
        {/* Toped Owl Mascot */}
        <div style={{ width: numericSize * 0.78, height: numericSize * 0.62 }}>
          <svg
            viewBox="0 0 500 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full drop-shadow-sm"
          >
            {/* Bag Handle */}
            <path
              d="M 192 110 C 192 48, 308 48, 308 110"
              stroke="#343a40"
              strokeWidth="20"
              strokeLinecap="round"
              fill="none"
            />

            {/* Left Bag Half (Darker Green) */}
            <path
              d="M 250 152 L 136 112 L 136 318 C 136 332, 148 338, 172 338 L 250 338 Z"
              fill="#42a845"
            />

            {/* Right Bag Half (Lighter Green) */}
            <path
              d="M 250 152 L 364 112 L 364 318 C 364 332, 352 338, 328 338 L 250 338 Z"
              fill="#56bf5c"
            />

            {/* Left Belly Patch */}
            <path
              d="M 148 338 C 148 276, 250 252, 250 338 Z"
              fill="#50ba56"
            />

            {/* Right Belly Patch */}
            <path
              d="M 250 252 C 250 252, 352 276, 352 338 L 250 338 Z"
              fill="#68cf6e"
            />

            {/* Bag Outer Dark Border */}
            <path
              d="M 250 152 L 136 112 L 136 318 C 136 332, 148 338, 172 338 L 328 338 C 352 338, 364 332, 364 318 L 364 112 Z"
              fill="none"
              stroke="#343a40"
              strokeWidth="16"
              strokeLinejoin="round"
            />

            {/* Center Vertical Fold Line */}
            <line
              x1="250"
              y1="152"
              x2="250"
              y2="338"
              stroke="#368e39"
              strokeWidth="2"
              opacity="0.4"
            />

            {/* Left Eye White Sclera */}
            <circle
              cx="200"
              cy="204"
              r="54"
              fill="#ffffff"
              stroke="#343a40"
              strokeWidth="15"
            />

            {/* Left Eye Pupil */}
            <circle
              cx="200"
              cy="204"
              r="37"
              fill="#343a40"
            />

            {/* Left Eye Highlights */}
            <circle cx="186" cy="184" r="14" fill="#ffffff" />
            <circle cx="208" cy="223" r="7.5" fill="#ffffff" />

            {/* Right Eye White Sclera */}
            <circle
              cx="300"
              cy="204"
              r="54"
              fill="#ffffff"
              stroke="#343a40"
              strokeWidth="15"
            />

            {/* Right Eye Pupil */}
            <circle
              cx="300"
              cy="204"
              r="37"
              fill="#343a40"
            />

            {/* Right Eye Highlights */}
            <circle cx="286" cy="184" r="14" fill="#ffffff" />
            <circle cx="308" cy="223" r="7.5" fill="#ffffff" />

            {/* Beak */}
            <path
              d="M 250 234 L 225 256 L 250 282 Z"
              fill="#f5af28"
            />
            <path
              d="M 250 234 L 275 256 L 250 282 Z"
              fill="#fecb43"
            />
            <path
              d="M 250 234 L 225 256 L 250 282 L 275 256 Z"
              fill="none"
              stroke="#343a40"
              strokeWidth="9"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Crisp, Flawless Tokopedia Wordmark (100% Exact Spelling & Font Style) */}
        <span
          className="text-[#42b549] font-extrabold tracking-[-0.03em] leading-none mt-1 select-none"
          style={{
            fontSize: `${Math.max(16, Math.round(numericSize * 0.22))}px`,
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
          }}
        >
          tokopedia
        </span>
      </div>
    );
  }

  // Mascot only
  return (
    <div
      id="toped-mascot-container"
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: typeof size === 'number' ? size : size,
        height: typeof size === 'number' ? Math.round(Number(size) * 1.15) : 'auto',
      }}
    >
      <svg
        viewBox="120 40 260 310"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm"
      >
        <defs>
          <linearGradient id="topedBagGradLeft" x1="136" y1="112" x2="250" y2="338" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#43b049" />
            <stop offset="100%" stopColor="#2e8b34" />
          </linearGradient>
          <linearGradient id="topedBagGradRight" x1="364" y1="112" x2="250" y2="338" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5cd463" />
            <stop offset="100%" stopColor="#3aa841" />
          </linearGradient>
          <linearGradient id="topedBellyGrad" x1="250" y1="240" x2="250" y2="338" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6ee875" />
            <stop offset="100%" stopColor="#46be4c" />
          </linearGradient>
          <linearGradient id="topedBeakGrad" x1="250" y1="234" x2="250" y2="282" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffb703" />
            <stop offset="100%" stopColor="#fb8500" />
          </linearGradient>
        </defs>

        {/* Bag Handle */}
        <path
          d="M 192 110 C 192 48, 308 48, 308 110"
          stroke="#212529"
          strokeWidth="20"
          strokeLinecap="round"
          fill="none"
        />

        {/* Left Bag Half */}
        <path
          d="M 250 152 L 136 112 L 136 318 C 136 332, 148 338, 172 338 L 250 338 Z"
          fill="url(#topedBagGradLeft)"
        />

        {/* Right Bag Half */}
        <path
          d="M 250 152 L 364 112 L 364 318 C 364 332, 352 338, 328 338 L 250 338 Z"
          fill="url(#topedBagGradRight)"
        />

        {/* Belly Patch */}
        <path
          d="M 152 338 C 152 268, 348 268, 348 338 Z"
          fill="url(#topedBellyGrad)"
        />

        {/* Bag Outer Dark Border with Rounded Corners */}
        <path
          d="M 250 152 L 136 112 L 136 318 C 136 332, 148 338, 172 338 L 328 338 C 352 338, 364 332, 364 318 L 364 112 Z"
          fill="none"
          stroke="#212529"
          strokeWidth="15"
          strokeLinejoin="round"
        />

        {/* Left Eye White Sclera */}
        <circle
          cx="200"
          cy="204"
          r="54"
          fill="#ffffff"
          stroke="#212529"
          strokeWidth="14"
        />

        {/* Left Eye Pupil */}
        <circle
          cx="200"
          cy="204"
          r="37"
          fill="#212529"
        />

        {/* Left Eye Highlights */}
        <circle cx="186" cy="184" r="14" fill="#ffffff" />
        <circle cx="208" cy="223" r="7.5" fill="#ffffff" />

        {/* Right Eye White Sclera */}
        <circle
          cx="300"
          cy="204"
          r="54"
          fill="#ffffff"
          stroke="#212529"
          strokeWidth="14"
        />

        {/* Right Eye Pupil */}
        <circle
          cx="300"
          cy="204"
          r="37"
          fill="#212529"
        />

        {/* Right Eye Highlights */}
        <circle cx="286" cy="184" r="14" fill="#ffffff" />
        <circle cx="308" cy="223" r="7.5" fill="#ffffff" />

        {/* Orange Beak */}
        <path
          d="M 250 234 L 225 256 L 250 282 L 275 256 Z"
          fill="url(#topedBeakGrad)"
        />
        <path
          d="M 250 234 L 225 256 L 250 282 L 275 256 Z"
          fill="none"
          stroke="#212529"
          strokeWidth="8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
