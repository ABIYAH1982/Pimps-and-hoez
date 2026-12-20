import { memo } from 'react';

/**
 * Spectacular illustrated vector backdrop for the Card Deck Stage:
 * Features a stylish Pimp sitting on the hood of his custom Pimp Mobile with
 * his Hoe by his side, framed by California palm trees, draped Cuban-link gold chains,
 * neon city skyline, and sparkling diamond glints.
 */
export const DeckBackdropScene = memo(function DeckBackdropScene() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl select-none"
    >
      <svg
        viewBox="0 0 900 360"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-90 transition-opacity duration-300"
      >
        <defs>
          {/* Deep Sunset to Midnight Sky Gradient */}
          <linearGradient id="deckSkyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1a0a28" />
            <stop offset="35%" stopColor="#2d0f3c" />
            <stop offset="70%" stopColor="#170c26" />
            <stop offset="100%" stopColor="#080a14" />
          </linearGradient>

          {/* Neon Horizon Glow */}
          <radialGradient id="deckHorizonGlow" cx="50%" cy="85%" r="75%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.38" />
            <stop offset="40%" stopColor="#d946ef" stopOpacity="0.22" />
            <stop offset="75%" stopColor="#6366f1" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#080a14" stopOpacity="0" />
          </radialGradient>

          {/* Ultra Luxury Gold Chain Gradient */}
          <linearGradient id="goldChainGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="25%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="75%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>

          <linearGradient id="chromeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="70%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          {/* Candy Gloss Car Paint Gradient */}
          <linearGradient id="candyPaint" x1="0%" y1="0%" x2="100%" y2="40%">
            <stop offset="0%" stopColor="#831843" />
            <stop offset="30%" stopColor="#be185d" />
            <stop offset="65%" stopColor="#9d174d" />
            <stop offset="100%" stopColor="#4c0519" />
          </linearGradient>

          {/* Skin and Velvet Lapel Gradients */}
          <linearGradient id="pimpSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b47846" />
            <stop offset="100%" stopColor="#6b3f1d" />
          </linearGradient>
          <linearGradient id="hoeSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d79a6d" />
            <stop offset="100%" stopColor="#8d562b" />
          </linearGradient>

          {/* Gold Sparkle Symbol */}
          <g id="sparkleStar">
            <path
              d="M0,-12 Q0,0 12,0 Q0,0 0,12 Q0,0 -12,0 Q0,0 0,-12 Z"
              fill="#fffbeb"
              stroke="#fbbf24"
              strokeWidth="1.2"
            />
            <circle cx="0" cy="0" r="2.8" fill="#ffffff" />
          </g>

          {/* Cuban Chain Link Template */}
          <g id="chainLink">
            <ellipse
              cx="0"
              cy="0"
              rx="12"
              ry="7"
              fill="none"
              stroke="url(#goldChainGrad)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <ellipse
              cx="-1"
              cy="-1"
              rx="10"
              ry="5.5"
              fill="none"
              stroke="#fffbeb"
              strokeWidth="1"
              opacity="0.85"
            />
          </g>
        </defs>

        {/* 1. Atmosphere Backdrop */}
        <rect width="900" height="360" fill="url(#deckSkyGrad)" />
        <rect width="900" height="360" fill="url(#deckHorizonGlow)" />

        {/* Distant City Skyline Silhouettes with Neon Windows */}
        <g opacity="0.32" fill="#0b0816">
          <rect x="70" y="160" width="48" height="150" />
          <rect x="124" y="140" width="36" height="170" />
          <rect x="166" y="180" width="55" height="130" />
          <polygon points="142,110 142,140 146,140" stroke="#f59e0b" strokeWidth="2" />

          <rect x="680" y="150" width="45" height="160" />
          <rect x="732" y="130" width="52" height="180" />
          <rect x="790" y="170" width="40" height="140" />
          <polygon points="758,95 758,130 762,130" stroke="#d946ef" strokeWidth="2" />
        </g>

        {/* Tiny Glowing Window Pixels */}
        <g fill="#fde047" opacity="0.45">
          <circle cx="90" cy="180" r="1.5" />
          <circle cx="102" cy="205" r="1.5" />
          <circle cx="140" cy="165" r="1.5" />
          <circle cx="700" cy="175" r="1.5" />
          <circle cx="750" cy="160" r="1.5" />
          <circle cx="765" cy="190" r="1.5" />
        </g>

        {/* 2. CALIFORNIA / MIAMI PALM TREES ON BOTH SIDES */}
        {/* Left Majestic Palm Tree */}
        <g transform="translate(42, 340)">
          {/* Curved Textured Trunk */}
          <path
            d="M 12,0 Q 30,-120 18,-240 Q 14,-290 8,-330"
            fill="none"
            stroke="#1b120c"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 12,0 Q 30,-120 18,-240 Q 14,-290 8,-330"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.2"
            strokeDasharray="5,7"
            opacity="0.6"
          />

          {/* Lush Palm Fronds spreading out */}
          <g transform="translate(8, -330)" fill="none" strokeWidth="5.5" strokeLinecap="round">
            {/* Frond Ribs */}
            <path d="M 0,0 Q -65,-55 -115,-20" stroke="#0e1710" />
            <path d="M 0,0 Q -80,-20 -130,30" stroke="#09140e" />
            <path d="M 0,0 Q -40,-85 20,-115" stroke="#122415" />
            <path d="M 0,0 Q 45,-85 105,-65" stroke="#0e1f13" />
            <path d="M 0,0 Q 75,-30 135,15" stroke="#0b170e" />
            <path d="M 0,0 Q 60,10 110,65" stroke="#08100a" />

            {/* Golden Edge Highlights on Palm Leaves */}
            <path d="M 0,0 Q -65,-55 -115,-20" stroke="#4ade80" strokeWidth="1.2" opacity="0.65" />
            <path d="M 0,0 Q 45,-85 105,-65" stroke="#fbbf24" strokeWidth="1.2" opacity="0.6" />
            <path d="M 0,0 Q 75,-30 135,15" stroke="#f472b6" strokeWidth="1.2" opacity="0.5" />
          </g>
        </g>

        {/* Right Twin Palm Trees */}
        <g transform="translate(850, 340)">
          <path
            d="M -15,0 Q -35,-130 -20,-245 Q -10,-295 -5,-335"
            fill="none"
            stroke="#18110b"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M -15,0 Q -35,-130 -20,-245 Q -10,-295 -5,-335"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeDasharray="5,7"
            opacity="0.5"
          />
          <g transform="translate(-5, -335)" fill="none" strokeWidth="5" strokeLinecap="round">
            <path d="M 0,0 Q -45,-75 -95,-60" stroke="#112415" />
            <path d="M 0,0 Q -70,-20 -120,25" stroke="#0c1a10" />
            <path d="M 0,0 Q 25,-80 85,-90" stroke="#142b19" />
            <path d="M 0,0 Q 65,-55 115,-15" stroke="#0f2113" />
            <path d="M 0,0 Q 70,0 120,45" stroke="#09130b" />
            <path d="M 0,0 Q -45,-75 -95,-60" stroke="#34d399" strokeWidth="1.1" opacity="0.65" />
            <path d="M 0,0 Q 65,-55 115,-15" stroke="#f59e0b" strokeWidth="1.1" opacity="0.65" />
          </g>
        </g>

        {/* 3. CENTERPIECE: PIMP SITTING ON FRONT OF PIMP CAR WITH HOE ON HIS SIDE */}
        <g transform="translate(450, 290)">
          {/* Ground Neon Shadow / Pedestal Aura */}
          <ellipse cx="0" cy="42" rx="250" ry="24" fill="#000000" opacity="0.85" />
          <ellipse cx="0" cy="40" rx="210" ry="14" fill="#fbbf24" opacity="0.22" />

          {/* === THE CUSTOM PIMP MOBILE CAR === */}
          <g transform="translate(0, -10)">
            {/* Lowrider Wheels with Chrome Wire Rims and Whitewalls */}
            {/* Left Wheel */}
            <g transform="translate(-142, 30)">
              <circle cx="0" cy="0" r="23" fill="#0f172a" />
              <circle cx="0" cy="0" r="18" fill="#f8fafc" />
              <circle cx="0" cy="0" r="13" fill="#1e293b" />
              <circle cx="0" cy="0" r="10" fill="url(#chromeGrad)" />
              {/* Gold Knockoff Spinner Center */}
              <circle cx="0" cy="0" r="4.5" fill="#f59e0b" stroke="#fef08a" strokeWidth="0.8" />
              {/* Spokes */}
              <line x1="-10" y1="0" x2="10" y2="0" stroke="#cbd5e1" strokeWidth="0.9" />
              <line x1="0" y1="-10" x2="0" y2="10" stroke="#cbd5e1" strokeWidth="0.9" />
              <line x1="-7" y1="-7" x2="7" y2="7" stroke="#cbd5e1" strokeWidth="0.9" />
              <line x1="-7" y1="7" x2="7" y2="-7" stroke="#cbd5e1" strokeWidth="0.9" />
            </g>

            {/* Right Wheel */}
            <g transform="translate(142, 30)">
              <circle cx="0" cy="0" r="23" fill="#0f172a" />
              <circle cx="0" cy="0" r="18" fill="#f8fafc" />
              <circle cx="0" cy="0" r="13" fill="#1e293b" />
              <circle cx="0" cy="0" r="10" fill="url(#chromeGrad)" />
              <circle cx="0" cy="0" r="4.5" fill="#f59e0b" stroke="#fef08a" strokeWidth="0.8" />
              <line x1="-10" y1="0" x2="10" y2="0" stroke="#cbd5e1" strokeWidth="0.9" />
              <line x1="0" y1="-10" x2="0" y2="10" stroke="#cbd5e1" strokeWidth="0.9" />
              <line x1="-7" y1="-7" x2="7" y2="7" stroke="#cbd5e1" strokeWidth="0.9" />
              <line x1="-7" y1="7" x2="7" y2="-7" stroke="#cbd5e1" strokeWidth="0.9" />
            </g>

            {/* Car Body Lower Chasis & Fender Skirts */}
            <path
              d="M -175,25 Q -180,10 -155,-5 L -100,-15 L 100,-15 L 155,-5 Q 180,10 175,25 L 160,34 L -160,34 Z"
              fill="url(#candyPaint)"
              stroke="#0f050b"
              strokeWidth="2.5"
            />

            {/* Glossy Hood & Wings Profile */}
            <path
              d="M -160,-2 Q -120,-24 -65,-30 L 65,-30 Q 120,-24 160,-2 L 150,15 L -150,15 Z"
              fill="url(#candyPaint)"
              stroke="#fbbf24"
              strokeWidth="1.2"
            />

            {/* Big Chrome Grille with Gold Pinstripes */}
            <g transform="translate(0, 10)">
              <rect
                x="-58"
                y="-18"
                width="116"
                height="32"
                rx="6"
                fill="#0b0f19"
                stroke="url(#chromeGrad)"
                strokeWidth="2.5"
              />
              {/* Vertical Gold Chrome Grille Slats */}
              {[-44, -33, -22, -11, 0, 11, 22, 33, 44].map((gx) => (
                <line
                  key={gx}
                  x1={gx}
                  y1="-16"
                  x2={gx}
                  y2="12"
                  stroke="#fbbf24"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ))}

              {/* Classic Gold Emblem on Grille */}
              <circle cx="0" cy="-2" r="7" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.2" />
              <text
                x="0"
                y="1"
                textAnchor="middle"
                fontSize="6"
                fontWeight="900"
                fill="#000"
                fontFamily="sans-serif"
              >
                ♛
              </text>
            </g>

            {/* Dual Classic Round Headlights with warm golden shine */}
            <g transform="translate(-108, 0)">
              <circle cx="0" cy="0" r="14" fill="url(#chromeGrad)" />
              <circle cx="0" cy="0" r="11" fill="#fef08a" />
              <circle cx="0" cy="0" r="8" fill="#ffffff" />
            </g>
            <g transform="translate(108, 0)">
              <circle cx="0" cy="0" r="14" fill="url(#chromeGrad)" />
              <circle cx="0" cy="0" r="11" fill="#fef08a" />
              <circle cx="0" cy="0" r="8" fill="#ffffff" />
            </g>

            {/* Front Heavy Chrome Bumper */}
            <path
              d="M -168,22 Q 0,38 168,22 L 162,32 Q 0,47 -162,32 Z"
              fill="url(#chromeGrad)"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {/* Gold Bumper Bullet Guards */}
            <rect x="-85" y="23" width="12" height="15" rx="3" fill="#f59e0b" stroke="#fef08a" strokeWidth="0.8" />
            <rect x="73" y="23" width="12" height="15" rx="3" fill="#f59e0b" stroke="#fef08a" strokeWidth="0.8" />

            {/* Curved Lowrider Windshield & Red Velvet Interior in Background */}
            <path
              d="M -90,-28 L -68,-65 L 68,-65 L 90,-28 Z"
              fill="#0e1322"
              stroke="url(#chromeGrad)"
              strokeWidth="2"
              opacity="0.85"
            />
            {/* Red Velvet Seats */}
            <ellipse cx="-35" cy="-44" rx="22" ry="14" fill="#991b1b" stroke="#450a0a" strokeWidth="1.2" />
            <ellipse cx="35" cy="-44" rx="22" ry="14" fill="#991b1b" stroke="#450a0a" strokeWidth="1.2" />
          </g>

          {/* === THE PIMP (SITTING ON THE HOOD, LEANING IN HIS PURPLE VELVET SUIT) === */}
          <g transform="translate(-32, -60)">
            {/* Legs draped over the candy hood */}
            <path
              d="M -15,48 L -24,80 L -10,84 L 5,52 Z"
              fill="#1e1035"
              stroke="#0a0512"
              strokeWidth="1.2"
            />
            <path
              d="M 12,48 L 18,82 L 32,80 L 26,50 Z"
              fill="#1e1035"
              stroke="#0a0512"
              strokeWidth="1.2"
            />
            {/* Two-tone Gold & White Gator Shoes */}
            <path d="M -26,80 L -8,84 L -6,90 L -28,88 Z" fill="#f59e0b" stroke="#ffffff" strokeWidth="0.9" />
            <path d="M 16,80 L 36,80 L 38,87 L 16,87 Z" fill="#f59e0b" stroke="#ffffff" strokeWidth="0.9" />

            {/* Royal Purple Coat & Fluffy White Fur Lapels */}
            <path
              d="M -28,6 L 24,6 L 30,55 L -34,55 Z"
              fill="#581c87"
              stroke="#2e1065"
              strokeWidth="1.8"
            />
            {/* Fur Collar */}
            <path
              d="M -26,4 Q -2,16 22,4 Q 28,26 12,32 Q -2,22 -20,30 Z"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />

            {/* Giant Gold Medallion & Chain */}
            <path d="M -12,12 Q -2,32 8,12" fill="none" stroke="url(#goldChainGrad)" strokeWidth="3" />
            <circle cx="-2" cy="30" r="6" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
            <text x="-2" y="32" textAnchor="middle" fontSize="5" fontWeight="900" fill="#000">$</text>

            {/* Pimp Arm holding the Gold Cane */}
            <path d="M -26,14 L -44,38 L -36,44 L -18,20 Z" fill="#581c87" />
            <circle cx="-42" cy="42" r="5" fill="url(#pimpSkin)" />
            {/* The Famous Gold Pimp Cane */}
            <line x1="-42" y1="36" x2="-48" y2="92" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="-42" y1="36" x2="-48" y2="92" stroke="url(#goldChainGrad)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="-42" cy="35" r="5.5" fill="url(#goldChainGrad)" stroke="#78350f" strokeWidth="1" />

            {/* Neck & Head */}
            <rect x="-8" y="-6" width="12" height="14" rx="4" fill="url(#pimpSkin)" />
            <ellipse cx="-2" cy="-18" rx="14" ry="15" fill="url(#pimpSkin)" stroke="#3b1d11" strokeWidth="1" />

            {/* Gold Rimmed Sunglasses with Cool Glint */}
            <rect x="-13" y="-22" width="22" height="8" rx="2.5" fill="#090d16" stroke="#fbbf24" strokeWidth="1.1" />
            <line x1="-9" y1="-21" x2="-3" y2="-17" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="2" y1="-21" x2="8" y2="-17" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />

            {/* Wide-Brim Royal Purple Fedora with Gold Band and White Feather */}
            <g transform="translate(-2, -31)">
              <ellipse cx="0" cy="0" rx="27" ry="6.5" fill="#4c1d95" stroke="#f59e0b" strokeWidth="1.5" />
              <path d="M -16, -1 L -12, -18 L 12, -18 L 16, -1 Z" fill="#581c87" stroke="#3b0764" strokeWidth="1.2" />
              <rect x="-14" y="-5" width="28" height="4" fill="#fbbf24" stroke="#d97706" strokeWidth="0.8" />
              {/* White Peacock Feather */}
              <path d="M -14,-4 Q -32,-22 -18,-28 Q -16,-20 -10,-8 Z" fill="#ffffff" stroke="#fde047" strokeWidth="0.8" />
            </g>
          </g>

          {/* === THE HOE (GLAMOROUS LADY SITTING RIGHT BESIDE HIM ON THE HOOD) === */}
          <g transform="translate(34, -54)">
            {/* Legs with Gold High Heels */}
            <path d="M -8,52 L -2,82 L 10,81 L 6,52 Z" fill="url(#hoeSkin)" stroke="#3b1d11" strokeWidth="1" />
            <path d="M 8,50 L 18,80 L 28,78 L 20,48 Z" fill="url(#hoeSkin)" stroke="#3b1d11" strokeWidth="1" />
            {/* Gold Strappy Stilettos */}
            <path d="M -2,80 L 14,81 L 14,87 L -2,85 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="0.9" />
            <path d="M 18,78 L 32,79 L 32,85 L 17,84 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="0.9" />

            {/* Sparkling Magenta/Gold Slit Cocktail Dress */}
            <path
              d="M -14,12 L 20,12 L 24,56 L -16,56 Z"
              fill="url(#candyPaint)"
              stroke="#fbbf24"
              strokeWidth="1.3"
            />
            {/* Diamond Sparkle Trim on Dress */}
            <path d="M -14,14 Q 3,24 20,14" fill="none" stroke="#fef08a" strokeWidth="1.8" />

            {/* Arm Resting on Pimp's Shoulder with Gold Bracelets */}
            <path d="M -14,18 L -36,26 L -32,32 L -10,24 Z" fill="url(#hoeSkin)" />
            <rect x="-35" y="27" width="4" height="6" fill="#f59e0b" rx="1" />
            <rect x="-29" y="25" width="4" height="6" fill="#f59e0b" rx="1" />

            {/* Other Arm resting in lap */}
            <path d="M 16,18 L 26,38 L 18,42 L 10,22 Z" fill="url(#hoeSkin)" />
            <circle cx="24" cy="40" r="4" fill="url(#hoeSkin)" />

            {/* Neck with Diamond Choker */}
            <rect x="-3" y="0" width="10" height="14" rx="3" fill="url(#hoeSkin)" />
            <rect x="-4" y="6" width="12" height="3" fill="#fef08a" stroke="#d97706" strokeWidth="0.5" />

            {/* Beautiful Styled Head */}
            {/* Luscious Dark Curls Hair */}
            <path
              d="M -16,-20 Q 3,-38 20,-16 Q 28,12 18,22 Q 4,14 -14,20 Z"
              fill="#18110b"
              stroke="#0f0905"
              strokeWidth="1.2"
            />
            <ellipse cx="2" cy="-14" rx="12" ry="13.5" fill="url(#hoeSkin)" stroke="#3b1d11" strokeWidth="1" />

            {/* Big Shiny Gold Hoop Earrings */}
            <circle cx="-11" cy="-12" r="5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
            <circle cx="15" cy="-12" r="5" fill="none" stroke="#fbbf24" strokeWidth="1.6" />

            {/* Glam Makeup, Eyes & Red Lips */}
            <path d="M -4,-16 L -1,-16" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 5,-16 L 8,-16" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />
            <ellipse cx="2" cy="-7" rx="3.5" ry="2" fill="#e11d48" stroke="#9f1239" strokeWidth="0.6" />

            {/* Golden Tiara / Hairpin Jewel */}
            <polygon points="-4,-24 2,-32 8,-24 5,-21 -1,-21" fill="#f59e0b" stroke="#ffffff" strokeWidth="0.8" />
          </g>
        </g>

        {/* 4. HEAVY DRAPED CUBAN-LINK GOLD CHAINS FRAMING THE TOP & SIDES */}
        {/* Top Swag Chain Arc */}
        <g opacity="0.95">
          {/* Top Center Main Droop Chain */}
          {[
            { cx: 80, cy: 18, rot: 15 },
            { cx: 120, cy: 26, rot: 18 },
            { cx: 160, cy: 33, rot: 14 },
            { cx: 200, cy: 38, rot: 8 },
            { cx: 240, cy: 40, rot: 2 },
            { cx: 280, cy: 40, rot: -2 },
            { cx: 320, cy: 37, rot: -7 },
            { cx: 360, cy: 32, rot: -13 },
            { cx: 400, cy: 26, rot: -18 },
            { cx: 440, cy: 22, rot: -14 },
            { cx: 480, cy: 22, rot: 14 },
            { cx: 520, cy: 26, rot: 18 },
            { cx: 560, cy: 32, rot: 13 },
            { cx: 600, cy: 37, rot: 7 },
            { cx: 640, cy: 40, rot: 2 },
            { cx: 680, cy: 40, rot: -2 },
            { cx: 720, cy: 38, rot: -8 },
            { cx: 760, cy: 33, rot: -14 },
            { cx: 800, cy: 26, rot: -18 },
            { cx: 840, cy: 18, rot: -15 },
          ].map((link, idx) => (
            <use
              key={idx}
              href="#chainLink"
              x={link.cx}
              y={link.cy}
              transform={`rotate(${link.rot}, ${link.cx}, ${link.cy})`}
            />
          ))}
        </g>

        {/* 5. SPARKLING DIAMOND GLINTS & TWINKLE STARS */}
        <g className="sparkle-twinkle">
          <use href="#sparkleStar" x="120" y="45" transform="scale(0.85)" />
          <use href="#sparkleStar" x="430" y="18" transform="scale(1.15)" />
          <use href="#sparkleStar" x="780" y="42" transform="scale(0.9)" />
          <use href="#sparkleStar" x="480" y="215" transform="scale(1)" />
          <use href="#sparkleStar" x="385" y="275" transform="scale(0.95)" />
          <use href="#sparkleStar" x="510" y="285" transform="scale(0.85)" />
        </g>
        <g className="sparkle-twinkle" style={{ animationDelay: '0.7s' }}>
          <use href="#sparkleStar" x="260" y="52" transform="scale(1.2)" />
          <use href="#sparkleStar" x="650" y="50" transform="scale(1.1)" />
          <use href="#sparkleStar" x="320" y="220" transform="scale(0.9)" />
          <use href="#sparkleStar" x="580" y="225" transform="scale(1.05)" />
          <use href="#sparkleStar" x="420" y="325" transform="scale(0.8)" />
        </g>
      </svg>

      {/* Glossy Top Glass Shimmer Overlay */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-40"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.4) 100%)',
        }}
      />
    </div>
  );
});
