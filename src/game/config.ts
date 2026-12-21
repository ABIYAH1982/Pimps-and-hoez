import type { Col, Coord, QuadrantPricing, Role, RoleMeta, Row, Side } from './types';

export const SIDES: Side[] = ['North', 'East', 'South', 'West'];
export const ROWS: Row[] = ['A', 'B', 'C', 'D'];
export const COLS: Col[] = ['1', '2', '3', '4'];

export const COORDS: Coord[] = ROWS.flatMap((r) => COLS.map((c) => `${r}${c}` as Coord));

export const ROLE_META: Record<Role, RoleMeta> = {
  Pimp: { icon: '🎩', short: 'PMP', label: 'Pimp' },
  Kingpin: { icon: '👑', short: 'KNG', label: 'Kingpin' },
  HIT: { icon: '👠', short: 'HIT', label: 'Hoe in Training' },
  Hoe: { icon: '💃', short: 'HOE', label: 'Hoe' },
  BB: { icon: '💎', short: 'BB', label: 'Bottom Bitch' },
  BG: { icon: '🕶️', short: 'BG', label: 'Bodyguard' },
};

export const SIDE_ACCENT: Record<Side, { text: string; ring: string; tint: string; tag: string }> = {
  North: {
    text: 'text-sky-300',
    ring: 'border-sky-400/35',
    tint: 'bg-sky-500/10',
    tag: 'Budget District',
  },
  East: {
    text: 'text-amber-300',
    ring: 'border-amber-400/35',
    tint: 'bg-amber-500/10',
    tag: 'High-Roller',
  },
  South: {
    text: 'text-rose-300',
    ring: 'border-rose-400/35',
    tint: 'bg-rose-500/10',
    tag: 'Mid-High Stakes',
  },
  West: {
    text: 'text-emerald-300',
    ring: 'border-emerald-400/35',
    tint: 'bg-emerald-500/10',
    tag: 'Mid Stakes',
  },
};

export const START_SQUARE: Record<Side, { Pimp: Coord; HIT: Coord }> = {
  North: { Pimp: 'D4', HIT: 'A1' },
  East: { Pimp: 'A4', HIT: 'D1' },
  South: { Pimp: 'D4', HIT: 'A1' },
  West: { Pimp: 'A1', HIT: 'A1' },
};

export const QUADRANT_PRICING: Record<Side, QuadrantPricing> = {
  North: {
    buy: { HIT: 200, BG: 400, Pimp: 500 },
    upgrade: { HIT_to_Hoe: 300, Hoe_to_BB: 500, Pimp_to_Kingpin: 1000 },
  },
  West: {
    buy: { HIT: 300, BG: 600, Pimp: 750 },
    upgrade: { HIT_to_Hoe: 450, Hoe_to_BB: 750, Pimp_to_Kingpin: 1500 },
  },
  South: {
    buy: { HIT: 400, BG: 800, Pimp: 1000 },
    upgrade: { HIT_to_Hoe: 600, Hoe_to_BB: 1000, Pimp_to_Kingpin: 2000 },
  },
  East: {
    buy: { HIT: 800, BG: 1600, Pimp: 2000 },
    upgrade: { HIT_to_Hoe: 1200, Hoe_to_BB: 2000, Pimp_to_Kingpin: 4000 },
  },
};

export const GUN_COST: Record<Side, number> = {
  North: 3000,
  South: 3000,
  West: 3000,
  East: 3000,
};

export const PAYDAY_RATES: Record<Side, { Pimp: Partial<Record<Role, number>>; Kingpin: Partial<Record<Role, number>> }> = {
  North: { Pimp: { HIT: 10, Hoe: 20, BB: 30 }, Kingpin: { HIT: 20, Hoe: 50, BB: 100, BG: 70, Pimp: 150 } },
  West: { Pimp: { HIT: 15, Hoe: 30, BB: 45 }, Kingpin: { HIT: 30, Hoe: 75, BB: 150, BG: 105, Pimp: 225 } },
  South: { Pimp: { HIT: 20, Hoe: 40, BB: 60 }, Kingpin: { HIT: 40, Hoe: 100, BB: 200, BG: 140, Pimp: 300 } },
  East: { Pimp: { HIT: 40, Hoe: 80, BB: 120 }, Kingpin: { HIT: 80, Hoe: 200, BB: 400, BG: 280, Pimp: 600 } },
};

export const OPPOSITE_SIDE: Record<Side, Side> = {
  North: 'South',
  South: 'North',
  East: 'West',
  West: 'East',
};

export const NEIGHBOR_SIDES: Record<Side, Side[]> = {
  North: ['East', 'West'],
  East: ['North', 'South'],
  West: ['North', 'South'],
  South: ['East', 'West'],
};

export const AI_NAMES = ['Cuddy', 'Aaron', 'Bully'];

export const PLAYER_COLORS = [
  '#ff5252',
  '#40c4ff',
  '#69f0ae',
  '#ffd740',
  '#c084fc',
  '#f472b6',
  '#fb923c',
  '#2dd4bf',
];

export const SHOOTABLE: Set<Role> = new Set(['Pimp', 'Kingpin', 'BB', 'BG']);

/**
 * Only Pimp, Bodyguard (BG), Bottom Bitch (BB), and Kingpin can use guns on a side.
 * H.I.T.s and Hoes cannot use a gun.
 */
export const GUN_ELIGIBLE_ROLES: Set<Role> = new Set(['Pimp', 'BG', 'BB', 'Kingpin']);

export function canRoleUseGun(role: Role): boolean {
  return GUN_ELIGIBLE_ROLES.has(role);
}
export const PERSUADABLE_ROLES: Set<Role> = new Set(['HIT', 'Hoe', 'BB']);

// Easy-to-tweak gameplay balance knobs
export const GAME_CONFIG = {
  STARTING_CASH: 0,
  DEBT_LIMIT: -1000,
  MAX_SHOTS: 5,
  CAB_SAME_COST: 10,
  CAB_OPPOSITE_COST: 20,
  DEFAULT_JOB_INTERVAL: 4,
  CPU_THINK_MS: 420,
  MOVE_ANIM_MS: 2650,
  MAX_LOG_ENTRIES: 100,
  GUN_FLAT_COST: 3000,
  AK47_COST: 6000,
  AK47_MAX_TARGETS: 3,
  BULLET_COST: 700,
  CAR_BUY_COST: 5000,
  TAXI_RIDE_COST: 250,
  DRIVE_BY_COST: 1500,
};

export function getSidePricing(side: Side): QuadrantPricing {
  return QUADRANT_PRICING[side];
}

export function getGunCost(_side: Side): number {
  return GAME_CONFIG.GUN_FLAT_COST;
}

export function getBuyCost(side: Side, role: 'HIT' | 'BG' | 'Pimp'): number {
  return getSidePricing(side).buy[role];
}

export function getUpgradeCost(side: Side, role: Role): { cost: number; nextRole: Role } | null {
  const pricing = getSidePricing(side);
  if (role === 'HIT') return { cost: pricing.upgrade.HIT_to_Hoe, nextRole: 'Hoe' };
  if (role === 'Hoe') return { cost: pricing.upgrade.Hoe_to_BB, nextRole: 'BB' };
  if (role === 'Pimp') return { cost: pricing.upgrade.Pimp_to_Kingpin, nextRole: 'Kingpin' };
  return null;
}

export function revealKey(side: Side, role: Role, coord: Coord): string {
  return `${side}:${role}:${coord}`;
}
