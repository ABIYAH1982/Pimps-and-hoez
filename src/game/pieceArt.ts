import eastsidePimpCutout from '../assets/images/eastside_pimp_cutout.png';
import eastsideHitCutout from '../assets/images/eastside_hit_cutout.png';
import eastsideHoeCutout from '../assets/images/eastside_hoe_cutout.png';
import eastsideBbCutout from '../assets/images/eastside_bb_cutout.png';
import eastsideBgCutout from '../assets/images/eastside_bg_cutout.png';
import eastsideKingpinCutout from '../assets/images/eastside_kingpin_cutout.png';

import southHitCutout from '../assets/images/south_hit_cutout.png';
import southHoeCutout from '../assets/images/south_hoe_cutout.png';
import southBbCutout from '../assets/images/south_bb_cutout.png';
import southPimpCutout from '../assets/images/south_pimp_cutout.png';
import southBgCutout from '../assets/images/south_bg_cutout.png';
import southKingpinCutout from '../assets/images/south_kingpin_cutout.png';

import westHitCutout from '../assets/images/west_hit_cutout.png';
import westHoeCutout from '../assets/images/west_hoe_cutout.png';
import westBbCutout from '../assets/images/west_bb_cutout.png';
import westPimpCutout from '../assets/images/west_pimp_cutout.png';
import westBgCutout from '../assets/images/west_bg_cutout.png';
import westKingpinCutout from '../assets/images/west_kingpin_cutout.png';

import northHitCutout from '../assets/images/north_hit_cutout.png';
import northHoeCutout from '../assets/images/north_hoe_cutout.png';
import northBbCutout from '../assets/images/north_bb_cutout.png';
import northPimpCutout from '../assets/images/north_pimp_cutout.png';
import northBgCutout from '../assets/images/north_bg_cutout.png';
import northKingpinCutout from '../assets/images/north_kingpin_cutout.png';

import purpleHitCutout from '../assets/images/purple_hit_cutout.png';
import purpleHoeCutout from '../assets/images/purple_hoe_cutout.png';
import purpleBbCutout from '../assets/images/purple_bb_cutout.png';
import purplePimpCutout from '../assets/images/purple_pimp_cutout.png';
import purpleBgCutout from '../assets/images/purple_bg_cutout.png';
import purpleKingpinCutout from '../assets/images/purple_kingpin_cutout.png';

import greenHitCutout from '../assets/images/green_hit_cutout.png';
import greenHoeCutout from '../assets/images/green_hoe_cutout.png';
import greenBbCutout from '../assets/images/green_bb_cutout.png';
import greenPimpCutout from '../assets/images/green_pimp_cutout.png';
import greenBgCutout from '../assets/images/green_bg_cutout.png';
import greenKingpinCutout from '../assets/images/green_kingpin_cutout.png';

import pinkHitCutout from '../assets/images/pink_hit_cutout.png';
import pinkHoeCutout from '../assets/images/pink_hoe_cutout.png';
import pinkBbCutout from '../assets/images/pink_bb_cutout.png';
import pinkPimpCutout from '../assets/images/pink_pimp_cutout.png';
import pinkBgCutout from '../assets/images/pink_bg_cutout.png';
import pinkKingpinCutout from '../assets/images/pink_kingpin_cutout.png';

import blueHitCutout from '../assets/images/blue_hit_cutout.png';
import blueHoeCutout from '../assets/images/blue_hoe_cutout.png';
import blueBbCutout from '../assets/images/blue_bb_cutout.png';
import bluePimpCutout from '../assets/images/blue_pimp_cutout.png';
import blueBgCutout from '../assets/images/blue_bg_cutout.png';
import blueKingpinCutout from '../assets/images/blue_kingpin_cutout.png';

import huntergreenHitCutout from '../assets/images/huntergreen_hit_cutout.png';
import huntergreenHoeCutout from '../assets/images/huntergreen_hoe_cutout.png';
import huntergreenBbCutout from '../assets/images/huntergreen_bb_cutout.png';
import huntergreenPimpCutout from '../assets/images/huntergreen_pimp_cutout.png';
import huntergreenBgCutout from '../assets/images/huntergreen_bg_cutout.png';
import huntergreenKingpinCutout from '../assets/images/huntergreen_kingpin_cutout.png';

import peachHitCutout from '../assets/images/peach_hit_cutout.png';
import peachHoeCutout from '../assets/images/peach_hoe_cutout.png';
import peachBbCutout from '../assets/images/peach_bb_cutout.png';
import peachPimpCutout from '../assets/images/peach_pimp_cutout.png';
import peachBgCutout from '../assets/images/peach_bg_cutout.png';
import peachKingpinCutout from '../assets/images/peach_kingpin_cutout.png';

import type { CrewTheme, Role } from './types';

export interface PieceArtMeta {
  src: string;
  /** Natural horizontal facing direction of the cutout so walking animations turn forward. */
  faces: 'left' | 'right';
}

