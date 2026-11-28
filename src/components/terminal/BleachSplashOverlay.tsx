'use client';

/**
 * Organic "electric-blue bleach splash" overlay for /terminal.
 * Uses `mix-blend-mode: difference` over #030303 so electric cyan-blue shapes
 * stain the obsidian ground while inverting touching text/UI for instant legibility.
 * Mobile (< lg) keeps only the top-left and bottom-right corner accents.
 */
export function BleachSplashOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 select-none overflow-hidden mix-blend-difference"
    >
      {/* Shared organic bleach-edge turbulence filter */}
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="bleach-stain-edge" x="-25%" y="-25%" width="150%" height="150%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.048"
              numOctaves="3"
              seed="17"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="9.5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="bleach-stain-fine" x="-25%" y="-25%" width="150%" height="150%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.065"
              numOctaves="3"
              seed="9"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* 1. Top-Left Corner (Mobile & Desktop): medium irregular splash across left edge of SniperMCP */}
      <svg
        viewBox="0 0 240 170"
        className="absolute -left-7 -top-6 h-[108px] w-[154px] sm:-left-6 sm:-top-5 sm:h-[132px] sm:w-[196px]"
        fill="none"
      >
        <g filter="url(#bleach-stain-edge)">
          <path
            d="M12 10 C58 2, 134 6, 178 24 C202 34, 212 52, 194 68 C176 84, 146 74, 128 96 C112 115, 98 138, 66 144 C34 150, 10 132, 8 96 C6 64, 4 24, 12 10 Z"
            fill="#22b8ff"
          />
          <circle cx="204" cy="48" r="7" fill="#2f8cff" />
          <circle cx="144" cy="112" r="4.5" fill="#22b8ff" />
        </g>
      </svg>

      {/* 2. Top-Right Corner (Desktop only): small sharp corner splash near right-rail toggle */}
      <svg
        viewBox="0 0 130 105"
        className="absolute -right-4 -top-3 hidden h-[76px] w-[96px] lg:block"
        fill="none"
      >
        <g filter="url(#bleach-stain-fine)">
          <path
            d="M42 8 C72 2, 112 4, 122 14 C126 36, 122 68, 106 82 C92 94, 78 74, 62 64 C44 52, 22 44, 26 24 C28 14, 34 10, 42 8 Z"
            fill="#2f8cff"
          />
          <circle cx="34" cy="64" r="3.5" fill="#22b8ff" />
        </g>
      </svg>

      {/* 3A. Left Pair Radar Rail — Upper-Right of Top Pair Row (Desktop only): small pill-like stain */}
      <svg
        viewBox="0 0 110 64"
        className="absolute left-[188px] top-[102px] hidden h-[42px] w-[74px] lg:block"
        fill="none"
      >
        <g filter="url(#bleach-stain-fine)">
          <path
            d="M22 24 C38 14, 72 13, 86 24 C95 31, 90 45, 72 47 C52 49, 28 48, 19 39 C13 33, 15 28, 22 24 Z"
            fill="#22b8ff"
          />
          <circle cx="96" cy="20" r="3" fill="#2f8cff" />
        </g>
      </svg>

      {/* 3B. Left Pair Radar Rail — Mid-Lower Rail (Desktop only): medium organic splatter */}
      <svg
        viewBox="0 0 180 145"
        className="absolute left-[26px] top-[54%] hidden h-[106px] w-[134px] lg:block"
        fill="none"
      >
        <g filter="url(#bleach-stain-edge)">
          <path
            d="M46 28 C72 14, 118 18, 136 42 C150 60, 142 88, 122 104 C104 118, 86 112, 66 120 C44 128, 24 112, 22 86 C20 62, 24 40, 46 28 Z"
            fill="#2f8cff"
          />
          <circle cx="152" cy="72" r="6" fill="#22b8ff" />
          <circle cx="144" cy="114" r="4" fill="#22b8ff" />
          <circle cx="32" cy="26" r="4.5" fill="#22b8ff" />
        </g>
      </svg>

      {/* 3C. Left Pair Radar Rail — Bottom-Left Edge (Desktop only): larger corner stain */}
      <svg
        viewBox="0 0 260 210"
        className="absolute -bottom-8 -left-7 hidden h-[168px] w-[212px] lg:block"
        fill="none"
      >
        <g filter="url(#bleach-stain-edge)">
          <path
            d="M12 44 C38 22, 84 26, 116 48 C144 68, 160 94, 194 114 C222 130, 236 164, 214 188 C190 206, 98 202, 24 198 C8 196, 6 112, 12 44 Z"
            fill="#22b8ff"
          />
          <circle cx="156" cy="60" r="7.5" fill="#2f8cff" />
          <circle cx="226" cy="144" r="5" fill="#22b8ff" />
        </g>
      </svg>

      {/* 4A. Right Rail — Lower-Middle Empty Area (Desktop only): small hollow organic splash */}
      <svg
        viewBox="0 0 140 120"
        className="absolute bottom-[23%] right-[76px] hidden h-[88px] w-[104px] lg:block"
        fill="none"
      >
        <g filter="url(#bleach-stain-fine)">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M36 22 C62 10, 102 18, 114 44 C126 70, 110 98, 80 104 C48 110, 22 92, 18 66 C15 44, 20 30, 36 22 Z M54 44 C42 52, 42 70, 56 78 C72 86, 90 78, 92 62 C94 46, 72 34, 54 44 Z"
            fill="#22b8ff"
          />
          <circle cx="120" cy="30" r="4" fill="#2f8cff" />
        </g>
      </svg>

      {/* 4B. Right Rail — Bottom-Right Corner near Wallet Offline (Mobile & Desktop) */}
      <svg
        viewBox="0 0 180 135"
        className="absolute -bottom-5 -right-5 h-[84px] w-[112px] sm:-bottom-5 sm:-right-4 sm:h-[104px] sm:w-[138px]"
        fill="none"
      >
        <g filter="url(#bleach-stain-edge)">
          <path
            d="M74 36 C102 18, 146 16, 168 28 C176 58, 174 106, 164 124 C126 130, 62 128, 34 114 C16 105, 22 82, 42 66 C56 54, 60 45, 74 36 Z"
            fill="#2f8cff"
          />
          <circle cx="48" cy="40" r="4.5" fill="#22b8ff" />
        </g>
      </svg>
    </div>
  );
}
