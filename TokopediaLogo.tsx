import React from 'react';

interface TokopediaLogoProps {
  className?: string;
  size?: number | string;
  variant?: 'full' | 'mascot' | 'wordmark';
}

export const TokopediaLogo: React.FC<TokopediaLogoProps> = ({
  className = '',
  size = 180,
  variant = 'full',
}) => {
  const numericSize = typeof size === 'number' ? size : parseInt(size as string, 10) || 180;

  if (variant === 'wordmark') {
    return (
      <span
        className={`text-[#42b549] font-extrabold tracking-[-0.03em] leading-none select-none ${className}`}
        style={{
          fontSize: `${Math.max(16, Math.round(numericSize * 0.25))}px`,
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
        }}
      >
        tokopedia
      </span>
    );
  }

  const renderMascot = () => (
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
  );

  if (variant === 'mascot') {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${className}`}
        style={{ width: size, height: size }}
      >
        {renderMascot()}
      </div>
    );
  }

  // Full variant (Mascot on top + clean "tokopedia" wordmark)
  return (
    <div
      className={`inline-flex flex-col items-center justify-center select-none ${className}`}
      style={{ width: size }}
    >
      <div style={{ width: numericSize * 0.78, height: numericSize * 0.62 }}>
        {renderMascot()}
      </div>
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
};