export const CREW_THEMES: CrewTheme[] = [
  'North',
  'East',
  'South',
  'West',
  'Purple',
  'Green',
  'Pink',
  'Blue',
  'HunterGreen',
  'Peach',
];

// All 10 custom transparent full-body cutout crews (60 live pieces total!) — keyed by `${crewTheme}:${role}`
const THEME_ROLE_ART: Partial<Record<`${CrewTheme}:${Role}`, PieceArtMeta>> = {
  // Original 4 crews
  'East:Pimp': { src: eastsidePimpCutout, faces: 'left' },
  'East:HIT': { src: eastsideHitCutout, faces: 'right' },
  'East:Hoe': { src: eastsideHoeCutout, faces: 'right' },
  'East:BB': { src: eastsideBbCutout, faces: 'right' },
  'East:BG': { src: eastsideBgCutout, faces: 'right' },
  'East:Kingpin': { src: eastsideKingpinCutout, faces: 'left' },

  'South:HIT': { src: southHitCutout, faces: 'right' },
  'South:Hoe': { src: southHoeCutout, faces: 'right' },
  'South:BB': { src: southBbCutout, faces: 'right' },
  'South:Pimp': { src: southPimpCutout, faces: 'left' },
  'South:BG': { src: southBgCutout, faces: 'right' },
  'South:Kingpin': { src: southKingpinCutout, faces: 'left' },

  'West:HIT': { src: westHitCutout, faces: 'right' },
  'West:Hoe': { src: westHoeCutout, faces: 'right' },
  'West:BB': { src: westBbCutout, faces: 'right' },
  'West:Pimp': { src: westPimpCutout, faces: 'left' },
  'West:BG': { src: westBgCutout, faces: 'right' },
  'West:Kingpin': { src: westKingpinCutout, faces: 'left' },

  'North:HIT': { src: northHitCutout, faces: 'right' },
  'North:Hoe': { src: northHoeCutout, faces: 'right' },
  'North:BB': { src: northBbCutout, faces: 'right' },
  'North:Pimp': { src: northPimpCutout, faces: 'right' },
  'North:BG': { src: northBgCutout, faces: 'right' },
  'North:Kingpin': { src: northKingpinCutout, faces: 'right' },

  // New Crew 5: Royal Purple (Male)
  'Purple:HIT': { src: purpleHitCutout, faces: 'right' },
  'Purple:Hoe': { src: purpleHoeCutout, faces: 'right' },
  'Purple:BB': { src: purpleBbCutout, faces: 'right' },
  'Purple:Pimp': { src: purplePimpCutout, faces: 'right' },
  'Purple:BG': { src: purpleBgCutout, faces: 'right' },
  'Purple:Kingpin': { src: purpleKingpinCutout, faces: 'right' },

  // New Crew 6: Emerald Green (Male)
  'Green:HIT': { src: greenHitCutout, faces: 'right' },
  'Green:Hoe': { src: greenHoeCutout, faces: 'right' },
  'Green:BB': { src: greenBbCutout, faces: 'right' },
  'Green:Pimp': { src: greenPimpCutout, faces: 'left' },
  'Green:BG': { src: greenBgCutout, faces: 'right' },
  'Green:Kingpin': { src: greenKingpinCutout, faces: 'left' },

  // New Crew 7: Hot Pink Queens (ALL-FEMALE!)
  'Pink:HIT': { src: pinkHitCutout, faces: 'right' },
  'Pink:Hoe': { src: pinkHoeCutout, faces: 'right' },
  'Pink:BB': { src: pinkBbCutout, faces: 'right' },
  'Pink:Pimp': { src: pinkPimpCutout, faces: 'left' },
  'Pink:BG': { src: pinkBgCutout, faces: 'right' },
  'Pink:Kingpin': { src: pinkKingpinCutout, faces: 'left' },

  // New Crew 8: Ice Blue Queens (ALL-FEMALE!)
  'Blue:HIT': { src: blueHitCutout, faces: 'right' },
  'Blue:Hoe': { src: blueHoeCutout, faces: 'right' },
  'Blue:BB': { src: blueBbCutout, faces: 'right' },
  'Blue:Pimp': { src: bluePimpCutout, faces: 'left' },
  'Blue:BG': { src: blueBgCutout, faces: 'right' },
  'Blue:Kingpin': { src: blueKingpinCutout, faces: 'left' },

  // New Crew 9: Hunter Green Queens (ALL-FEMALE!)
  'HunterGreen:HIT': { src: huntergreenHitCutout, faces: 'right' },
  'HunterGreen:Hoe': { src: huntergreenHoeCutout, faces: 'right' },
  'HunterGreen:BB': { src: huntergreenBbCutout, faces: 'right' },
  'HunterGreen:Pimp': { src: huntergreenPimpCutout, faces: 'left' },
  'HunterGreen:BG': { src: huntergreenBgCutout, faces: 'right' },
  'HunterGreen:Kingpin': { src: huntergreenKingpinCutout, faces: 'left' },

  // New Crew 10: Peach Queens (ALL-FEMALE!)
  'Peach:HIT': { src: peachHitCutout, faces: 'right' },
  'Peach:Hoe': { src: peachHoeCutout, faces: 'right' },
  'Peach:BB': { src: peachBbCutout, faces: 'right' },
  'Peach:Pimp': { src: peachPimpCutout, faces: 'left' },
  'Peach:BG': { src: peachBgCutout, faces: 'right' },
  'Peach:Kingpin': { src: peachKingpinCutout, faces: 'left' },
};

