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
    districtTag: 'Barrio District',
    containerGradient:
      'linear-gradient(155deg, #4b1116 0%, #7a1c19 36%, #3f1627 74%, #1f1021 100%)',
    borderIdle: 'border-[#fb923c]/55',
    borderActive: 'border-[#fde047] shadow-[0_0_26px_rgba(251,146,60,0.42)]',
    glowShadow: '0 14px 34px -8px rgba(220, 38, 38, 0.38)',
    headerGradient:
      'linear-gradient(90deg, rgba(22,163,74,0.28) 0%, rgba(220,38,38,0.34) 50%, rgba(245,158,11,0.28) 100%)',
    titleTextClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#fef08a] via-[#ffffff] to-[#fca5a5] drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]',
    subtitleTextClass: 'text-[#fed7aa]',
    tileIdle:
      'border-[#fb923c]/35 border-b-[#9a3412]/70 bg-[#261116]/78 hover:border-[#fbbf24] hover:bg-[#38161c]/85 text-[#fff7ed]',
    tileLegal:
      'border-2 border-[#fde047] bg-[#4a2e10]/90 cell-legal-pulse text-white',
    tileCar:
      'border-2 border-[#38bdf8] bg-[#133247]/90 cell-car-pulse text-white',
    tileBgPos:
      'border-2 border-[#38bdf8]/80 bg-[#142d40]/86 hover:border-[#fde047] text-white',
    tileTrailTo: 'border-2 border-[#4ade80] bg-[#14472a]/85 text-white',
    tileTrailFrom:
      'border-2 border-dashed border-[#38bdf8]/85 bg-[#123045]/75 text-[#f3f5fa]',
    tileSelected: 'border-2 border-[#fde047] bg-[#3b2514]/88 text-white',
    coordTextClass: 'text-[#fed7aa]',
    accentBarGradient:
      'linear-gradient(90deg, #16a34a 0%, #f8fafc 50%, #dc2626 100%)',
  },
  East: {
    sideTitle: 'EAST SIDE',
    districtTag: 'High-Roller Skyline',
    containerGradient:
      'linear-gradient(155deg, #171e4c 0%, #272156 42%, #3a2716 82%, #1d1524 100%)',
    borderIdle: 'border-[#fbbf24]/50',
    borderActive: 'border-[#fde047] shadow-[0_0_26px_rgba(251,191,36,0.42)]',
    glowShadow: '0 14px 34px -8px rgba(245, 158, 11, 0.34)',
    headerGradient:
      'linear-gradient(90deg, rgba(59,130,246,0.28) 0%, rgba(245,158,11,0.34) 55%, rgba(250,204,21,0.24) 100%)',
    titleTextClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#fef08a] via-[#fbbf24] to-[#93c5fd] drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]',
    subtitleTextClass: 'text-[#fde68a]',
    tileIdle:
      'border-[#fbbf24]/32 border-b-[#92400e]/65 bg-[#161a36]/80 hover:border-[#fde047] hover:bg-[#22274d]/86 text-[#fefce8]',
    tileLegal:
      'border-2 border-[#fde047] bg-[#45310f]/90 cell-legal-pulse text-white',
    tileCar:
      'border-2 border-[#38bdf8] bg-[#133247]/90 cell-car-pulse text-white',
    tileBgPos:
      'border-2 border-[#38bdf8]/80 bg-[#142d40]/86 hover:border-[#fde047] text-white',
    tileTrailTo: 'border-2 border-[#4ade80] bg-[#14472a]/85 text-white',
    tileTrailFrom:
      'border-2 border-dashed border-[#38bdf8]/85 bg-[#123045]/75 text-[#f3f5fa]',
    tileSelected: 'border-2 border-[#38bdf8] bg-[#1b2c4e]/88 text-white',
    coordTextClass: 'text-[#fde68a]',
    accentBarGradient:
      'linear-gradient(90deg, #3b82f6 0%, #fbbf24 55%, #f59e0b 100%)',
  },
  South: {
    sideTitle: 'SOUTH SIDE',
    districtTag: 'The Bricks Hood',
    containerGradient:
      'linear-gradient(155deg, #0b3328 0%, #124438 42%, #29182c 80%, #171222 100%)',
    borderIdle: 'border-[#34d399]/50',
    borderActive: 'border-[#6ee7b7] shadow-[0_0_26px_rgba(52,211,153,0.42)]',
    glowShadow: '0 14px 34px -8px rgba(16, 185, 129, 0.34)',
    headerGradient:
      'linear-gradient(90deg, rgba(16,185,129,0.3) 0%, rgba(244,63,94,0.28) 55%, rgba(251,191,36,0.22) 100%)',
    titleTextClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#6ee7b7] via-[#ecfdf5] to-[#fda4af] drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]',
    subtitleTextClass: 'text-[#a7f3d0]',
    tileIdle:
      'border-[#34d399]/32 border-b-[#065f46]/70 bg-[#0e2a23]/80 hover:border-[#6ee7b7] hover:bg-[#143b31]/86 text-[#ecfdf5]',
    tileLegal:
      'border-2 border-[#fde047] bg-[#363310]/90 cell-legal-pulse text-white',
    tileCar:
      'border-2 border-[#38bdf8] bg-[#133247]/90 cell-car-pulse text-white',
    tileBgPos:
      'border-2 border-[#38bdf8]/80 bg-[#142d40]/86 hover:border-[#fde047] text-white',
    tileTrailTo: 'border-2 border-[#4ade80] bg-[#14472a]/85 text-white',
    tileTrailFrom:
      'border-2 border-dashed border-[#38bdf8]/85 bg-[#123045]/75 text-[#f3f5fa]',
    tileSelected: 'border-2 border-[#6ee7b7] bg-[#143d33]/88 text-white',
    coordTextClass: 'text-[#a7f3d0]',
    accentBarGradient:
      'linear-gradient(90deg, #10b981 0%, #fbbf24 52%, #f43f5e 100%)',
  },
  West: {
    sideTitle: 'WEST SIDE',
    districtTag: 'West Coast Blvd',
    containerGradient:
      'linear-gradient(155deg, #3c1052 0%, #5e1a58 38%, #281b54 74%, #112244 100%)',
    borderIdle: 'border-[#c084fc]/52',
    borderActive: 'border-[#f0abfc] shadow-[0_0_26px_rgba(192,132,252,0.44)]',
    glowShadow: '0 14px 34px -8px rgba(168, 85, 247, 0.38)',
    headerGradient:
      'linear-gradient(90deg, rgba(168,85,247,0.32) 0%, rgba(236,72,153,0.32) 55%, rgba(56,189,248,0.28) 100%)',
    titleTextClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#f0abfc] via-[#fde047] to-[#7dd3fc] drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]',
    subtitleTextClass: 'text-[#e9d5ff]',
    tileIdle:
      'border-[#c084fc]/35 border-b-[#6b21a8]/70 bg-[#251138]/78 hover:border-[#f0abfc] hover:bg-[#351850]/85 text-[#faf5ff]',
    tileLegal:
      'border-2 border-[#fde047] bg-[#452f14]/90 cell-legal-pulse text-white',
    tileCar:
      'border-2 border-[#38bdf8] bg-[#133247]/90 cell-car-pulse text-white',
    tileBgPos:
      'border-2 border-[#38bdf8]/80 bg-[#142d40]/86 hover:border-[#fde047] text-white',
    tileTrailTo: 'border-2 border-[#4ade80] bg-[#14472a]/85 text-white',
    tileTrailFrom:
      'border-2 border-dashed border-[#38bdf8]/85 bg-[#123045]/75 text-[#f3f5fa]',
    tileSelected: 'border-2 border-[#f0abfc] bg-[#36194d]/88 text-white',
    coordTextClass: 'text-[#e9d5ff]',
    accentBarGradient:
      'linear-gradient(90deg, #a855f7 0%, #ec4899 52%, #38bdf8 100%)',
  },
};

