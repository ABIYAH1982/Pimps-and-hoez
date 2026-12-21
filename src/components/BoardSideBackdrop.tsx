import type { Side } from '../game/types';

export interface SideBoardTheme {
  sideTitle: string;
  districtTag: string;
  containerGradient: string;
  borderIdle: string;
  borderActive: string;
  glowShadow: string;
  headerGradient: string;
  titleTextClass: string;
  subtitleTextClass: string;
  tileIdle: string;
  tileLegal: string;
  tileCar: string;
  tileBgPos: string;
  tileTrailTo: string;
  tileTrailFrom: string;
  tileSelected: string;
  coordTextClass: string;
  accentBarGradient: string;
}

export const SIDE_BOARD_THEMES: Record<Side, SideBoardTheme> = {
  North: {
    sideTitle: 'NORTH SIDE',
    districtTag: 'Barrio Fiesta & Lowrider Strip',
    containerGradient:
      'linear-gradient(155deg, #c2410c 0%, #db2777 38%, #7e22ce 74%, #2e1065 100%)',
    borderIdle: 'border-[#fb923c]/80',
    borderActive: 'border-[#fde047] shadow-[0_0_28px_rgba(251,146,60,0.65)]',
    glowShadow: '0 14px 36px -6px rgba(234, 88, 12, 0.45)',
    headerGradient:
      'linear-gradient(90deg, rgba(22,163,74,0.82) 0%, rgba(225,29,72,0.82) 50%, rgba(245,158,11,0.82) 100%)',
    titleTextClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#fef08a] via-[#ffffff] to-[#86efac] drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)]',
    subtitleTextClass: 'text-[#fef08a]',
    tileIdle:
      'border-[#fb923c]/70 border-b-[#ea580c] bg-[#1b0812]/44 hover:border-[#fde047] hover:bg-[#3a1222]/58 text-[#fff7ed]',
    tileLegal:
      'border-2 border-[#fde047] bg-[#6b3f0e]/78 cell-legal-pulse text-white',
    tileCar:
      'border-2 border-[#38bdf8] bg-[#0e3a5c]/78 cell-car-pulse text-white',
    tileBgPos:
      'border-2 border-[#38bdf8]/90 bg-[#0e3654]/74 hover:border-[#fde047] text-white',
    tileTrailTo: 'border-2 border-[#4ade80] bg-[#115e35]/76 text-white',
    tileTrailFrom:
      'border-2 border-dashed border-[#38bdf8]/90 bg-[#0f344f]/62 text-[#f3f5fa]',
    tileSelected: 'border-2 border-[#fde047] bg-[#4c2414]/76 text-white',
    coordTextClass: 'text-[#fde68a]',
    accentBarGradient:
      'linear-gradient(90deg, #22c55e 0%, #fde047 35%, #f8fafc 55%, #ef4444 100%)',
  },
  East: {
    sideTitle: 'EAST SIDE',
    districtTag: 'High-Roller Gold & Neon Skyline',
    containerGradient:
      'linear-gradient(155deg, #1d4ed8 0%, #4338ca 38%, #6d28d9 70%, #b45309 100%)',
    borderIdle: 'border-[#fbbf24]/80',
    borderActive: 'border-[#fde047] shadow-[0_0_28px_rgba(250,204,21,0.65)]',
    glowShadow: '0 14px 36px -6px rgba(59, 130, 246, 0.45)',
    headerGradient:
      'linear-gradient(90deg, rgba(37,99,235,0.84) 0%, rgba(124,58,237,0.82) 50%, rgba(217,119,6,0.84) 100%)',
    titleTextClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#7dd3fc] drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)]',
    subtitleTextClass: 'text-[#fde68a]',
    tileIdle:
      'border-[#fbbf24]/65 border-b-[#38bdf8]/85 bg-[#0f1636]/44 hover:border-[#fde047] hover:bg-[#1e275c]/58 text-[#fefce8]',
    tileLegal:
      'border-2 border-[#fde047] bg-[#5c3d0c]/78 cell-legal-pulse text-white',
    tileCar:
      'border-2 border-[#38bdf8] bg-[#0e3a5c]/78 cell-car-pulse text-white',
    tileBgPos:
      'border-2 border-[#38bdf8]/90 bg-[#0e3654]/74 hover:border-[#fde047] text-white',
    tileTrailTo: 'border-2 border-[#4ade80] bg-[#115e35]/76 text-white',
    tileTrailFrom:
      'border-2 border-dashed border-[#38bdf8]/90 bg-[#0f344f]/62 text-[#f3f5fa]',
    tileSelected: 'border-2 border-[#38bdf8] bg-[#1c2f63]/76 text-white',
    coordTextClass: 'text-[#fde047]',
    accentBarGradient:
      'linear-gradient(90deg, #38bdf8 0%, #f472b6 48%, #fde047 100%)',
  },
  South: {
    sideTitle: 'SOUTH SIDE',
    districtTag: 'The Bricks Hood & Bodega Block',
    containerGradient:
      'linear-gradient(155deg, #047857 0%, #0f766e 36%, #9f1239 76%, #451a03 100%)',
    borderIdle: 'border-[#34d399]/80',
    borderActive: 'border-[#6ee7b7] shadow-[0_0_28px_rgba(52,211,153,0.65)]',
    glowShadow: '0 14px 36px -6px rgba(16, 185, 129, 0.45)',
    headerGradient:
      'linear-gradient(90deg, rgba(5,150,105,0.84) 0%, rgba(225,29,72,0.8) 54%, rgba(245,158,11,0.82) 100%)',
    titleTextClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#6ee7b7] via-[#fef08a] to-[#fda4af] drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)]',
    subtitleTextClass: 'text-[#a7f3d0]',
    tileIdle:
      'border-[#34d399]/68 border-b-[#fb7185]/80 bg-[#08221b]/44 hover:border-[#6ee7b7] hover:bg-[#103b30]/58 text-[#ecfdf5]',
    tileLegal:
      'border-2 border-[#fde047] bg-[#52460c]/78 cell-legal-pulse text-white',
    tileCar:
      'border-2 border-[#38bdf8] bg-[#0e3a5c]/78 cell-car-pulse text-white',
    tileBgPos:
      'border-2 border-[#38bdf8]/90 bg-[#0e3654]/74 hover:border-[#fde047] text-white',
    tileTrailTo: 'border-2 border-[#4ade80] bg-[#115e35]/76 text-white',
    tileTrailFrom:
      'border-2 border-dashed border-[#38bdf8]/90 bg-[#0f344f]/62 text-[#f3f5fa]',
    tileSelected: 'border-2 border-[#6ee7b7] bg-[#114436]/76 text-white',
    coordTextClass: 'text-[#6ee7b7]',
    accentBarGradient:
      'linear-gradient(90deg, #10b981 0%, #fde047 50%, #fb7185 100%)',
  },
  West: {
    sideTitle: 'WEST SIDE',
    districtTag: 'West Coast Neon Blvd',
    containerGradient:
      'linear-gradient(155deg, #9333ea 0%, #db2777 42%, #ea580c 74%, #0284c7 100%)',
    borderIdle: 'border-[#e879f9]/80',
    borderActive: 'border-[#f0abfc] shadow-[0_0_28px_rgba(232,121,249,0.68)]',
    glowShadow: '0 14px 36px -6px rgba(217, 70, 239, 0.45)',
    headerGradient:
      'linear-gradient(90deg, rgba(147,51,234,0.84) 0%, rgba(219,39,119,0.84) 52%, rgba(14,165,233,0.84) 100%)',
    titleTextClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#f0abfc] via-[#fde047] to-[#67e8f9] drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)]',
    subtitleTextClass: 'text-[#f5d0fe]',
    tileIdle:
      'border-[#e879f9]/68 border-b-[#38bdf8]/85 bg-[#200a36]/44 hover:border-[#f0abfc] hover:bg-[#38125c]/58 text-[#faf5ff]',
    tileLegal:
      'border-2 border-[#fde047] bg-[#5c3a0f]/78 cell-legal-pulse text-white',
    tileCar:
      'border-2 border-[#38bdf8] bg-[#0e3a5c]/78 cell-car-pulse text-white',
    tileBgPos:
      'border-2 border-[#38bdf8]/90 bg-[#0e3654]/74 hover:border-[#fde047] text-white',
    tileTrailTo: 'border-2 border-[#4ade80] bg-[#115e35]/76 text-white',
    tileTrailFrom:
      'border-2 border-dashed border-[#38bdf8]/90 bg-[#0f344f]/62 text-[#f3f5fa]',
    tileSelected: 'border-2 border-[#f0abfc] bg-[#3f165c]/76 text-white',
    coordTextClass: 'text-[#67e8f9]',
    accentBarGradient:
      'linear-gradient(90deg, #e879f9 0%, #fde047 50%, #38bdf8 100%)',
  },
};

