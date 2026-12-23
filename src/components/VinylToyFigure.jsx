import React from "react";

/**
 * Cohesive 3D matte-vinyl collectible toy sprites matching our raytraced
 * mustard varsity figure (hero-toy-4.png) with volumetric gradients,
 * ambient occlusion shading, and crisp outlines for spatial hero rotation.
 */
export default function VinylToyFigure({ slide, alt, className = "" }) {
  if (slide.image) {
    return (
      <img
        src={slide.image}
        alt={alt}
        className={`vinyl-sprite-img ${className}`}
        draggable={false}
        decoding="async"
      />
    );
  }

  if (slide.variant === "purple") {
    return (
      <svg
        viewBox="0 0 420 560"
        className={`vinyl-sprite-svg ${className}`}
        role="img"
        aria-label={alt}
      >
        <defs>
          <radialGradient id="vp-skin" cx="45%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#FFE1CE" />
            <stop offset="68%" stopColor="#F4BFA4" />
            <stop offset="100%" stopColor="#D7977C" />
          </radialGradient>
          <radialGradient id="vp-blush" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF7A7A" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#FF7A7A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="vp-hood" x1="25%" y1="5%" x2="75%" y2="95%">
            <stop offset="0%" stopColor="#6541AC" />
            <stop offset="55%" stopColor="#452483" />
            <stop offset="100%" stopColor="#261152" />
          </linearGradient>
          <linearGradient id="vp-hood-inner" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#1D0B42" />
            <stop offset="100%" stopColor="#381C6E" />
          </linearGradient>
          <linearGradient id="vp-shorts" x1="20%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#532E96" />
            <stop offset="100%" stopColor="#271250" />
          </linearGradient>
          <linearGradient id="vp-metal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3A3844" />
            <stop offset="50%" stopColor="#18171F" />
            <stop offset="100%" stopColor="#4D4B59" />
          </linearGradient>
          <linearGradient id="vp-hair" x1="30%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#383044" />
            <stop offset="100%" stopColor="#1B1624" />
          </linearGradient>
          <filter id="vp-shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#130829" floodOpacity="0.45" />
          </filter>
        </defs>

        <g filter="url(#vp-shadow)">
          {/* Hood Outer Shell */}
          <path
            d="M114 148 C108 66, 152 24, 210 24 C268 24, 312 66, 306 148 C306 184, 294 210, 278 220 L142 220 C126 210, 114 184, 114 148 Z"
            fill="url(#vp-hood)"
          />
          <path
            d="M134 142 C130 82, 162 46, 210 46 C258 46, 290 82, 286 142 C286 174, 274 202, 258 212 L162 212 C146 202, 134 174, 134 142 Z"
            fill="url(#vp-hood-inner)"
          />

          {/* Face Head inside hood */}
          <ellipse cx="210" cy="144" rx="64" ry="59" fill="url(#vp-skin)" />
          {/* Hair Bangs */}
          <path
            d="M144 128 C148 80, 178 62, 210 62 C244 62, 272 80, 276 128 C264 108, 250 116, 236 102 C222 118, 200 104, 186 118 C174 106, 158 114, 144 128 Z"
            fill="url(#vp-hair)"
          />
          {/* Brows & Expressive Eyes */}
          <path d="M168 124 Q182 116 196 124" stroke="#1E1826" strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M224 124 Q238 116 252 124" stroke="#1E1826" strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <ellipse cx="183" cy="143" rx="11" ry="13.5" fill="#17131E" />
          <ellipse cx="237" cy="143" rx="11" ry="13.5" fill="#17131E" />
          <circle cx="179" cy="138" r="4" fill="#FFFFFF" />
          <circle cx="233" cy="138" r="4" fill="#FFFFFF" />
          <circle cx="186" cy="147" r="1.8" fill="#FFFFFF" opacity="0.7" />
          <circle cx="240" cy="147" r="1.8" fill="#FFFFFF" opacity="0.7" />
          {/* Nose & Confident Smile */}
          <ellipse cx="210" cy="157" rx="3.2" ry="2" fill="#D59277" />
          <path d="M196 172 Q210 180 226 170" stroke="#7A4435" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <ellipse cx="166" cy="160" rx="14" ry="8" fill="url(#vp-blush)" />
          <ellipse cx="254" cy="160" rx="14" ry="8" fill="url(#vp-blush)" />

          {/* Legs */}
          <rect x="155" y="420" width="38" height="72" rx="16" fill="url(#vp-skin)" />
          <rect x="227" y="420" width="38" height="72" rx="16" fill="url(#vp-skin)" />

          {/* Chunky Designer Sneakers */}
          <g>
            <path d="M140 502 C140 480, 198 480, 198 504 L198 524 C198 532, 138 532, 138 520 Z" fill="#1B1826" />
            <path d="M138 518 Q168 524 198 518 L198 528 Q168 534 138 526 Z" fill="#462680" />
            <path d="M158 492 L182 492" stroke="#855CD6" strokeWidth="4" strokeLinecap="round" />
            <path d="M222 504 C222 480, 282 480, 282 502 L284 520 C284 532, 222 532, 222 524 Z" fill="#1B1826" />
            <path d="M222 518 Q252 524 284 518 L284 526 Q252 534 222 528 Z" fill="#462680" />
            <path d="M238 492 L262 492" stroke="#855CD6" strokeWidth="4" strokeLinecap="round" />
          </g>

          {/* Wide Shorts */}
          <path d="M136 334 L284 334 L302 442 C272 448, 232 444, 214 434 L210 384 L206 434 C188 444, 148 448, 118 442 Z" fill="url(#vp-shorts)" />

          {/* Oversized Hoodie Body */}
          <path
            d="M126 218 C110 250, 112 316, 126 352 C156 364, 264 364, 294 352 C308 316, 310 250, 294 218 C272 204, 148 204, 126 218 Z"
            fill="url(#vp-hood)"
          />
          {/* Hoodie Pocket */}
          <path
            d="M162 296 L258 296 L272 346 C234 354, 186 354, 148 346 Z"
            fill="#34186B"
            opacity="0.72"
          />
          {/* Crisp White Geometric Chest Emblem */}
          <path
            d="M196 244 L224 244 L206 270 L226 270 L200 298 L210 274 L192 274 Z"
            fill="#FFFFFF"
            opacity="0.92"
          />

          {/* Left Arm Relaxed */}
          <path d="M286 226 C318 238, 336 286, 326 332 L294 336 C298 298, 286 268, 274 252 Z" fill="url(#vp-hood)" />
          <circle cx="308" cy="342" r="17" fill="url(#vp-skin)" />

          {/* Right Arm Pointing Confidently Forward */}
          <path d="M134 226 C98 242, 82 280, 96 314 L134 300 C130 280, 138 258, 152 246 Z" fill="url(#vp-hood)" />
          {/* Sculpted Pointing Hand */}
          <ellipse cx="114" cy="304" rx="22" ry="18" fill="url(#vp-skin)" />
          <path d="M106 300 C100 286, 114 276, 124 288 C134 298, 124 316, 110 314 Z" fill="#F8CAB2" />

          {/* Matte Studio Headphones Around Neck */}
          <path d="M154 206 C158 242, 262 242, 266 206" stroke="url(#vp-metal)" strokeWidth="14" strokeLinecap="round" fill="none" />
          <rect x="140" y="196" width="26" height="38" rx="12" fill="url(#vp-metal)" />
          <rect x="254" y="196" width="26" height="38" rx="12" fill="url(#vp-metal)" />
          <circle cx="153" cy="215" r="7" fill="#7D58C9" opacity="0.7" />
          <circle cx="267" cy="215" r="7" fill="#7D58C9" opacity="0.7" />
        </g>
      </svg>
    );
  }

  if (slide.variant === "terracotta") {
    return (
      <svg
        viewBox="0 0 420 560"
        className={`vinyl-sprite-svg ${className}`}
        role="img"
        aria-label={alt}
      >
        <defs>
          <radialGradient id="vt-skin" cx="46%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#FBE0CD" />
            <stop offset="68%" stopColor="#EBBAA0" />
            <stop offset="100%" stopColor="#CC9074" />
          </radialGradient>
          <linearGradient id="vt-hair" x1="25%" y1="0%" x2="75%" y2="100%">
            <stop offset="0%" stopColor="#3B2B2B" />
            <stop offset="100%" stopColor="#1B1314" />
          </linearGradient>
          <linearGradient id="vt-suit" x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#D66949" />
            <stop offset="55%" stopColor="#B44B30" />
            <stop offset="100%" stopColor="#7C2E1B" />
          </linearGradient>
          <filter id="vt-shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#2A0E06" floodOpacity="0.45" />
          </filter>
        </defs>

        <g filter="url(#vt-shadow)">
          {/* Hair Back / Bun Accent */}
          <circle cx="210" cy="48" r="26" fill="url(#vt-hair)" />
          <ellipse cx="210" cy="128" rx="68" ry="64" fill="url(#vt-hair)" />

          {/* Face Head */}
          <ellipse cx="210" cy="136" rx="62" ry="59" fill="url(#vt-skin)" />
          {/* Stylish Parted Bangs */}
          <path d="M148 118 C156 76, 186 68, 210 86 C234 68, 266 78, 272 118 C258 96, 224 96, 210 108 C196 96, 162 96, 148 118 Z" fill="url(#vt-hair)" />

          {/* Calm Confident Expression */}
          <path d="M168 122 L196 125" stroke="#1E1414" strokeWidth="5" strokeLinecap="round" />
          <path d="M224 125 L252 122" stroke="#1E1414" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="184" cy="141" rx="10.5" ry="12" fill="#181213" />
          <ellipse cx="236" cy="141" rx="10.5" ry="12" fill="#181213" />
          <circle cx="180" cy="136" r="3.6" fill="#FFFFFF" />
          <circle cx="232" cy="136" r="3.6" fill="#FFFFFF" />
          <ellipse cx="210" cy="154" rx="3" ry="1.8" fill="#C6876B" />
          <path d="M198 168 Q210 171 222 167" stroke="#854839" strokeWidth="3.5" strokeLinecap="round" fill="none" />

          {/* Wide Terracotta Cargo Trousers */}
          <path d="M148 318 L272 318 L292 500 L220 500 L210 388 L200 500 L128 500 Z" fill="url(#vt-suit)" />
          <path d="M210 318 L210 390" stroke="#752917" strokeWidth="3" />

          {/* Dark Minimal Sneakers */}
          <path d="M132 494 L198 494 L200 522 C178 530, 146 530, 128 518 Z" fill="#1D191B" />
          <path d="M222 494 L288 494 L292 518 C274 530, 242 530, 220 522 Z" fill="#1D191B" />
          <path d="M128 518 Q164 526 200 520" stroke="#F0EAE4" strokeWidth="4" fill="none" />
          <path d="M220 520 Q256 526 292 518" stroke="#F0EAE4" strokeWidth="4" fill="none" />

          {/* Neck + White Inner Crew + Delicate Chain */}
          <rect x="195" y="186" width="30" height="28" rx="10" fill="url(#vt-skin)" />
          <path d="M168 206 L252 206 L246 318 L174 318 Z" fill="#EFEAE5" />
          <path d="M188 214 Q210 232 232 214" stroke="#C8C4C0" strokeWidth="2.5" fill="none" />

          {/* Cropped Terracotta Zip Jacket */}
          <path d="M134 210 C122 252, 128 302, 142 322 L192 322 L192 208 L158 202 Z" fill="url(#vt-suit)" />
          <path d="M286 210 C298 252, 292 302, 278 322 L228 322 L228 208 L262 202 Z" fill="url(#vt-suit)" />
          {/* Jacket Sleeves with Hands Relaxed */}
          <path d="M134 212 C104 234, 96 284, 114 334 L144 330 C138 292, 144 260, 152 246 Z" fill="url(#vt-suit)" />
          <path d="M286 212 C316 234, 324 284, 306 334 L276 330 C282 292, 276 260, 268 246 Z" fill="url(#vt-suit)" />
          <circle cx="132" cy="336" r="14" fill="url(#vt-skin)" />
          <circle cx="288" cy="336" r="14" fill="url(#vt-skin)" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 420 560"
      className={`vinyl-sprite-svg ${className}`}
      role="img"
      aria-label={alt}
    >
      <defs>
        <radialGradient id="vtl-skin" cx="45%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#B97B56" />
          <stop offset="68%" stopColor="#8E583A" />
          <stop offset="100%" stopColor="#653B24" />
        </radialGradient>
        <linearGradient id="vtl-jacket" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#1B9B9C" />
          <stop offset="55%" stopColor="#116E70" />
          <stop offset="100%" stopColor="#084244" />
        </linearGradient>
        <linearGradient id="vtl-bag" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2E343B" />
          <stop offset="100%" stopColor="#14181C" />
        </linearGradient>
        <filter id="vtl-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#041E20" floodOpacity="0.48" />
        </filter>
      </defs>

      <g filter="url(#vtl-shadow)">
        {/* Hair Puffs & Top Knot */}
        <circle cx="152" cy="72" r="32" fill="#171418" />
        <circle cx="268" cy="72" r="32" fill="#171418" />
        <ellipse cx="210" cy="118" rx="64" ry="56" fill="#1D191F" />

        {/* Face */}
        <ellipse cx="210" cy="138" rx="60" ry="58" fill="url(#vtl-skin)" />
        <path d="M150 112 C164 82, 194 74, 210 92 C226 74, 256 82, 270 112 C248 96, 172 96, 150 112 Z" fill="#171418" />

        {/* Sharp Confident Gaze */}
        <path d="M168 122 Q182 117 196 124" stroke="#161116" strokeWidth="5.2" strokeLinecap="round" fill="none" />
        <path d="M224 124 Q238 117 252 122" stroke="#161116" strokeWidth="5.2" strokeLinecap="round" fill="none" />
        <ellipse cx="183" cy="141" rx="10.5" ry="12" fill="#130E14" />
        <ellipse cx="237" cy="141" rx="10.5" ry="12" fill="#130E14" />
        <circle cx="180" cy="136" r="3.6" fill="#FFFFFF" />
        <circle cx="234" cy="136" r="3.6" fill="#FFFFFF" />
        <path d="M196 168 Q210 175 224 167" stroke="#4D2618" strokeWidth="3.5" strokeLinecap="round" fill="none" />

        {/* Utility Cargo Pants */}
        <path d="M148 318 L272 318 L286 502 L220 502 L210 388 L200 502 L134 502 Z" fill="url(#vtl-jacket)" />
        <rect x="132" y="380" width="24" height="46" rx="6" fill="#0B5052" />
        <rect x="264" y="380" width="24" height="46" rx="6" fill="#0B5052" />

        {/* Dark Sneakers */}
        <path d="M132 496 L200 496 L202 522 C178 530, 146 530, 128 518 Z" fill="#15181C" />
        <path d="M220 496 L288 496 L292 518 C274 530, 242 530, 218 522 Z" fill="#15181C" />

        {/* Neck & Dark Under-layer */}
        <rect x="195" y="186" width="30" height="28" rx="10" fill="url(#vtl-skin)" />
        <path d="M168 206 L252 206 L246 318 L174 318 Z" fill="#161D22" />

        {/* Teal Cropped Tech Jacket */}
        <path d="M134 210 L286 210 L276 322 L144 322 Z" fill="url(#vtl-jacket)" />
        {/* Folded Arms */}
        <path d="M126 226 C110 264, 128 296, 208 298 C288 296, 310 264, 294 226 L268 242 C268 264, 242 268, 210 268 C178 268, 152 264, 152 242 Z" fill="#188C8E" />
        <circle cx="246" cy="274" r="14" fill="url(#vtl-skin)" />
        <circle cx="174" cy="274" r="14" fill="url(#vtl-skin)" />

        {/* Diagonal Crossbody Bag */}
        <path d="M254 206 L160 318" stroke="#181C20" strokeWidth="10" strokeLinecap="round" />
        <rect x="148" y="294" width="44" height="32" rx="10" fill="url(#vtl-bag)" />
      </g>
    </svg>
  );
}