export function BoardSideBackdrop({ side }: { side: Side }) {
  if (side === 'North') {
    // Mexican Barrio / Fiesta Skyline Backdrop
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 400 320"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <defs>
          <radialGradient id="northSun" cx="80%" cy="22%" r="36%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#f97316" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="322" cy="70" r="95" fill="url(#northSun)" />
        <circle cx="322" cy="68" r="28" fill="#fef08a" fillOpacity="0.42" />

        {/* Fiesta Papel Picado Bunting */}
        <path
          d="M0,18 Q100,40 200,20 T400,22"
          fill="none"
          stroke="#fde047"
          strokeWidth="1.5"
          strokeOpacity="0.55"
        />
        {[
          { x: 18, y: 21, c: '#22c55e' },
          { x: 48, y: 27, c: '#f8fafc' },
          { x: 78, y: 31, c: '#ef4444' },
          { x: 108, y: 31, c: '#facc15' },
          { x: 138, y: 28, c: '#22c55e' },
          { x: 168, y: 23, c: '#f8fafc' },
          { x: 205, y: 19, c: '#ef4444' },
          { x: 235, y: 17, c: '#facc15' },
          { x: 265, y: 18, c: '#22c55e' },
          { x: 295, y: 20, c: '#f8fafc' },
          { x: 325, y: 22, c: '#ef4444' },
          { x: 355, y: 23, c: '#facc15' },
        ].map((f, i) => (
          <polygon
            key={i}
            points={`${f.x},${f.y} ${f.x + 22},${f.y} ${f.x + 11},${f.y + 18}`}
            fill={f.c}
            fillOpacity="0.65"
          />
        ))}

        {/* Distant Barrio Hills & Mission Bell Tower */}
        <path
          d="M0,255 Q95,215 190,248 T400,235 L400,320 L0,320 Z"
          fill="#2d0c12"
          fillOpacity="0.65"
        />
        <g fill="#1c080d" fillOpacity="0.82">
          {/* Adobe & Barrio rooftops */}
          <rect x="0" y="218" width="54" height="102" rx="2" />
          <path d="M54,230 L78,205 L102,230 L102,320 L54,320 Z" />
          <rect x="108" y="240" width="66" height="80" />
          {/* Mission Arch Tower */}
          <rect x="180" y="184" width="38" height="136" />
          <path d="M180,184 Q199,162 218,184 Z" />
          <circle cx="199" cy="198" r="6" fill="#fbbf24" fillOpacity="0.65" />
          <rect x="224" y="226" width="64" height="94" />
          <rect x="294" y="210" width="50" height="110" />
          <rect x="350" y="232" width="50" height="88" />
        </g>

        {/* Saguaro Silhouette */}
        <g fill="#132a18" fillOpacity="0.82">
          <rect x="336" y="186" width="7" height="58" rx="3.5" />
          <path d="M336,214 L326,214 Q323,214 323,208 L323,198 L328,198 L328,209 L336,209 Z" />
          <path d="M343,206 L352,206 Q355,206 355,200 L355,192 L350,192 L350,201 L343,201 Z" />
        </g>

        {/* Warm Barrio Window Lights */}
        <g fill="#fbbf24" fillOpacity="0.55">
          <rect x="14" y="236" width="9" height="12" rx="1" />
          <rect x="31" y="236" width="9" height="12" rx="1" />
          <rect x="122" y="254" width="11" height="14" rx="1" />
          <rect x="145" y="254" width="11" height="14" rx="1" />
          <rect x="242" y="242" width="12" height="14" rx="1" />
          <rect x="308" y="228" width="10" height="13" rx="1" />
        </g>
      </svg>
    );
  }

  if (side === 'East') {
    // High-Roller Downtown Penthouse Skyline Backdrop
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 400 320"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <defs>
          <radialGradient id="eastGlow" cx="50%" cy="68%" r="55%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.5" />
            <stop offset="65%" stopColor="#3b82f6" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="400" height="320" fill="url(#eastGlow)" />

        {/* Bridge Cables */}
        <path
          d="M0,185 Q90,235 160,165 Q240,235 400,175"
          fill="none"
          stroke="#fde047"
          strokeWidth="1.4"
          strokeOpacity="0.4"
        />

        {/* High-rise Skyscrapers */}
        <g fill="#0c1026" fillOpacity="0.86">
          <rect x="8" y="135" width="38" height="185" />
          <rect x="52" y="102" width="46" height="218" />
          <polygon points="75,68 79,102 71,102" fill="#fde047" fillOpacity="0.7" />
          <rect x="106" y="148" width="44" height="172" />
          <rect x="158" y="84" width="52" height="236" />
          <rect x="178" y="64" width="12" height="20" />
          <rect x="218" y="124" width="48" height="196" />
          <rect x="274" y="96" width="54" height="224" />
          <rect x="336" y="140" width="56" height="180" />
        </g>

        {/* Golden Penthouse & Office Lights */}
        <g fill="#fde047" fillOpacity="0.58">
          <rect x="60" y="114" width="28" height="5" rx="1" />
          <rect x="60" y="126" width="12" height="6" />
          <rect x="78" y="126" width="12" height="6" />
          <rect x="167" y="96" width="34" height="6" rx="1" />
          <rect x="167" y="112" width="14" height="7" />
          <rect x="187" y="112" width="14" height="7" />
          <rect x="167" y="128" width="14" height="7" />
          <rect x="284" y="108" width="32" height="5" rx="1" />
          <rect x="284" y="122" width="12" height="7" />
          <rect x="304" y="122" width="12" height="7" />
          <rect x="228" y="138" width="11" height="7" />
          <rect x="348" y="156" width="14" height="7" />
        </g>
      </svg>
    );
  }

  if (side === 'South') {
    // Brick Hood & Streetlamps Backdrop
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 400 320"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <defs>
          <radialGradient id="southLamp1" cx="25%" cy="52%" r="32%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="southLamp2" cx="76%" cy="48%" r="32%">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="100" cy="166" r="110" fill="url(#southLamp1)" />
        <circle cx="305" cy="154" r="110" fill="url(#southLamp2)" />

        {/* Elevated Train Trestle */}
        <rect x="0" y="126" width="400" height="7" fill="#081c17" fillOpacity="0.72" />
        {[40, 120, 200, 280, 360].map((x) => (
          <rect key={x} x={x} y="133" width="6" height="187" fill="#081c17" fillOpacity="0.6" />
        ))}

        {/* Brick Walk-up Buildings */}
        <g fill="#0c221c" fillOpacity="0.88">
          <rect x="0" y="162" width="76" height="158" />
          <rect x="82" y="142" width="84" height="178" />
          <rect x="172" y="170" width="70" height="150" />
          <rect x="248" y="148" width="82" height="172" />
          <rect x="336" y="166" width="64" height="154" />
        </g>

        {/* Warm Storefront & Apartment Neon Windows */}
        <g fill="#6ee7b7" fillOpacity="0.48">
          <rect x="14" y="182" width="18" height="12" rx="1" />
          <rect x="42" y="182" width="18" height="12" rx="1" />
          <rect x="98" y="162" width="20" height="14" rx="1" />
          <rect x="132" y="162" width="20" height="14" rx="1" />
        </g>
        <g fill="#fda4af" fillOpacity="0.52">
          <rect x="188" y="188" width="16" height="12" rx="1" />
          <rect x="266" y="168" width="20" height="14" rx="1" />
          <rect x="298" y="168" width="20" height="14" rx="1" />
          <rect x="352" y="184" width="18" height="12" rx="1" />
        </g>
      </svg>
    );
  }

  // West Side: Retro Sunset & California Palm Boulevard
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 320"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
    >
      <defs>
        <linearGradient id="westOrb" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="50%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>

      {/* Iconic West Coast Striped Sunset Orb */}
      <circle cx="205" cy="118" r="68" fill="url(#westOrb)" fillOpacity="0.65" />
      <rect x="120" y="128" width="170" height="4" fill="#3c1052" fillOpacity="0.65" />
      <rect x="120" y="140" width="170" height="6" fill="#3c1052" fillOpacity="0.72" />
      <rect x="120" y="154" width="170" height="8" fill="#3c1052" fillOpacity="0.8" />

      {/* Boulevard Horizon */}
      <path d="M0,210 L400,210 L400,320 L0,320 Z" fill="#170a28" fillOpacity="0.76" />

      {/* Left & Right Tall Palm Tree Silhouettes */}
      <g fill="#120720" fillOpacity="0.92">
        <path d="M52,320 Q60,215 66,134 L74,134 Q68,215 62,320 Z" />
        <path d="M70,136 Q38,112 18,136 Q42,126 70,136 Z" />
        <path d="M70,136 Q48,96 28,108 Q52,110 70,136 Z" />
        <path d="M70,136 Q84,96 112,110 Q90,114 70,136 Z" />
        <path d="M70,136 Q98,114 118,140 Q94,128 70,136 Z" />

        <path d="M332,320 Q324,205 316,118 L324,118 Q332,205 342,320 Z" />
        <path d="M320,120 Q288,96 266,120 Q292,110 320,120 Z" />
        <path d="M320,120 Q302,80 282,92 Q304,96 320,120 Z" />
        <path d="M320,120 Q338,80 364,94 Q340,98 320,120 Z" />
        <path d="M320,120 Q352,98 372,126 Q348,112 320,120 Z" />
      </g>

      {/* Boulevard Neon Accent Glow */}
      <line
        x1="0"
        y1="210"
        x2="400"
        y2="210"
        stroke="#38bdf8"
        strokeWidth="2"
        strokeOpacity="0.55"
      />
    </svg>
  );
}