export function BoardSideBackdrop({ side }: { side: Side }) {
  if (side === 'North') {
    // Barrio Fiesta, Colorful Stucco Murals, Neon Taco/Barrio Signs & Slammed Lowrider
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 400 340"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="northSky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7c2d12" />
            <stop offset="32%" stopColor="#db2777" />
            <stop offset="68%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
          <radialGradient id="northSunGlow" cx="78%" cy="28%" r="36%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="1" />
            <stop offset="45%" stopColor="#fb923c" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="400" height="340" fill="url(#northSky)" />
        <circle cx="315" cy="96" r="110" fill="url(#northSunGlow)" />
        <circle cx="315" cy="92" r="32" fill="#fef08a" fillOpacity="0.88" />

        {/* Colorful Barrio Papel Picado Fiesta Flags */}
        <path
          d="M0,74 Q100,98 200,76 T400,78"
          fill="none"
          stroke="#fef08a"
          strokeWidth="1.8"
          strokeOpacity="0.9"
        />
        {[
          { x: 14, y: 77, c: '#22c55e' },
          { x: 46, y: 84, c: '#f8fafc' },
          { x: 78, y: 87, c: '#ef4444' },
          { x: 110, y: 87, c: '#facc15' },
          { x: 142, y: 83, c: '#ec4899' },
          { x: 174, y: 78, c: '#06b6d4' },
          { x: 208, y: 75, c: '#22c55e' },
          { x: 240, y: 73, c: '#ef4444' },
          { x: 272, y: 74, c: '#fde047' },
          { x: 304, y: 76, c: '#38bdf8' },
          { x: 336, y: 78, c: '#ec4899' },
          { x: 368, y: 79, c: '#22c55e' },
        ].map((f, i) => (
          <g key={i}>
            <polygon
              points={`${f.x},${f.y} ${f.x + 24},${f.y} ${f.x + 12},${f.y + 20}`}
              fill={f.c}
              fillOpacity="0.92"
              stroke="#111"
              strokeOpacity="0.3"
              strokeWidth="0.7"
            />
            <circle cx={f.x + 12} cy={f.y + 7} r="2.2" fill="#1e0b16" fillOpacity="0.5" />
          </g>
        ))}

        {/* Colorful Barrio Storefronts & Painted Stucco Buildings */}
        <rect x="0" y="176" width="66" height="124" fill="#b91c1c" />
        <rect x="0" y="176" width="66" height="12" fill="#fbbf24" />
        <polygon points="66,184 96,154 126,184 126,300 66,300" fill="#0d9488" />
        <rect x="128" y="198" width="64" height="102" fill="#c2410c" />
        {/* Mission Bell Tower */}
        <rect x="194" y="142" width="44" height="158" fill="#7e22ce" />
        <path d="M194,142 Q216,114 238,142 Z" fill="#f59e0b" />
        <circle cx="216" cy="160" r="8" fill="#fef08a" />
        <rect x="242" y="182" width="76" height="118" fill="#be185d" />
        <rect x="320" y="168" width="80" height="132" fill="#15803d" />

        {/* Colorful Street Mural Stripes & Awnings */}
        <rect x="6" y="218" width="54" height="10" rx="2" fill="#22c55e" />
        <rect x="246" y="216" width="68" height="11" rx="2" fill="#fde047" />
        <path d="M132,232 Q160,220 188,232 L188,244 L132,244 Z" fill="#38bdf8" />

        {/* Glowing Barrio Neon Signs */}
        <g className="street-neon-flicker">
          <rect x="10" y="194" width="46" height="16" rx="3" fill="#140710" stroke="#fde047" strokeWidth="1.8" />
          <text x="33" y="205" textAnchor="middle" fill="#fde047" fontSize="9" fontWeight="900" fontFamily="monospace">
            BARRIO
          </text>
          <rect x="254" y="192" width="50" height="16" rx="3" fill="#140710" stroke="#4ade80" strokeWidth="1.8" />
          <text x="279" y="203" textAnchor="middle" fill="#4ade80" fontSize="9" fontWeight="900" fontFamily="monospace">
            TACOS
          </text>
        </g>

        {/* Warm Storefront Windows */}
        <g fill="#fef08a" fillOpacity="0.9">
          <rect x="14" y="242" width="14" height="20" rx="2" />
          <rect x="38" y="242" width="14" height="20" rx="2" />
          <rect x="82" y="200" width="14" height="18" rx="2" />
          <rect x="102" y="200" width="14" height="18" rx="2" />
          <rect x="144" y="252" width="16" height="18" rx="2" />
          <rect x="260" y="242" width="16" height="22" rx="2" />
          <rect x="284" y="242" width="16" height="22" rx="2" />
          <rect x="338" y="196" width="16" height="20" rx="2" />
          <rect x="366" y="196" width="16" height="20" rx="2" />
        </g>

        {/* Saguaro Cactus Silhouette */}
        <g fill="#14532d">
          <rect x="346" y="220" width="9" height="68" rx="4.5" />
          <path d="M346,248 L334,248 Q330,248 330,241 L330,230 L336,230 L336,242 L346,242 Z" />
          <path d="M355,238 L366,238 Q370,238 370,231 L370,222 L364,222 L364,232 L355,232 Z" />
        </g>

        {/* Asphalt Boulevard Street & Yellow Double Stripes */}
        <rect x="0" y="286" width="400" height="54" fill="#18121e" />
        <rect x="0" y="284" width="400" height="4" fill="#f97316" fillOpacity="0.85" />
        <line x1="0" y1="312" x2="400" y2="312" stroke="#facc15" strokeWidth="2.5" strokeDasharray="18 12" />

        {/* Parked Candy-Red Lowrider Silhouette with Cyan Underglow */}
        <ellipse cx="142" cy="306" rx="46" ry="6" fill="#22d3ee" fillOpacity="0.7" />
        <path d="M98,298 L108,284 L132,282 L148,274 L176,274 L190,285 L196,298 Z" fill="#dc2626" stroke="#fde047" strokeWidth="1.4" />
        <rect x="136" y="277" width="34" height="7" rx="2" fill="#38bdf8" fillOpacity="0.75" />
        <circle cx="116" cy="299" r="7" fill="#111827" stroke="#fde047" strokeWidth="2" />
        <circle cx="176" cy="299" r="7" fill="#111827" stroke="#fde047" strokeWidth="2" />
      </svg>
    );
  }

  if (side === 'East') {
    // High-Roller Electric Downtown Skyline, Casino/VIP Neon, Golden Bridge & Stretch Limo
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 400 340"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="eastSky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="38%" stopColor="#312e81" />
            <stop offset="72%" stopColor="#6d28d9" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <radialGradient id="eastCityGlow" cx="50%" cy="68%" r="52%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#ec4899" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="400" height="340" fill="url(#eastSky)" />
        <rect width="400" height="340" fill="url(#eastCityGlow)" />

        {/* Skybeams / Searchlights */}
        <polygon points="75,300 20,0 56,0" fill="#fde047" fillOpacity="0.14" />
        <polygon points="300,300 345,0 385,0" fill="#38bdf8" fillOpacity="0.14" />

        {/* Twinkling Stars */}
        {[
          [32, 34], [95, 22], [150, 46], [220, 26], [285, 38], [355, 24], [60, 62], [330, 66],
        ].map(([x, y], idx) => (
          <circle key={idx} cx={x} cy={y} r="1.8" fill="#fef08a" fillOpacity="0.9" />
        ))}

        {/* Golden Suspension Bridge Cables */}
        <path
          d="M0,185 Q90,235 160,160 Q255,235 400,170"
          fill="none"
          stroke="#fde047"
          strokeWidth="2.2"
          strokeOpacity="0.8"
        />

        {/* Neon-Trimmed High-Rise Skyscrapers */}
        <g>
          <rect x="6" y="132" width="42" height="168" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="1.2" />
          <rect x="54" y="96" width="52" height="204" fill="#172554" stroke="#fbbf24" strokeWidth="1.5" />
          <polygon points="80,58 86,96 74,96" fill="#fde047" />
          <rect x="112" y="148" width="48" height="152" fill="#311042" stroke="#f472b6" strokeWidth="1.3" />
          <rect x="166" y="80" width="58" height="220" fill="#0f172a" stroke="#fde047" strokeWidth="1.8" />
          <rect x="186" y="56" width="18" height="24" fill="#f59e0b" />
          <rect x="230" y="120" width="52" height="180" fill="#1e1b4b" stroke="#34d399" strokeWidth="1.3" />
          <rect x="288" y="92" width="56" height="208" fill="#2e1065" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="350" y="136" width="50" height="164" fill="#1e293b" stroke="#fb7185" strokeWidth="1.3" />
        </g>

        {/* Glowing Penthouse Neon Signs */}
        <g className="street-neon-flicker">
          <rect x="172" y="90" width="46" height="16" rx="3" fill="#090d16" stroke="#fde047" strokeWidth="1.8" />
          <text x="195" y="101" textAnchor="middle" fill="#fde047" fontSize="9.5" fontWeight="900" fontFamily="monospace">
            VIP $$$
          </text>
          <rect x="294" y="104" width="44" height="15" rx="3" fill="#090d16" stroke="#f472b6" strokeWidth="1.8" />
          <text x="316" y="114.5" textAnchor="middle" fill="#f472b6" fontSize="8.5" fontWeight="900" fontFamily="monospace">
            CASINO
          </text>
        </g>

        {/* Multi-Color Lit Tower Windows */}
        <g fill="#fde047">
          <rect x="64" y="110" width="32" height="6" rx="1" />
          <rect x="64" y="124" width="13" height="8" />
          <rect x="83" y="124" width="13" height="8" />
          <rect x="176" y="116" width="16" height="8" />
          <rect x="198" y="116" width="16" height="8" />
          <rect x="176" y="134" width="16" height="8" />
          <rect x="198" y="134" width="16" height="8" />
        </g>
        <g fill="#38bdf8">
          <rect x="14" y="148" width="10" height="8" />
          <rect x="30" y="148" width="10" height="8" />
          <rect x="14" y="166" width="10" height="8" />
          <rect x="240" y="136" width="12" height="8" />
          <rect x="260" y="136" width="12" height="8" />
          <rect x="300" y="130" width="12" height="8" />
          <rect x="320" y="130" width="12" height="8" />
        </g>
        <g fill="#f472b6">
          <rect x="122" y="164" width="12" height="8" />
          <rect x="140" y="164" width="12" height="8" />
          <rect x="360" y="152" width="12" height="8" />
          <rect x="378" y="152" width="12" height="8" />
        </g>

        {/* Wet Downtown Neon Street & Stretch Limo */}
        <rect x="0" y="286" width="400" height="54" fill="#0d1024" />
        <rect x="0" y="284" width="400" height="4" fill="#fbbf24" />
        <line x1="0" y1="312" x2="400" y2="312" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="18 12" />
        <ellipse cx="265" cy="306" rx="64" ry="6" fill="#fbbf24" fillOpacity="0.65" />
        <path d="M204,298 L214,284 L304,284 L318,298 Z" fill="#111827" stroke="#fde047" strokeWidth="1.6" />
        <rect x="224" y="287" width="52" height="6" rx="1" fill="#38bdf8" fillOpacity="0.8" />
        <circle cx="222" cy="299" r="6.5" fill="#090d16" stroke="#fde047" strokeWidth="2" />
        <circle cx="302" cy="299" r="6.5" fill="#090d16" stroke="#fde047" strokeWidth="2" />
      </svg>
    );
  }

  if (side === 'South') {
    // Brick Hood Projects, Graffiti Splashes, Passing Graffiti Train, Bodega Neon & Crosswalk
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 400 340"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="southSky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#064e3b" />
            <stop offset="40%" stopColor="#0f766e" />
            <stop offset="76%" stopColor="#be185d" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        <rect width="400" height="340" fill="url(#southSky)" />

        {/* Colorful Brick Walk-up Buildings & Projects */}
        <rect x="0" y="156" width="76" height="144" fill="#991b1b" stroke="#fb7185" strokeWidth="1" />
        <rect x="80" y="134" width="84" height="166" fill="#0f766e" stroke="#34d399" strokeWidth="1" />
        <rect x="168" y="164" width="74" height="136" fill="#b45309" stroke="#fde047" strokeWidth="1" />
        <rect x="246" y="140" width="84" height="160" fill="#881337" stroke="#f472b6" strokeWidth="1" />
        <rect x="334" y="158" width="66" height="142" fill="#065f46" stroke="#6ee7b7" strokeWidth="1" />

        {/* Elevated Subway Trestle + Moving Graffiti-Painted Subway Car */}
        <rect x="0" y="116" width="400" height="8" fill="#111827" />
        {[35, 115, 195, 275, 355].map((x) => (
          <rect key={x} x={x} y="124" width="7" height="176" fill="#111827" fillOpacity="0.82" />
        ))}
        <g className="street-train-glide">
          <rect x="0" y="96" width="136" height="20" rx="4" fill="#e2e8f0" stroke="#111827" strokeWidth="1.5" />
          <path d="M6,108 Q26,99 44,108 T84,106 T126,109" fill="none" stroke="#ec4899" strokeWidth="4" />
          <path d="M18,112 Q52,102 92,112" fill="none" stroke="#22c55e" strokeWidth="3.5" />
          <rect x="10" y="100" width="16" height="8" rx="1" fill="#fde047" />
          <rect x="36" y="100" width="16" height="8" rx="1" fill="#38bdf8" />
          <rect x="64" y="100" width="16" height="8" rx="1" fill="#fde047" />
          <rect x="92" y="100" width="16" height="8" rx="1" fill="#38bdf8" />
        </g>

        {/* Glowing Bodega & Pawn Shop Neon Signs */}
        <g className="street-neon-flicker">
          <rect x="10" y="172" width="54" height="16" rx="3" fill="#09110e" stroke="#4ade80" strokeWidth="1.8" />
          <text x="37" y="183" textAnchor="middle" fill="#4ade80" fontSize="8.5" fontWeight="900" fontFamily="monospace">
            24H OPEN
          </text>
          <rect x="258" y="158" width="58" height="16" rx="3" fill="#180814" stroke="#fde047" strokeWidth="1.8" />
          <text x="287" y="169" textAnchor="middle" fill="#fde047" fontSize="8.5" fontWeight="900" fontFamily="monospace">
            PAWN $$$
          </text>
        </g>

        {/* Storefront Neon Windows */}
        <g fill="#6ee7b7">
          <rect x="14" y="200" width="18" height="15" rx="2" />
          <rect x="42" y="200" width="18" height="15" rx="2" />
          <rect x="96" y="154" width="20" height="16" rx="2" />
          <rect x="130" y="154" width="20" height="16" rx="2" />
        </g>
        <g fill="#fda4af">
          <rect x="184" y="186" width="18" height="15" rx="2" />
          <rect x="210" y="186" width="18" height="15" rx="2" />
          <rect x="262" y="186" width="20" height="16" rx="2" />
          <rect x="294" y="186" width="20" height="16" rx="2" />
        </g>

        {/* Colorful Graffiti Paint Splashes along the Lower Brick Wall */}
        <path d="M12,262 Q34,242 58,266 T108,260" fill="none" stroke="#22c55e" strokeWidth="6" strokeLinecap="round" />
        <path d="M22,270 Q54,254 88,272" fill="none" stroke="#fde047" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M250,264 Q282,246 314,268 T378,258" fill="none" stroke="#ec4899" strokeWidth="6" strokeLinecap="round" />
        <path d="M266,272 Q302,256 346,272" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />

        {/* Street Basketball Hoop + Fire Hydrant */}
        <line x1="194" y1="224" x2="194" y2="288" stroke="#e2e8f0" strokeWidth="3" />
        <rect x="182" y="216" width="24" height="16" rx="2" fill="#f8fafc" stroke="#ef4444" strokeWidth="2" />
        <line x1="188" y1="228" x2="200" y2="228" stroke="#f97316" strokeWidth="2.5" />
        <rect x="360" y="268" width="9" height="18" rx="3" fill="#ef4444" stroke="#fde047" strokeWidth="1" />

        {/* Asphalt Hood Street & Bold White Crosswalk */}
        <rect x="0" y="286" width="400" height="54" fill="#11181c" />
        <rect x="0" y="284" width="400" height="4" fill="#34d399" />
        {[24, 62, 100, 138, 176].map((x) => (
          <rect key={x} x={x} y="296" width="22" height="32" rx="2" fill="#f8fafc" fillOpacity="0.45" />
        ))}
        <line x1="215" y1="312" x2="400" y2="312" stroke="#facc15" strokeWidth="2.5" strokeDasharray="16 12" />
      </svg>
    );
  }

  // West Side: Electric Purple/Hot Pink Sunset, Palm Trees, BLVD Neon & Hydraulics Lowrider
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 340"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="westSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4c1d95" />
          <stop offset="35%" stopColor="#db2777" />
          <stop offset="68%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id="westOrb" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="48%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>

      <rect width="400" height="340" fill="url(#westSky)" />

      {/* Giant Striped Retro West Coast Sunset Orb */}
      <circle cx="205" cy="128" r="76" fill="url(#westOrb)" />
      <rect x="115" y="136" width="180" height="4" fill="#9d174d" fillOpacity="0.7" />
      <rect x="115" y="148" width="180" height="6" fill="#701a75" fillOpacity="0.8" />
      <rect x="115" y="162" width="180" height="8" fill="#4c1d95" fillOpacity="0.9" />

      {/* Neon Strip Shops along the Boulevard */}
      <rect x="0" y="196" width="84" height="90" fill="#3b0764" stroke="#e879f9" strokeWidth="1.2" />
      <rect x="90" y="206" width="82" height="80" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="1.2" />
      <rect x="228" y="202" width="86" height="84" fill="#500724" stroke="#fb7185" strokeWidth="1.2" />
      <rect x="320" y="192" width="80" height="94" fill="#0c4a6e" stroke="#67e8f9" strokeWidth="1.2" />

      {/* Neon BLVD Signs */}
      <g className="street-neon-flicker">
        <rect x="12" y="208" width="58" height="16" rx="3" fill="#170626" stroke="#f0abfc" strokeWidth="1.8" />
        <text x="41" y="219" textAnchor="middle" fill="#f0abfc" fontSize="8.5" fontWeight="900" fontFamily="monospace">
          WC BLVD
        </text>
        <rect x="242" y="214" width="58" height="16" rx="3" fill="#1a0518" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="271" y="225" textAnchor="middle" fill="#38bdf8" fontSize="8.5" fontWeight="900" fontFamily="monospace">
          LIQUOR
        </text>
      </g>

      {/* Storefront Neon Windows */}
      <g fill="#fde047">
        <rect x="14" y="236" width="20" height="22" rx="2" />
        <rect x="46" y="236" width="20" height="22" rx="2" />
        <rect x="104" y="226" width="20" height="22" rx="2" />
        <rect x="136" y="226" width="20" height="22" rx="2" />
      </g>
      <g fill="#67e8f9">
        <rect x="244" y="240" width="20" height="22" rx="2" />
        <rect x="276" y="240" width="20" height="22" rx="2" />
        <rect x="334" y="218" width="20" height="22" rx="2" />
        <rect x="364" y="218" width="20" height="22" rx="2" />
      </g>

      {/* Tall California Palm Tree Silhouettes */}
      <g fill="#1a0630">
        <path d="M54,296 Q62,200 68,124 L76,124 Q70,200 64,296 Z" />
        <path d="M72,126 Q38,100 16,126 Q42,116 72,126 Z" />
        <path d="M72,126 Q48,84 26,96 Q52,100 72,126 Z" />
        <path d="M72,126 Q88,84 118,98 Q94,104 72,126 Z" />
        <path d="M72,126 Q102,102 124,132 Q98,118 72,126 Z" />

        <path d="M332,296 Q324,195 316,108 L324,108 Q332,195 342,296 Z" />
        <path d="M320,110 Q286,84 262,110 Q290,100 320,110 Z" />
        <path d="M320,110 Q300,68 278,80 Q302,84 320,110 Z" />
        <path d="M320,110 Q340,68 368,82 Q342,86 320,110 Z" />
        <path d="M320,110 Q354,86 376,116 Q350,100 320,110 Z" />
      </g>

      {/* West Coast Neon Asphalt Strip & Hydraulic Lowrider */}
      <rect x="0" y="286" width="400" height="54" fill="#170a2c" />
      <rect x="0" y="284" width="400" height="4" fill="#38bdf8" />
      <line x1="0" y1="312" x2="400" y2="312" stroke="#f0abfc" strokeWidth="2.5" strokeDasharray="18 12" />
      <ellipse cx="195" cy="306" rx="48" ry="6" fill="#ec4899" fillOpacity="0.75" />
      <path d="M148,298 L160,283 L184,282 L198,274 L224,274 L236,285 L242,298 Z" fill="#9333ea" stroke="#fde047" strokeWidth="1.5" />
      <rect x="186" y="277" width="32" height="7" rx="2" fill="#67e8f9" fillOpacity="0.82" />
      <circle cx="166" cy="299" r="7" fill="#0f172a" stroke="#fde047" strokeWidth="2" />
      <circle cx="224" cy="299" r="7" fill="#0f172a" stroke="#fde047" strokeWidth="2" />
    </svg>
  );
}

