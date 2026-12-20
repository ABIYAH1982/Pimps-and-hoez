import { useId } from 'react';
import {
  CAR_PAINT_CATALOG,
  CAR_RIM_COLORS,
  CAR_TINT_CATALOG,
  CAR_TRIM_CATALOG,
} from '../game/customization';
import type { CarCustomization, RimStyleId } from '../game/customization';
import type { CrewTheme } from '../game/types';

export interface PimpMobileStyle {
  modelName: string;
  vibe: string;
  bodyTop: string;
  bodyMid: string;
  bodyDark: string;
  trimHex: string;
  windowGlow: string;
  rimHex: string;
  accentHex: string;
  silhouette: 'lowrider' | 'limo' | 'muscle' | 'caddy' | 'deville' | 'gwagon' | 'roadster' | 'exotic';
}

export const PIMP_MOBILE_STYLES: Record<CrewTheme, PimpMobileStyle> = {
  North: {
    modelName: "El Rey '64 Lowrider",
    vibe: 'Candy-apple Impala · Aztec gold Dayton wires & velvet trim',
    bodyTop: '#ff5252',
    bodyMid: '#dc2626',
    bodyDark: '#691212',
    trimHex: '#fbbf24',
    windowGlow: '#fde68a',
    rimHex: '#fcd34d',
    accentHex: '#22c55e',
    silhouette: 'lowrider',
  },
  East: {
    modelName: 'Penthouse Gold Limo',
    vibe: '24K Champagne stretch coupe · Pantheon chrome grille & gold dishes',
    bodyTop: '#fef08a',
    bodyMid: '#eab308',
    bodyDark: '#713f12',
    trimHex: '#f8fafc',
    windowGlow: '#fef9c3',
    rimHex: '#fde047',
    accentHex: '#38bdf8',
    silhouette: 'limo',
  },
  South: {
    modelName: 'Street King Super Donk',
    vibe: 'Blaze-orange muscle coupe · Chrome blower intake & deep-dish rims',
    bodyTop: '#fb923c',
    bodyMid: '#ea580c',
    bodyDark: '#6c240c',
    trimHex: '#111827',
    windowGlow: '#fed7aa',
    rimHex: '#e2e8f0',
    accentHex: '#facc15',
    silhouette: 'muscle',
  },
  West: {
    modelName: 'Midnight Caddy Eldorado',
    vibe: 'Jet-black drop-top · Long tailfins, bullhorns & whitewall rims',
    bodyTop: '#64748b',
    bodyMid: '#1e293b',
    bodyDark: '#05080f',
    trimHex: '#f8fafc',
    windowGlow: '#bae6fd',
    rimHex: '#fbbf24',
    accentHex: '#f59e0b',
    silhouette: 'caddy',
  },
  Purple: {
    modelName: 'Royal Velvet DeVille',
    vibe: 'Plum-violet luxury coupe · Velvet hardtop, crown hood & diamond rims',
    bodyTop: '#d8b4fe',
    bodyMid: '#9333ea',
    bodyDark: '#3b0764',
    trimHex: '#fde047',
    windowGlow: '#f3e8ff',
    rimHex: '#facc15',
    accentHex: '#e879f9',
    silhouette: 'deville',
  },
  Green: {
    modelName: 'Cash Stack VIP G-Wagon',
    vibe: 'Emerald-money armored SUV · $ chrome crest & gold-spoked monster rims',
    bodyTop: '#4ade80',
    bodyMid: '#16a34a',
    bodyDark: '#0f3d21',
    trimHex: '#fbbf24',
    windowGlow: '#bbf7d0',
    rimHex: '#fde047',
    accentHex: '#facc15',
    silhouette: 'gwagon',
  },
  Pink: {
    modelName: 'Pink Queen Diva Roadster',
    vibe: 'Hot-pink drop-top Bentley · Pearl leather seats & crystal heart rims',
    bodyTop: '#f9a8d4',
    bodyMid: '#ec4899',
    bodyDark: '#701238',
    trimHex: '#fbcfe8',
    windowGlow: '#fdf2f8',
    rimHex: '#fde68a',
    accentHex: '#f472b6',
    silhouette: 'roadster',
  },
  Blue: {
    modelName: 'Ice Queen Diamond Exotic',
    vibe: 'Sapphire-blue supercar · Razor wedge aero, ice-cyan glow & turbine rims',
    bodyTop: '#7dd3fc',
    bodyMid: '#0284c7',
    bodyDark: '#082f49',
    trimHex: '#e0f2fe',
    windowGlow: '#bae6fd',
    rimHex: '#38bdf8',
    accentHex: '#67e8f9',
    silhouette: 'exotic',
  },
  HunterGreen: {
    modelName: 'Hunter Queen Emerald Coupe',
    vibe: 'Deep hunter-green velvet coupe · 24K gold trim & emerald diamond rims',
    bodyTop: '#3d9970',
    bodyMid: '#1f6e43',
    bodyDark: '#0b3520',
    trimHex: '#fde047',
    windowGlow: '#bbf7d0',
    rimHex: '#facc15',
    accentHex: '#6ee7b7',
    silhouette: 'deville',
  },
  Peach: {
    modelName: 'Peach Queen Rose Roadster',
    vibe: 'Glossy peach drop-top · Rose-gold chrome & pearl-champagne rims',
    bodyTop: '#ffc4a3',
    bodyMid: '#f59163',
    bodyDark: '#7c3218',
    trimHex: '#fde68a',
    windowGlow: '#fff1eb',
    rimHex: '#fcd34d',
    accentHex: '#fdba74',
    silhouette: 'roadster',
  },
};

