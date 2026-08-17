import React from 'react';

export const PartnerSection: React.FC = () => {
  return (
    <section id="partner-kami-section" className="pt-4 pb-4">
      {/* Title */}
      <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight mb-3 px-1">
        Partner Kami
      </h3>

      {/* 3x2 Grid matching the reference image layout precisely */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {/* 1. BUMN Untuk Indonesia */}
        <div
          id="partner-card-bumn"
          className="bg-[#edf2f7] rounded-xl p-2 sm:p-3 h-20 sm:h-24 flex items-center justify-center border border-slate-200/60 shadow-xs"
        >
          <svg viewBox="0 0 140 70" className="w-full h-full object-contain" preserveAspectRatio="xMidYMid meet">
            {/* BUMN Letters */}
            <g transform="translate(10, 8)">
              {/* B */}
              <path
                d="M4 8 h15 c5 0 9 2.5 9 6.5 c0 2.8 -1.8 5 -4.5 5.8 c3.8 0.8 6 3.2 6 7 c0 4.8 -4.2 7.7 -10.5 7.7 H4 Z M10.5 14.5 v5 h8 c2.2 0 3.8 -1 3.8 -2.5 s-1.6 -2.5 -3.8 -2.5 Z M10.5 24 v5.5 h9 c2.5 0 4.2 -1.1 4.2 -2.8 s-1.7 -2.7 -4.2 -2.7 Z"
                fill="#002d5e"
              />
              {/* U - stylized rounded curve */}
              <path
                d="M33 8 h6.5 v14.5 c0 4 2.5 6 5.5 6 s5.5 -2 5.5 -6 V8 H57 v14.5 c0 8 -5.5 12.5 -12 12.5 s-12 -4.5 -12 -12.5 Z"
                fill="#009eb3"
              />
              {/* M */}
              <path
                d="M61 8 h6.5 l5 12 l5 -12 H84 v27 h-6 V17.5 L73.5 28.5 h-2 L67 17.5 V35 h-6 Z"
                fill="#002d5e"
              />
              {/* N */}
              <path
                d="M88 8 h6 l9.5 17 V8 h6 v27 h-6 l-9.5 -17 V35 h-6 Z"
                fill="#009eb3"
              />
            </g>
            {/* Tagline UNTUK INDONESIA */}
            <text
              x="70"
              y="58"
              textAnchor="middle"
              fill="#002d5e"
              fontSize="8.5"
              fontWeight="900"
              letterSpacing="1"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              UNTUK INDONESIA
            </text>
          </svg>
        </div>

        {/* 2. Kementerian Investasi / BKPM */}
        <div
          id="partner-card-bkpm"
          className="bg-[#edf2f7] rounded-xl p-2 sm:p-3 h-20 sm:h-24 flex items-center justify-center border border-slate-200/60 shadow-xs"
        >
          <svg viewBox="0 0 140 70" className="w-full h-full object-contain" preserveAspectRatio="xMidYMid meet">
            {/* Ministry Palm Emblem */}
            <g transform="translate(70, 20) scale(0.65)">
              <path d="M-6 -4 C-18 -4, -26 -12, -32 -22 C-22 -16, -14 -10, -5 -9 Z" fill="#1e3a8a" />
              <path d="M-5 3 C-20 3, -28 -5, -33 -14 C-23 -8, -14 -2, -3 -2 Z" fill="#059669" />
              <path d="M-3 10 C-17 10, -25 4, -30 -4 C-20 2, -12 6, -2 6 Z" fill="#1e3a8a" />
              <path d="M6 -4 C18 -4, 26 -12, 32 -22 C22 -16, 14 -10, 5 -9 Z" fill="#1e3a8a" />
              <path d="M5 3 C20 3, 28 -5, 33 -14 C23 -8, 14 -2, 3 -2 Z" fill="#059669" />
              <path d="M3 10 C17 10, 25 4, 30 -4 C20 2, 12 6, 2 6 Z" fill="#1e3a8a" />
              <path d="M-6 13 h12 v14 h-12 Z" fill="#1e3a8a" />
            </g>
            {/* Text */}
            <text
              x="70"
              y="48"
              textAnchor="middle"
              fill="#1e3a8a"
              fontSize="7"
              fontWeight="900"
              letterSpacing="0.3"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              KEMENTERIAN INVESTASI/
            </text>
            <text
              x="70"
              y="60"
              textAnchor="middle"
              fill="#059669"
              fontSize="8.5"
              fontWeight="900"
              letterSpacing="0.8"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              BKPM
            </text>
          </svg>
        </div>

        {/* 3. Kemenkop UKM */}
        <div
          id="partner-card-kemenkop"
          className="bg-[#edf2f7] rounded-xl p-2 sm:p-3 h-20 sm:h-24 flex items-center justify-center border border-slate-200/60 shadow-xs"
        >
          <svg viewBox="0 0 140 70" className="w-full h-full object-contain" preserveAspectRatio="xMidYMid meet">
            {/* Woven Cross Icon on the Right */}
            <g transform="translate(112, 22) scale(0.62)">
              <rect x="-10" y="-18" width="6" height="36" rx="3" fill="#004d61" />
              <rect x="6" y="-18" width="6" height="36" rx="3" fill="#004d61" />
              <rect x="-18" y="-10" width="38" height="6" rx="3" fill="#7ba318" />
              <rect x="-18" y="4" width="38" height="6" rx="3" fill="#7ba318" />
            </g>
            {/* Typography on the Left */}
            <text
              x="12"
              y="22"
              fill="#004d61"
              fontSize="10"
              fontWeight="900"
              letterSpacing="0.4"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              KEMEN
            </text>
            <text
              x="12"
              y="34"
              fill="#7ba318"
              fontSize="11.5"
              fontWeight="900"
              letterSpacing="0.4"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              KOPUKM
            </text>
            <text
              x="12"
              y="47"
              fill="#004d61"
              fontSize="5.2"
              fontWeight="700"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Kementerian Koperasi dan UKM
            </text>
            <text
              x="12"
              y="55"
              fill="#004d61"
              fontSize="5.2"
              fontWeight="700"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Republik Indonesia
            </text>
          </svg>
        </div>

        {/* 4. iFG */}
        <div
          id="partner-card-ifg"
          className="bg-[#edf2f7] rounded-xl p-2 sm:p-3 h-20 sm:h-24 flex items-center justify-center border border-slate-200/60 shadow-xs"
        >
          <svg viewBox="0 0 140 70" className="w-full h-full object-contain" preserveAspectRatio="xMidYMid meet">
            {/* Red geometrical dot/flag above i */}
            <path d="M18 20 L30 20 L24 13 L18 13 Z" fill="#e51b24" />
            {/* Stem of i */}
            <rect x="18" y="24" width="12" height="34" fill="#e51b24" />
            {/* FG Big text */}
            <text
              x="36"
              y="58"
              fill="#e51b24"
              fontSize="44"
              fontWeight="900"
              letterSpacing="-2"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              FG
            </text>
          </svg>
        </div>

        {/* 5. Bank Indonesia */}
        <div
          id="partner-card-bi"
          className="bg-[#edf2f7] rounded-xl p-2 sm:p-3 h-20 sm:h-24 flex items-center justify-center border border-slate-200/60 shadow-xs"
        >
          <svg viewBox="0 0 140 70" className="w-full h-full object-contain" preserveAspectRatio="xMidYMid meet">
            {/* Bank Indonesia Monogram Circle */}
            <g transform="translate(24, 35)">
              <circle cx="0" cy="0" r="14" stroke="#004c87" strokeWidth="2.5" fill="none" />
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fill="#004c87"
                fontSize="11"
                fontWeight="900"
                fontFamily="Georgia, serif"
              >
                BI
              </text>
            </g>
            {/* Text on Right */}
            <text
              x="44"
              y="33"
              fill="#004c87"
              fontSize="9"
              fontWeight="900"
              letterSpacing="0.4"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              BANK INDONESIA
            </text>
            <text
              x="44"
              y="44"
              fill="#004c87"
              fontSize="4.8"
              fontWeight="700"
              letterSpacing="0.1"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              BANK SENTRAL REPUBLIK INDONESIA
            </text>
          </svg>
        </div>

        {/* 6. POS IND */}
        <div
          id="partner-card-pos"
          className="bg-[#edf2f7] rounded-xl p-2 sm:p-3 h-20 sm:h-24 flex items-center justify-center border border-slate-200/60 shadow-xs"
        >
          <svg viewBox="0 0 140 70" className="w-full h-full object-contain" preserveAspectRatio="xMidYMid meet">
            {/* POS */}
            <text
              x="30"
              y="32"
              fill="#0a2540"
              fontSize="24"
              fontWeight="900"
              letterSpacing="-0.5"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              POS
            </text>
            {/* Orange Dot over i */}
            <circle cx="39" cy="42" r="3.5" fill="#f97316" />
            {/* iND */}
            <text
              x="30"
              y="60"
              fill="#0a2540"
              fontSize="24"
              fontWeight="900"
              letterSpacing="-0.5"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              iND
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
};