/**
 * Animated street debris layer (blowing newspapers/flyers, stray dollar/paper scraps,
 * swirling corner bag, and rolling hood tumbleweeds) drifting across each district.
 */
export function StreetAmbientLayer({ side }: { side: Side }) {
  const delayBySide: Record<Side, { p1: string; p2: string; tw: string; bag: string }> = {
    North: { p1: '-2s', p2: '-8s', tw: '-3s', bag: '-11s' },
    East: { p1: '-6s', p2: '-1s', tw: '-10s', bag: '-5s' },
    South: { p1: '-4s', p2: '-12s', tw: '-7s', bag: '-2s' },
    West: { p1: '-9s', p2: '-4s', tw: '-14s', bag: '-8s' },
  };
  const d = delayBySide[side];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[14px]"
    >
      {/* Crumpled street newspaper / flyer blowing left-to-right across mid-block */}
      <div
        className="street-paper-fly absolute left-0 top-[46%] w-7"
        style={{ animationDelay: d.p1 }}
      >
        <svg viewBox="0 0 32 24" className="h-5 w-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
          <polygon points="3,6 24,2 29,15 11,21 2,14" fill="#f8fafc" fillOpacity="0.92" stroke="#94a3b8" strokeWidth="1" />
          <line x1="8" y1="8" x2="21" y2="6" stroke="#334155" strokeWidth="1.5" />
          <line x1="9" y1="12" x2="22" y2="10" stroke="#64748b" strokeWidth="1.2" />
          <line x1="11" y1="16" x2="18" y2="15" stroke="#ef4444" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Stray green paper / corner flyer fluttering right-to-left */}
      <div
        className="street-paper-fly-reverse absolute left-0 top-[72%] w-6"
        style={{ animationDelay: d.p2 }}
      >
        <svg viewBox="0 0 28 18" className="h-4 w-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
          <path d="M2,5 Q14,1 26,6 L23,15 Q12,11 4,16 Z" fill="#86efac" fillOpacity="0.9" stroke="#15803d" strokeWidth="1" />
          <circle cx="14" cy="8.5" r="2.5" fill="#166534" fillOpacity="0.7" />
        </svg>
      </div>

      {/* Swirling windblown street corner plastic bag */}
      <div
        className="street-bag-drift absolute left-0 top-[28%] w-7"
        style={{ animationDelay: d.bag }}
      >
        <svg viewBox="0 0 28 28" className="h-6 w-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
          <path
            d="M8,6 Q11,2 14,6 Q17,2 20,6 L24,20 Q14,25 4,20 Z"
            fill="#e2e8f0"
            fillOpacity="0.6"
            stroke="#f8fafc"
            strokeOpacity="0.85"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Rolling & bouncing hood tumbleweed along the bottom asphalt curb */}
      <div
        className="street-tumbleweed-roll absolute bottom-2 left-0 w-7"
        style={{ animationDelay: d.tw }}
      >
        <svg viewBox="0 0 32 32" className="h-7 w-7 drop-shadow-[0_3px_5px_rgba(0,0,0,0.75)]">
          <circle cx="16" cy="16" r="12" fill="none" stroke="#d97706" strokeWidth="1.8" strokeDasharray="4 2" />
          <circle cx="16" cy="16" r="8" fill="none" stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="3 2" />
          <path d="M6,14 Q16,4 26,16 M7,20 Q16,28 25,12 M12,5 Q20,16 11,27 M21,6 Q11,16 22,26" fill="none" stroke="#b45309" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