function renderCustomRimSpokes(
  cx: number,
  rimStyle: RimStyleId,
  rimHex: string,
  rimDark: string,
  gradId: string,
) {
  const rx = cx - 0.8;
  const cy = 69;

  switch (rimStyle) {
    case 'gold_spinners':
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill="#1e293b" stroke={rimHex} strokeWidth="1.3" />
          {[0, 120, 240].map((deg) => (
            <path
              key={deg}
              d={`M${rx},${cy} L${rx + 8.5},${cy - 2} A9,9 0 0 1 ${rx + 7},${cy + 3.5} Z`}
              fill={`url(#${gradId})`}
              stroke={rimDark}
              strokeWidth="0.7"
              transform={`rotate(${deg} ${rx} ${cy})`}
            />
          ))}
          <circle cx={rx} cy={cy} r="2.6" fill={rimHex} stroke="#0f172a" strokeWidth="1" />
        </g>
      );

    case 'deep_five_star':
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill="#0f172a" stroke={rimHex} strokeWidth="1.2" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <polygon
              key={deg}
              points={`${rx - 1.8},${cy} ${rx + 1.8},${cy} ${rx + 1.2},${cy - 9} ${rx - 1.2},${cy - 9}`}
              fill={`url(#${gradId})`}
              transform={`rotate(${deg} ${rx} ${cy})`}
            />
          ))}
          <circle cx={rx} cy={cy} r="2.8" fill={rimDark} stroke={rimHex} strokeWidth="0.9" />
        </g>
      );

    case 'turbine_blades':
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill="#090d16" stroke={rimHex} strokeWidth="1.2" />
          {Array.from({ length: 8 }).map((_, i) => (
            <path
              key={i}
              d={`M${rx},${cy} Q${rx + 5},${cy - 5} ${rx + 8.5},${cy - 2} L${rx + 7.5},${cy + 2} Z`}
              fill={`url(#${gradId})`}
              transform={`rotate(${i * 45} ${rx} ${cy})`}
            />
          ))}
          <circle cx={rx} cy={cy} r="2.5" fill="#0f172a" stroke={rimHex} strokeWidth="1" />
        </g>
      );

    case 'dollar_rims':
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill={`url(#${gradId})`} stroke={rimDark} strokeWidth="1.2" />
          <circle cx={rx} cy={cy} r="7.5" fill="#0f172a" />
          <text
            x={rx}
            y={cy + 4}
            textAnchor="middle"
            fill={rimHex}
            fontSize="11.5"
            fontWeight="900"
          >
            $
          </text>
        </g>
      );

    case 'heart_spokes':
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill="#1f1224" stroke={rimHex} strokeWidth="1.3" />
          {[0, 90, 180, 270].map((deg) => (
            <path
              key={deg}
              d={`M${rx},${cy - 2} C${rx - 3},${cy - 5.5} ${rx - 0.5},${cy - 8} ${rx},${cy - 5} C${rx + 0.5},${cy - 8} ${rx + 3},${cy - 5.5} ${rx},${cy - 2} Z`}
              fill={rimHex}
              transform={`rotate(${deg} ${rx} ${cy})`}
            />
          ))}
          <circle cx={rx} cy={cy} r="2.4" fill="#fff1f2" />
        </g>
      );

    case 'mesh_bbs':
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill="#0f172a" stroke={rimHex} strokeWidth="1.4" />
          {[0, 30, 60, 90, 120, 150].map((deg) => (
            <line
              key={deg}
              x1={rx - 8.5}
              y1={cy}
              x2={rx + 8.5}
              y2={cy}
              stroke={rimHex}
              strokeWidth="1.1"
              transform={`rotate(${deg} ${rx} ${cy})`}
            />
          ))}
          <circle cx={rx} cy={cy} r="3.4" fill={`url(#${gradId})`} stroke="#0f172a" strokeWidth="1" />
        </g>
      );

    case 'tri_bar':
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill="#1e293b" stroke={rimHex} strokeWidth="1.2" />
          {[0, 120, 240].map((deg) => (
            <rect
              key={deg}
              x={rx - 1.3}
              y={cy - 9.2}
              width="2.6"
              height="9.2"
              rx="1"
              fill={`url(#${gradId})`}
              transform={`rotate(${deg} ${rx} ${cy})`}
            />
          ))}
          <circle cx={rx} cy={cy} r="3.2" fill={rimHex} stroke="#0f172a" strokeWidth="1" />
        </g>
      );

    case 'stealth_monoblock':
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill={`url(#${gradId})`} stroke={rimDark} strokeWidth="1.4" />
          <circle cx={rx} cy={cy} r="6" fill="#0f172a" stroke={rimHex} strokeWidth="0.9" strokeDasharray="2 2" />
          <circle cx={rx} cy={cy} r="2.2" fill={rimHex} />
        </g>
      );

    case 'diamond_cut':
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill="#090d16" stroke={rimHex} strokeWidth="1.3" />
          {Array.from({ length: 10 }).map((_, i) => (
            <line
              key={i}
              x1={rx}
              y1={cy}
              x2={rx}
              y2={cy - 8.8}
              stroke={i % 2 === 0 ? '#ffffff' : rimHex}
              strokeWidth="1.2"
              transform={`rotate(${i * 36} ${rx} ${cy})`}
            />
          ))}
          <circle cx={rx} cy={cy} r="2.7" fill="#e0f2fe" stroke={rimDark} strokeWidth="0.9" />
        </g>
      );

    case 'dayton_wires':
    default:
      return (
        <g>
          <circle cx={rx} cy={cy} r="9.5" fill={`url(#${gradId})`} />
          <circle cx={rx} cy={cy} r="3.5" fill="#0f172a" />
          <line x1={rx - 8.5} y1={cy} x2={rx + 8.5} y2={cy} stroke="#0f172a" strokeWidth="1.4" />
          <line x1={rx} y1={cy - 8.5} x2={rx} y2={cy + 8.5} stroke="#0f172a" strokeWidth="1.4" />
          <line x1={rx - 6} y1={cy - 6} x2={rx + 6} y2={cy + 6} stroke="#0f172a" strokeWidth="1.1" />
          <line x1={rx - 6} y1={cy + 6} x2={rx + 6} y2={cy - 6} stroke="#0f172a" strokeWidth="1.1" />
        </g>
      );
  }
}