export interface CrewThemeMeta {
  key: CrewTheme;
  label: string;
  shortLabel: string;
  crewName: string;
  color: string;
  borderHex: string;
  bgTint: string;
  textColor: string;
  isFemale?: boolean;
}

export const CREW_THEME_META: Record<CrewTheme, CrewThemeMeta> = {
  North: {
    key: 'North',
    label: 'Red Pimp',
    shortLabel: 'Red',
    crewName: 'All Red · Mexican Crew',
    color: '#ff5252',
    borderHex: '#f87171',
    bgTint: 'rgba(248, 113, 113, 0.14)',
    textColor: '#fca5a5',
  },
  East: {
    key: 'East',
    label: 'Yellow Pimp',
    shortLabel: 'Yellow',
    crewName: 'All Yellow · Luxury Crew',
    color: '#f5b942',
    borderHex: '#f5b942',
    bgTint: 'rgba(245, 185, 66, 0.14)',
    textColor: '#fde047',
  },
  South: {
    key: 'South',
    label: 'Orange Pimp',
    shortLabel: 'Orange',
    crewName: 'All Orange · Sunset Crew',
    color: '#fb923c',
    borderHex: '#fb923c',
    bgTint: 'rgba(251, 146, 60, 0.14)',
    textColor: '#fdba74',
  },
  West: {
    key: 'West',
    label: 'Black Pimp',
    shortLabel: 'Black',
    crewName: 'All Black · Midnight Crew',
    color: '#cbd5e1',
    borderHex: '#cbd5e1',
    bgTint: 'rgba(203, 213, 225, 0.13)',
    textColor: '#e2e8f0',
  },
  Purple: {
    key: 'Purple',
    label: 'Purple Pimp',
    shortLabel: 'Purple',
    crewName: 'Royal Purple · Velvet Crew',
    color: '#c084fc',
    borderHex: '#a855f7',
    bgTint: 'rgba(168, 85, 247, 0.16)',
    textColor: '#d8b4fe',
  },
  Green: {
    key: 'Green',
    label: 'Green Pimp',
    shortLabel: 'Green',
    crewName: 'Emerald Green · Money Crew',
    color: '#22c55e',
    borderHex: '#22c55e',
    bgTint: 'rgba(34, 197, 94, 0.15)',
    textColor: '#86efac',
  },
  Pink: {
    key: 'Pink',
    label: 'Pink Boss',
    shortLabel: 'Pink',
    crewName: 'All-Female · Hot Pink Queens',
    color: '#f472b6',
    borderHex: '#ec4899',
    bgTint: 'rgba(236, 72, 153, 0.16)',
    textColor: '#f9a8d4',
    isFemale: true,
  },
  Blue: {
    key: 'Blue',
    label: 'Blue Boss',
    shortLabel: 'Blue',
    crewName: 'All-Female · Ice Blue Queens',
    color: '#38bdf8',
    borderHex: '#0ea5e9',
    bgTint: 'rgba(14, 165, 233, 0.16)',
    textColor: '#7dd3fc',
    isFemale: true,
  },
  HunterGreen: {
    key: 'HunterGreen',
    label: 'Hunter Green Boss',
    shortLabel: 'Hunter',
    crewName: 'All-Female · Hunter Green Queens',
    color: '#2e8b57',
    borderHex: '#1f7a4c',
    bgTint: 'rgba(31, 122, 76, 0.18)',
    textColor: '#6ee7a8',
    isFemale: true,
  },
  Peach: {
    key: 'Peach',
    label: 'Peach Boss',
    shortLabel: 'Peach',
    crewName: 'All-Female · Peach Queens',
    color: '#f8a378',
    borderHex: '#f59163',
    bgTint: 'rgba(248, 163, 120, 0.16)',
    textColor: '#fdba9a',
    isFemale: true,
  },
};

export function getPieceArtMeta(theme: CrewTheme, role: Role): PieceArtMeta | null {
  return THEME_ROLE_ART[`${theme}:${role}`] ?? null;
}

export function getPieceArtwork(theme: CrewTheme, role: Role): string | null {
  return getPieceArtMeta(theme, role)?.src ?? null;
}