interface PimpMobileCarProps {
  theme?: CrewTheme;
  custom?: CarCustomization;
  className?: string;
  flipX?: boolean;
}

/**
 * Rich 3D-shaded custom SVG Pimp Mobile facing RIGHT, styled by crew faction + optional player CarCustomization.
 */
export function PimpMobileCar({
  theme = 'North',
  custom,
  className = 'h-16 w-auto',
  flipX = false,
}: PimpMobileCarProps) {
  const uid = useId().replace(/:/g, '');
  const baseStyle = PIMP_MOBILE_STYLES[theme] ?? PIMP_MOBILE_STYLES.North;

  const paintMatch =
    custom && custom.paintId !== 'faction'
      ? CAR_PAINT_CATALOG.find((p) => p.id === custom.paintId)
      : undefined;
  const trimMatch = custom ? CAR_TRIM_CATALOG.find((t) => t.id === custom.trimId) : undefined;
  const tintMatch = custom ? CAR_TINT_CATALOG.find((t) => t.id === custom.tintId) : undefined;
  const rimColorMatch = custom
    ? CAR_RIM_COLORS.find((r) => r.id === custom.rimColorId)
    : undefined;

  const bodyTop = paintMatch?.bodyTop || baseStyle.bodyTop;
  const bodyMid = paintMatch?.bodyMid || baseStyle.bodyMid;
  const bodyDark = paintMatch?.bodyDark || baseStyle.bodyDark;
  const trimHex = trimMatch?.hex || baseStyle.trimHex;
  const rimHex = rimColorMatch?.hex || baseStyle.rimHex;
  const rimDark = rimColorMatch?.dark || '#78350f';
  const accentHex =
    custom?.underglowColor && custom.underglowColor !== 'faction'
      ? custom.underglowColor
      : baseStyle.accentHex;
  const rimStyle: RimStyleId = custom?.rimStyleId ?? 'dayton_wires';
  const secondaryColor = custom?.secondaryColor ?? '#facc15';
  const stripeId = custom?.stripeId ?? 'none';
  const ornamentId = custom?.ornamentId ?? 'faction';
  const plateText = custom?.plateText?.trim().toUpperCase().slice(0, 8) || '';

  const bodyGradId = `carBody-${uid}`;
  const deckGradId = `carDeck-${uid}`;
  const glassGradId = `carGlass-${uid}`;
  const rimGradId = `carRim-${uid}`;
  const shineGradId = `carShine-${uid}`;
  const glowGradId = `carGlow-${uid}`;

  const renderStripesOverlay = () => {
    if (stripeId === 'none') return null;
    if (stripeId === 'racing_stripes') {
      return (
        <g pointerEvents="none">
          <path d="M24,48 L266,50 L265,54 L23,52 Z" fill={secondaryColor} fillOpacity="0.92" />
          <path d="M23,56 L266,58 L265,61 L22,59 Z" fill={secondaryColor} fillOpacity="0.85" />
        </g>
      );
    }
    if (stripeId === 'pinstripe_flames') {
      return (
        <g pointerEvents="none">
          <path
            d="M266,52 L222,47 L238,53 L205,51 L226,57 L195,58 L235,63 L268,61 Z"
            fill={secondaryColor}
            fillOpacity="0.92"
          />
        </g>
      );
    }
    if (stripeId === 'two_tone_roof') {
      return (
        <path
          d="M90,22 L180,22 L205,40 L72,40 Z"
          fill={secondaryColor}
          fillOpacity="0.65"
          pointerEvents="none"
        />
      );
    }
    if (stripeId === 'gold_band') {
      return (
        <line
          x1="22"
          y1="57"
          x2="266"
          y2="57"
          stroke={secondaryColor}
          strokeWidth="3.2"
          pointerEvents="none"
        />
      );
    }
    if (stripeId === 'money_decal') {
      return (
        <g fill={secondaryColor} fontSize="11" fontWeight="900" pointerEvents="none">
          <text x="115" y="59">$</text>
          <text x="148" y="59">$</text>
          <text x="181" y="59">$</text>
        </g>
      );
    }
    return null;
  };

  const renderCustomOrnament = () => {
    if (ornamentId === 'none' || ornamentId === 'faction') return null;
    if (ornamentId === 'crown') {
      return <polygon points="256,43 259,34 263,39 267,33 271,43" fill="#fde047" stroke="#92400e" strokeWidth="0.8" />;
    }
    if (ornamentId === 'dollar') {
      return (
        <text x="259" y="40" fill="#fde047" fontSize="13" fontWeight="900">
          $
        </text>
      );
    }
    if (ornamentId === 'bullhorns') {
      return (
        <path
          d="M256,42 Q264,30 276,26 Q266,37 262,43"
          fill="none"
          stroke="#fef08a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      );
    }
    if (ornamentId === 'heart') {
      return (
        <path
          d="M258,39 C258,35 263,35 263,39 C263,35 268,35 268,39 C268,43 263,46 263,46 C263,46 258,43 258,39 Z"
          fill="#f472b6"
        />
      );
    }
    if (ornamentId === 'winged_v') {
      return <path d="M256,43 L263,32 L273,37 L264,42 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.7" />;
    }
    return null;
  };

  const renderBodyBySilhouette = () => {
    switch (baseStyle.silhouette) {
      case 'limo':
        return (
          <>
            <path d="M24,42 L74,38 L98,17 L190,17 L220,38 L272,41 L268,45 L216,43 L186,21 L94,21 L68,42 Z" fill={`url(#${deckGradId})`} />
            <path
              d="M14,69 L20,45 L68,42 L94,20 L186,20 L216,42 L268,44 L277,55 L274,69 Z"
              fill={`url(#${bodyGradId})`}
              stroke={trimHex}
              strokeWidth="2"
            />
            <path d="M26,46 L262,47 L256,52 L24,51 Z" fill={`url(#${shineGradId})`} />
            <path d="M96,24 L138,24 L138,41 L76,41 Z" fill={`url(#${glassGradId})`} />
            <path d="M146,24 L182,24 L208,41 L146,41 Z" fill={`url(#${glassGradId})`} />
            <rect x="266" y="45" width="10" height="20" rx="2.5" fill="#f1f5f9" stroke="#64748b" />
            <line x1="269" y1="46" x2="269" y2="63" stroke="#94a3b8" strokeWidth="1" />
            <line x1="272" y1="46" x2="272" y2="63" stroke="#94a3b8" strokeWidth="1" />
            {ornamentId === 'faction' && <path d="M268,44 L273,31 L277,42" fill="#fde047" />}
            <line x1="22" y1="54" x2="264" y2="54" stroke={trimHex} strokeWidth="2.6" />
          </>
        );

      case 'muscle':
        return (
          <>
            <path d="M26,39 L72,35 L102,17 L170,17 L208,37 L270,42 L268,46 L204,41 L166,21 L98,21 L68,39 Z" fill={`url(#${deckGradId})`} />
            <path
              d="M16,69 L22,42 L68,38 L98,20 L166,20 L204,40 L268,45 L277,58 L272,69 Z"
              fill={`url(#${bodyGradId})`}
              stroke={trimHex}
              strokeWidth="2"
            />
            <path d="M26,44 L262,47 L256,51 L24,49 Z" fill={`url(#${shineGradId})`} />
            <rect x="218" y="30" width="24" height="12" rx="3" fill="#f1f5f9" stroke="#334155" strokeWidth="1.4" />
            <circle cx="242" cy="36" r="4.5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
            <path d="M26,50 L266,52 L266,58 L26,56 Z" fill={trimHex} fillOpacity="0.9" />
            <path d="M100,24 L162,24 L194,39 L78,39 Z" fill={`url(#${glassGradId})`} />
            <path d="M14,42 L27,42 L21,29 L9,32 Z" fill="#0f172a" stroke={accentHex === 'none' ? trimHex : accentHex} strokeWidth="1.5" />
          </>
        );

      case 'caddy':
        return (
          <>
            <path d="M22,31 L42,40 L110,39 L164,39 L272,41 L268,45 L160,43 L38,43 L18,34 Z" fill={`url(#${deckGradId})`} />
            <path
              d="M12,69 L16,31 L38,42 L106,42 L114,33 L148,33 L160,42 L268,43 L277,56 L272,69 Z"
              fill={`url(#${bodyGradId})`}
              stroke={trimHex}
              strokeWidth="1.9"
            />
            <path d="M22,45 L264,46 L258,50 L20,49 Z" fill={`url(#${shineGradId})`} />
            <rect x="115" y="31" width="14" height="11" rx="3.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
            <rect x="131" y="32" width="14" height="10" rx="3.5" fill="#fde68a" stroke="#d97706" strokeWidth="1" />
            <path d="M160,42 L175,23 L186,23 L170,42 Z" fill={`url(#${glassGradId})`} />
            {ornamentId === 'faction' && (
              <path d="M258,42 Q264,31 275,27 Q266,38 263,43" fill="none" stroke="#fef08a" strokeWidth="2.6" strokeLinecap="round" />
            )}
            <line x1="20" y1="54" x2="266" y2="54" stroke={trimHex} strokeWidth="2.6" />
          </>
        );

      case 'deville':
        return (
          <>
            <path d="M24,41 L70,38 L98,17 L178,17 L208,38 L272,41 L268,45 L204,42 L174,20 L94,20 L66,41 Z" fill={`url(#${deckGradId})`} />
            <path
              d="M16,69 L22,43 L66,40 L94,19 L174,19 L204,41 L268,44 L277,57 L272,69 Z"
              fill={`url(#${bodyGradId})`}
              stroke={trimHex}
              strokeWidth="2"
            />
            <path d="M28,45 L260,46 L252,51 L26,50 Z" fill={`url(#${shineGradId})`} />
            <path d="M90,21 L172,21 L188,39 L74,39 Z" fill={bodyDark} stroke={trimHex} strokeWidth="1.6" />
            <path d="M98,25 L164,25 L182,38 L82,38 Z" fill={`url(#${glassGradId})`} />
            {ornamentId === 'faction' && (
              <polygon points="256,43 259,35 263,40 267,34 271,43" fill="#fde047" stroke="#b45309" strokeWidth="0.8" />
            )}
            <line x1="26" y1="55" x2="264" y2="55" stroke={trimHex} strokeWidth="2.4" />
          </>
        );

      case 'gwagon':
        return (
          <>
            <path d="M28,20 L180,18 L202,37 L268,40 L264,43 L198,41 L176,21 L24,23 Z" fill={`url(#${deckGradId})`} />
            <path
              d="M20,69 L24,22 L176,20 L198,40 L264,42 L273,56 L270,69 Z"
              fill={`url(#${bodyGradId})`}
              stroke={trimHex}
              strokeWidth="2"
            />
            <path d="M28,45 L262,46 L256,50 L26,50 Z" fill={`url(#${shineGradId})`} />
            <rect x="10" y="33" width="12" height="26" rx="4.5" fill={bodyDark} stroke={trimHex} strokeWidth="2" />
            <rect x="34" y="26" width="44" height="15" rx="2" fill={`url(#${glassGradId})`} />
            <rect x="84" y="26" width="46" height="15" rx="2" fill={`url(#${glassGradId})`} />
            <path d="M136,26 L172,26 L190,41 L136,41 Z" fill={`url(#${glassGradId})`} />
            {ornamentId === 'faction' && (
              <text x="255" y="40" fill="#fde047" fontSize="14" fontWeight="900">
                $
              </text>
            )}
            <line x1="24" y1="54" x2="264" y2="54" stroke={trimHex} strokeWidth="2.2" />
          </>
        );

      case 'roadster':
        return (
          <>
            <path d="M26,40 L78,38 L168,38 L270,42 L266,45 L176,42 L74,41 L22,43 Z" fill={`url(#${deckGradId})`} />
            <path
              d="M16,69 L22,42 L74,40 L108,35 L154,35 L176,41 L266,44 L277,56 L270,69 Z"
              fill={`url(#${bodyGradId})`}
              stroke={trimHex}
              strokeWidth="2"
            />
            <path d="M26,45 L260,46 L254,51 L24,50 Z" fill={`url(#${shineGradId})`} />
            <ellipse cx="118" cy="34" rx="8.5" ry="6.5" fill="#fff1f2" stroke={trimHex} strokeWidth="1" />
            <ellipse cx="144" cy="34" rx="8.5" ry="6.5" fill="#fff1f2" stroke={trimHex} strokeWidth="1" />
            <path d="M166,41 L183,22 L192,22 L176,41 Z" fill={`url(#${glassGradId})`} />
            {ornamentId === 'faction' && (
              <path d="M258,39 C258,35 263,35 263,39 C263,35 268,35 268,39 C268,43 263,46 263,46 C263,46 258,43 258,39 Z" fill="#fef08a" />
            )}
            <line x1="26" y1="54" x2="264" y2="54" stroke={trimHex} strokeWidth="2.5" />
          </>
        );

      case 'exotic':
        return (
          <>
            <path d="M26,42 L58,36 L110,19 L180,19 L230,39 L276,48 L274,52 L226,42 L176,23 L106,23 L54,40 L22,45 Z" fill={`url(#${deckGradId})`} />
            <path
              d="M14,68 L22,44 L54,39 L106,22 L176,22 L226,41 L276,50 L278,64 L266,68 Z"
              fill={`url(#${bodyGradId})`}
              stroke={trimHex}
              strokeWidth="1.9"
            />
            <path d="M36,44 L236,47 L226,52 L32,49 Z" fill={`url(#${shineGradId})`} />
            <path d="M102,26 L172,26 L214,41 L80,40 Z" fill={`url(#${glassGradId})`} />
            <polygon points="108,47 166,47 154,61 98,61" fill={bodyDark} stroke={accentHex === 'none' ? trimHex : accentHex} strokeWidth="1.6" />
            <path d="M14,42 L35,42 L27,29 L8,31 Z" fill={bodyDark} stroke={trimHex} strokeWidth="1.6" />
          </>
        );

      case 'lowrider':
      default:
        return (
          <>
            <path d="M22,41 L78,38 L106,20 L176,20 L204,38 L272,42 L268,45 L200,42 L172,24 L102,24 L74,41 Z" fill={`url(#${deckGradId})`} />
            <path
              d="M14,69 L18,43 L74,40 L102,23 L172,23 L200,41 L268,44 L277,56 L272,69 Z"
              fill={`url(#${bodyGradId})`}
              stroke={trimHex}
              strokeWidth="2"
            />
            <path d="M24,45 L262,46 L254,50 L22,49 Z" fill={`url(#${shineGradId})`} />
            <path d="M104,27 L168,27 L192,40 L84,40 Z" fill={`url(#${glassGradId})`} />
            <line x1="22" y1="52" x2="262" y2="52" stroke="#22c55e" strokeWidth="2.2" />
            <line x1="22" y1="55" x2="262" y2="55" stroke="#ffffff" strokeWidth="1.6" />
            <line x1="22" y1="58" x2="262" y2="58" stroke="#fbbf24" strokeWidth="1.6" />
            {ornamentId === 'faction' && <polygon points="256,43 263,33 268,43" fill="#fde047" />}
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 290 96"
      aria-label={custom?.carName?.trim() || baseStyle.modelName}
      className={`${className} select-none`}
      style={{
        transform: flipX ? 'scaleX(-1)' : undefined,
        filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.88))',
      }}
    >
      <defs>
        <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={bodyTop} />
          <stop offset="45%" stopColor={bodyMid} />
          <stop offset="100%" stopColor={bodyDark} />
        </linearGradient>
        <linearGradient id={deckGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={bodyTop} stopOpacity="0.95" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="100%" stopColor={bodyMid} />
        </linearGradient>
        <linearGradient id={shineGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.48" />
          <stop offset="70%" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id={glassGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={tintMatch?.topColor ?? baseStyle.windowGlow} stopOpacity={tintMatch?.opacity ?? 0.94} />
          <stop offset="45%" stopColor={tintMatch?.midColor ?? '#1e293b'} stopOpacity={tintMatch?.opacity ?? 0.88} />
          <stop offset="100%" stopColor="#020617" stopOpacity={Math.max(0.55, tintMatch?.opacity ?? 0.98)} />
        </linearGradient>
        <radialGradient id={rimGradId} cx="32%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor={rimHex} />
          <stop offset="100%" stopColor={rimDark} />
        </radialGradient>
        <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accentHex === 'none' ? '#000000' : accentHex} stopOpacity={accentHex === 'none' ? 0 : 0.78} />
          <stop offset="100%" stopColor={accentHex === 'none' ? '#000000' : accentHex} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Deep 3D Asphalt Contact Shadow + Custom Neon Underglow */}
      <ellipse cx="146" cy="85" rx="132" ry="9" fill="rgba(0,0,0,0.72)" />
      {accentHex !== 'none' && (
        <ellipse cx="146" cy="83" rx="124" ry="7.5" fill={`url(#${glowGradId})`} />
      )}

      {/* 3D Far-Side Undercarriage & Far Tires Offset Behind Chassis */}
      <rect x="34" y="65" width="218" height="7" rx="3" fill="#06080f" />
      <ellipse cx="78" cy="69" rx="18" ry="17" fill="#05070d" />
      <ellipse cx="230" cy="69" rx="18" ry="17" fill="#05070d" />

      {/* Sculpted 3D Vehicle Body Silhouette */}
      {renderBodyBySilhouette()}
      {renderStripesOverlay()}
      {renderCustomOrnament()}

      {/* Deep Wheel Arch Shadows */}
      <path d="M47,69 A23,23 0 0 1 93,69 Z" fill="#05070c" />
      <path d="M199,69 A23,23 0 0 1 245,69 Z" fill="#05070c" />

      {/* 3D Wrap-Around Bumpers + Headlight + Taillight */}
      <rect x="7" y="60" width="18" height="9" rx="3.5" fill={trimHex} stroke="#475569" />
      <rect x="263" y="59" width="19" height="9" rx="3.5" fill={trimHex} stroke="#475569" />
      <circle cx="273" cy="52" r="5" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
      <circle cx="15" cy="52" r="4" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />

      {/* Vanity License Plate Badge */}
      {plateText && (
        <g>
          <rect x="122" y="57" width="48" height="12" rx="2.5" fill="#fef9c3" stroke="#1e293b" strokeWidth="1" />
          <text x="146" y="65.8" textAnchor="middle" fill="#0f172a" fontSize="7.4" fontWeight="900" fontFamily="monospace">
            {plateText}
          </text>
        </g>
      )}

      {/* 3D Deep-Dish Whitewall Wheels & 10 Custom Rim Designs */}
      {[70, 222].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="69" r="20" fill="#0b0f19" stroke="#1e293b" strokeWidth="1.2" />
          <circle cx={cx} cy="69" r="14.5" fill="#f8fafc" />
          <circle cx={cx} cy="69" r="11.5" fill="#334155" />
          {renderCustomRimSpokes(cx, rimStyle, rimHex, rimDark, rimGradId)}
        </g>
      ))}
    </svg>
  );
}
