import { OUTCOMES } from './outcomes';
import type { Coord, Outcome, OutcomeType, Role, Side } from './types';

export const MYSTERY_DECK_COUNT = 10;

export interface MysteryDeckEdition {
  id: number;
  name: string;
  tagline: string;
  seedTag: string;
  /** Whether this edition anchors Card #0 to the classic original OUTCOMES table. */
  keepsClassicOriginal: boolean;
}

export const MYSTERY_DECK_EDITIONS: MysteryDeckEdition[] = [
  {
    id: 1,
    name: 'Classic Block',
    tagline: 'Original board consequences mixed with three fresh street twists.',
    seedTag: 'classic-block-v1',
    keepsClassicOriginal: true,
  },
  {
    id: 2,
    name: 'Midnight Velvet',
    tagline: 'Late-night lounges, penthouse bookings, and velvet rope setups.',
    seedTag: 'midnight-velvet-v2',
    keepsClassicOriginal: false,
  },
  {
    id: 3,
    name: 'Vice Taskforce',
    tagline: 'Heavy heat, undercover stings, crooked precinct payoffs, and bailouts.',
    seedTag: 'vice-taskforce-v3',
    keepsClassicOriginal: false,
  },
  {
    id: 4,
    name: 'High-Roller Strip',
    tagline: 'VIP champagne sweeps, celebrity whales, and wild bottle tabs.',
    seedTag: 'high-roller-strip-v4',
    keepsClassicOriginal: false,
  },
  {
    id: 5,
    name: 'Boulevard Hustle',
    tagline: 'Backroom Cee-Lo, chrome rims, pawnshop flips, and street fades.',
    seedTag: 'boulevard-hustle-v5',
    keepsClassicOriginal: false,
  },
  {
    id: 6,
    name: 'Penthouse Suite',
    tagline: 'Yacht weekends, silent partners, crooked judges, and fur sprees.',
    seedTag: 'penthouse-suite-v6',
    keepsClassicOriginal: false,
  },
  {
    id: 7,
    name: 'After-Hours Club',
    tagline: 'Pole nights, door security cuts, backstage tips, and bar blowouts.',
    seedTag: 'after-hours-club-v7',
    keepsClassicOriginal: false,
  },
  {
    id: 8,
    name: 'Iron Block',
    tagline: 'Rival ambushes, shakedowns, brick escorts, and turf crossfire.',
    seedTag: 'iron-block-v8',
    keepsClassicOriginal: false,
  },
  {
    id: 9,
    name: 'Neon Cashout',
    tagline: 'Fast paydays, new recruits, wiretaps, and luxury import deals.',
    seedTag: 'neon-cashout-v9',
    keepsClassicOriginal: false,
  },
  {
    id: 10,
    name: 'Empire Finale',
    tagline: 'All-out legend edition packed with big scores and brutal twists.',
    seedTag: 'empire-finale-v10',
    keepsClassicOriginal: false,
  },
];

export function normalizeMysteryDeckId(deckId?: number): number {
  if (typeof deckId !== 'number' || !Number.isFinite(deckId)) return 1;
  const rounded = Math.floor(deckId);
  if (rounded < 1 || rounded > MYSTERY_DECK_COUNT) return 1;
  return rounded;
}

export function getMysteryDeckEdition(deckId?: number): MysteryDeckEdition {
  const id = normalizeMysteryDeckId(deckId);
  return MYSTERY_DECK_EDITIONS[id - 1] ?? MYSTERY_DECK_EDITIONS[0];
}

export function pickRandomMysteryDeckId(avoidId?: number): number {
  const candidates: number[] = [];
  for (let i = 1; i <= MYSTERY_DECK_COUNT; i++) {
    if (avoidId && i === avoidId && MYSTERY_DECK_COUNT > 1) continue;
    candidates.push(i);
  }
  return candidates[Math.floor(Math.random() * candidates.length)] ?? 1;
}

interface TemplateOutcome {
  label: string;
  type: OutcomeType;
  baseVal: number; // Positive for gains, negative for losses (before district scaling), or fixed ratio for tax
  interval?: number;
  polar: 'win' | 'loss' | 'neutral';
  noScale?: boolean;
}

const DISTRICT_SCALE: Record<Side, number> = {
  North: 1,
  West: 1.5,
  South: 2,
  East: 3.5,
};

function roundCash(raw: number): number {
  const sign = raw < 0 ? -1 : 1;
  const abs = Math.abs(raw);
  if (abs === 0) return 0;
  const step = abs >= 300 ? 25 : abs >= 100 ? 25 : 5;
  return sign * Math.max(step, Math.round(abs / step) * step);
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatScaledLabel(template: string, scaledAbs: number): string {
  return template.replace(/\$X/g, `$${scaledAbs.toLocaleString()}`);
}

function instantiateTemplate(tpl: TemplateOutcome, side: Side): Outcome {
  const scale = tpl.noScale ? 1 : DISTRICT_SCALE[side];
  if (tpl.type === 'tax') {
    return { label: tpl.label, type: 'tax', val: tpl.baseVal };
  }
  if (tpl.type === 'cash') {
    const val = roundCash(tpl.baseVal * scale);
    return {
      label: formatScaledLabel(tpl.label, Math.abs(val)),
      type: 'cash',
      val,
    };
  }
  if (tpl.type === 'job') {
    const val = roundCash(tpl.baseVal * scale);
    return {
      label: formatScaledLabel(tpl.label, Math.abs(val)),
      type: 'job',
      val,
      interval: tpl.interval ?? 4,
    };
  }
  if (tpl.type === 'buy_car') {
    const val = roundCash(
      tpl.baseVal * (side === 'North' ? 1 : side === 'West' ? 1.3 : side === 'South' ? 1.5 : 2.1),
    );
    return {
      label: formatScaledLabel(tpl.label, Math.abs(val)),
      type: 'buy_car',
      val,
    };
  }
  return {
    label: tpl.label,
    type: tpl.type,
    val: tpl.baseVal,
    ...(tpl.interval ? { interval: tpl.interval } : {}),
  };
}

export function classifyOutcomePolarity(outcome: Outcome): 'win' | 'loss' | 'neutral' {
  switch (outcome.type) {
    case 'payday':
    case 'free_hit':
    case 'persuade_hoe':
    case 'shoot_outsider':
    case 'rob_outsider_half':
    case 'kidnap_outsider':
    case 'pos_bg':
    case 'buy_car':
      return 'win';
    case 'cash':
      return outcome.val >= 0 ? 'win' : 'loss';
    case 'job':
      return outcome.val >= 0 && !/fall in love|drug habit/i.test(outcome.label) ? 'win' : 'loss';
    case 'rob_all':
    case 'rob_half':
    case 'tax':
    case 'lose_turn':
    case 'get_shot':
      return 'loss';
    case 'start':
    case 'nothing':
    case 'cab':
    default:
      return 'neutral';
  }
}

/**
 * Expanded role-specific street scenario pools.
 * Base values reflect North-side stakes and scale cleanly by district (West 1.5x, South 2x, East 3.5x).
 * Rich variety ensures all 10 Mystery Deck Editions deal distinct, fresh combinations across the whole board.
 */
const ROLE_POOLS: Record<
  Role,
  { wins: TemplateOutcome[]; losses: TemplateOutcome[]; utilities: TemplateOutcome[] }
> = {
  HIT: {
    wins: [
      { label: 'Late-night trick $X', type: 'cash', baseVal: 60, polar: 'win' },
      { label: 'Amateur pole night $X', type: 'cash', baseVal: 75, polar: 'win' },
      { label: 'Lifted trick Rolex $X', type: 'cash', baseVal: 95, polar: 'win' },
      { label: 'VIP tip at club $X', type: 'cash', baseVal: 85, polar: 'win' },
      { label: 'Motel double date $X', type: 'cash', baseVal: 110, polar: 'win' },
      { label: 'Truck stop quick hustle $X', type: 'cash', baseVal: 55, polar: 'win' },
      { label: 'Night shift strip gig $X e/4 turns', type: 'job', baseVal: 50, interval: 4, polar: 'win' },
      { label: 'Bachelorette party tip $X', type: 'cash', baseVal: 70, polar: 'win' },
      { label: 'Convention lobby wink $X', type: 'cash', baseVal: 90, polar: 'win' },
      { label: 'Casino bar sugar tip $X', type: 'cash', baseVal: 105, polar: 'win' },
      { label: 'Backstage music video cameo $X', type: 'cash', baseVal: 115, polar: 'win' },
      { label: 'Bottle girl fill-in shift $X e/4 turns', type: 'job', baseVal: 45, interval: 4, polar: 'win' },
      { label: 'Drunk golfer wallet scoop $X', type: 'cash', baseVal: 80, polar: 'win' },
      { label: 'Corner motel sweet talk $X', type: 'cash', baseVal: 65, polar: 'win' },
      { label: 'Weekend car show hostess $X', type: 'cash', baseVal: 100, polar: 'win' },
      { label: 'Airport lounge businessman $X', type: 'cash', baseVal: 120, polar: 'win' },
      { label: 'After-hours diner hustle $X', type: 'cash', baseVal: 50, polar: 'win' },
      { label: 'Sold trick his own bracelet $X', type: 'cash', baseVal: 75, polar: 'win' },
    ],
    losses: [
      { label: 'Stiffed by trick $X loss', type: 'cash', baseVal: -55, polar: 'loss' },
      { label: 'Undercover Vice sting $X loss', type: 'cash', baseVal: -95, polar: 'loss' },
      { label: 'Broke heels & weave $X loss', type: 'cash', baseVal: -45, polar: 'loss' },
      { label: 'Rival crew jumped her — lose 1/2 $$$', type: 'rob_half', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Fall in love $X e/4 turns loss', type: 'job', baseVal: -30, interval: 4, polar: 'loss' },
      { label: 'Caught in crossfire — Get shot', type: 'get_shot', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Snitched on at motel $X loss', type: 'cash', baseVal: -75, polar: 'loss' },
      { label: 'Rookie bar tab blowout $X loss', type: 'cash', baseVal: -65, polar: 'loss' },
      { label: 'County lockup — Lose 1 turn', type: 'lose_turn', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Pickpocketed on corner — lose all $$$', type: 'rob_all', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Lost purse in Uber $X loss', type: 'cash', baseVal: -60, polar: 'loss' },
      { label: 'Caught shoplifting mall wig $X loss', type: 'cash', baseVal: -50, polar: 'loss' },
      { label: 'Fake hundred dollar bill $X loss', type: 'cash', baseVal: -80, polar: 'loss' },
      { label: 'Pepper-sprayed by ex-wife $X loss', type: 'cash', baseVal: -70, polar: 'loss' },
      { label: 'Clinic penicillin shot $X loss', type: 'cash', baseVal: -85, polar: 'loss' },
      { label: 'Bouncer fined her bag $X loss', type: 'cash', baseVal: -40, polar: 'loss' },
    ],
    utilities: [
      { label: 'Corner bodega hustle $X', type: 'cash', baseVal: 70, polar: 'win' },
      { label: 'Slow rainy night — nothing', type: 'nothing', baseVal: 0, polar: 'neutral', noScale: true },
      { label: 'Cops cruising block — laid low', type: 'nothing', baseVal: 0, polar: 'neutral', noScale: true },
    ],
  },
  Hoe: {
    wins: [
      { label: 'High-roller hotel trick $X', type: 'cash', baseVal: 140, polar: 'win' },
      { label: 'Private champagne room $X', type: 'cash', baseVal: 165, polar: 'win' },
      { label: 'Financed trick’s wallet $X', type: 'cash', baseVal: 185, polar: 'win' },
      { label: 'Bachelor party sweep $X', type: 'cash', baseVal: 210, polar: 'win' },
      { label: 'Recruit street rookie — Free H.I.T.', type: 'free_hit', baseVal: 0, polar: 'win', noScale: true },
      { label: 'VIP lounge dancer cut $X e/4 turns', type: 'job', baseVal: 75, interval: 4, polar: 'win' },
      { label: 'Out-of-town baller $X', type: 'cash', baseVal: 150, polar: 'win' },
      { label: 'After-hours escort run $X', type: 'cash', baseVal: 125, polar: 'win' },
      { label: 'Penthouse Jacuzzi booking $X', type: 'cash', baseVal: 195, polar: 'win' },
      { label: 'Swiped lawyer’s gold clip $X', type: 'cash', baseVal: 175, polar: 'win' },
      { label: 'Weekend Vegas flight tip $X', type: 'cash', baseVal: 220, polar: 'win' },
      { label: 'Regular client birthday envelope $X', type: 'cash', baseVal: 155, polar: 'win' },
      { label: 'Midnight limousine date $X', type: 'cash', baseVal: 160, polar: 'win' },
      { label: 'Private card-game hostess $X e/4 turns', type: 'job', baseVal: 80, interval: 4, polar: 'win' },
      { label: 'Boutique resale hustle $X', type: 'cash', baseVal: 130, polar: 'win' },
      { label: 'Athlete hotel room tip $X', type: 'cash', baseVal: 205, polar: 'win' },
      { label: 'Pawned sneaky link’s chain $X', type: 'cash', baseVal: 170, polar: 'win' },
      { label: 'Upscale steakhouse escort $X', type: 'cash', baseVal: 145, polar: 'win' },
    ],
    losses: [
      { label: 'Vice decoy bust $X loss', type: 'cash', baseVal: -140, polar: 'loss' },
      { label: 'Rival hoe hair-pull fade $X loss', type: 'cash', baseVal: -90, polar: 'loss' },
      { label: 'Boutique & lashes spree $X loss', type: 'cash', baseVal: -115, polar: 'loss' },
      { label: 'Robbed in penthouse — lose 1/2 $$$', type: 'rob_half', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Nose candy binge $X loss', type: 'cash', baseVal: -105, polar: 'loss' },
      { label: 'Detained overnight — Lose 1 turn', type: 'lose_turn', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Parking lot drive-by — Get shot', type: 'get_shot', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Bailed out crooked client $X loss', type: 'cash', baseVal: -125, polar: 'loss' },
      { label: 'Luxury spa & nails blowout $X loss', type: 'cash', baseVal: -95, polar: 'loss' },
      { label: 'Hotel carpet & mirror damage $X loss', type: 'cash', baseVal: -110, polar: 'loss' },
      { label: 'Snatched bag at gas station $X loss', type: 'cash', baseVal: -130, polar: 'loss' },
      { label: 'Informant tip-off payoff $X loss', type: 'cash', baseVal: -155, polar: 'loss' },
      { label: 'Drunk roulette spin $X loss', type: 'cash', baseVal: -120, polar: 'loss' },
      { label: 'Lost diamond earring in drain $X loss', type: 'cash', baseVal: -85, polar: 'loss' },
      { label: 'Drug habit $X e/4 turns loss', type: 'job', baseVal: -40, interval: 4, polar: 'loss' },
    ],
    utilities: [
      { label: 'Boulevard hustle $X', type: 'cash', baseVal: 150, polar: 'win' },
      { label: 'Quiet block tonight — nothing', type: 'nothing', baseVal: 0, polar: 'neutral', noScale: true },
      { label: 'Rain cleared the strip — nothing', type: 'nothing', baseVal: 0, polar: 'neutral', noScale: true },
    ],
  },
  BB: {
    wins: [
      { label: 'Whale suite takeover $X', type: 'cash', baseVal: 225, polar: 'win' },
      { label: 'Bottle-service VIP cut $X', type: 'cash', baseVal: 190, polar: 'win' },
      { label: 'Skim baller’s Amex tab $X', type: 'cash', baseVal: 250, polar: 'win' },
      { label: 'Manage stable hustle $X e/4 turns', type: 'job', baseVal: 100, interval: 4, polar: 'win' },
      { label: 'Celebrity penthouse booking $X', type: 'cash', baseVal: 275, polar: 'win' },
      { label: 'Collect crew street tax $X', type: 'cash', baseVal: 175, polar: 'win' },
      { label: 'Train new recruit — Free H.I.T.', type: 'free_hit', baseVal: 0, polar: 'win', noScale: true },
      { label: 'Luxury yacht weekend $X', type: 'cash', baseVal: 300, polar: 'win' },
      { label: 'Private casino host gig $X e/4 turns', type: 'job', baseVal: 125, interval: 4, polar: 'win' },
      { label: 'High-limit poker hostess $X', type: 'cash', baseVal: 240, polar: 'win' },
      { label: 'Black-card shopping kickback $X', type: 'cash', baseVal: 215, polar: 'win' },
      { label: 'Record label after-party sweep $X', type: 'cash', baseVal: 260, polar: 'win' },
      { label: 'Private jet weekend retainer $X', type: 'cash', baseVal: 310, polar: 'win' },
      { label: 'Executive escort dispatch $X e/4 turns', type: 'job', baseVal: 115, interval: 4, polar: 'win' },
      { label: 'Box seat suite takeover $X', type: 'cash', baseVal: 235, polar: 'win' },
      { label: 'Flawless wire-transfer drop $X', type: 'cash', baseVal: 200, polar: 'win' },
      { label: 'Sold fake bottle to whale $X', type: 'cash', baseVal: 185, polar: 'win' },
      { label: 'Diamond salon hush tip $X', type: 'cash', baseVal: 220, polar: 'win' },
    ],
    losses: [
      { label: 'Jealous ex ambush — Get shot', type: 'get_shot', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Designer fur & Birkin $X loss', type: 'cash', baseVal: -180, polar: 'loss' },
      { label: 'High-stakes sting bail $X loss', type: 'cash', baseVal: -220, polar: 'loss' },
      { label: 'Crooked detective payoff $X loss', type: 'cash', baseVal: -150, polar: 'loss' },
      { label: 'VIP club bottle tab $X loss', type: 'cash', baseVal: -160, polar: 'loss' },
      { label: 'Penthouse valet crash $X loss', type: 'cash', baseVal: -145, polar: 'loss' },
      { label: 'Private suite cleanup fine $X loss', type: 'cash', baseVal: -170, polar: 'loss' },
      { label: 'Sidelined by subpoena — Lose 1 turn', type: 'lose_turn', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Coked-out rival sabotage $X loss', type: 'cash', baseVal: -195, polar: 'loss' },
      { label: 'First-class luggage stolen $X loss', type: 'cash', baseVal: -165, polar: 'loss' },
    ],
    utilities: [
      { label: 'Executive lounge hustle $X', type: 'cash', baseVal: 220, polar: 'win' },
    ],
  },
  BG: {
    wins: [
      { label: 'VIP club door security $X', type: 'cash', baseVal: 140, polar: 'win' },
      { label: 'Collect overdue vigorish $X', type: 'cash', baseVal: 185, polar: 'win' },
      { label: 'Armored brick escort $X', type: 'cash', baseVal: 215, polar: 'win' },
      { label: 'Shake down rival dealer $X', type: 'cash', baseVal: 165, polar: 'win' },
      { label: 'Shoot outsider', type: 'shoot_outsider', baseVal: 0, polar: 'win', noScale: true },
      { label: 'Rob outsider $500', type: 'rob_outsider_half', baseVal: 0, polar: 'win', noScale: true },
      { label: 'Kidnap outsider', type: 'kidnap_outsider', baseVal: 0, polar: 'win', noScale: true },
      { label: 'After-hours door contract $X e/4 turns', type: 'job', baseVal: 85, interval: 4, polar: 'win' },
      { label: 'Heavy package drop $X', type: 'cash', baseVal: 195, polar: 'win' },
      { label: 'Rapper backstage bodyguard $X', type: 'cash', baseVal: 205, polar: 'win' },
      { label: 'Strip club velvet rope cut $X e/4 turns', type: 'job', baseVal: 95, interval: 4, polar: 'win' },
      { label: 'Escorted duffel bag drop $X', type: 'cash', baseVal: 175, polar: 'win' },
      { label: 'Broke up dice scam for fee $X', type: 'cash', baseVal: 150, polar: 'win' },
      { label: 'Seized rival trap stash $X', type: 'cash', baseVal: 225, polar: 'win' },
      { label: 'Midnight alley protection $X', type: 'cash', baseVal: 160, polar: 'win' },
      { label: 'Casino cash cage escort $X', type: 'cash', baseVal: 190, polar: 'win' },
      { label: 'Recovered stolen jewelry $X', type: 'cash', baseVal: 230, polar: 'win' },
    ],
    losses: [
      { label: 'Caught with dirty strap $X loss', type: 'cash', baseVal: -175, polar: 'loss' },
      { label: 'Shootout crossfire — Get shot', type: 'get_shot', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Assault charge bailout $X loss', type: 'cash', baseVal: -150, polar: 'loss' },
      { label: 'Botched trap drop $X loss', type: 'cash', baseVal: -135, polar: 'loss' },
      { label: 'Crooked Vice shakedown $X loss', type: 'cash', baseVal: -120, polar: 'loss' },
      { label: 'Hennessy & bottle tab $X loss', type: 'cash', baseVal: -95, polar: 'loss' },
      { label: 'Drug habit $X e/4 turns loss', type: 'job', baseVal: -45, interval: 4, polar: 'loss' },
      { label: 'Kevlar vest & ammo bill $X loss', type: 'cash', baseVal: -110, polar: 'loss' },
      { label: 'Bouncer lawsuit settle $X loss', type: 'cash', baseVal: -165, polar: 'loss' },
      { label: 'Holding cell overnight — Lose 1 turn', type: 'lose_turn', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Rival ambush jump — lose 1/2 $$$', type: 'rob_half', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Stolen SUV impound fee $X loss', type: 'cash', baseVal: -145, polar: 'loss' },
      { label: 'Bad stash quality refund $X loss', type: 'cash', baseVal: -130, polar: 'loss' },
    ],
    utilities: [
      { label: 'Street shakedown $X', type: 'cash', baseVal: 160, polar: 'win' },
      { label: 'Corner dead quiet — nothing', type: 'nothing', baseVal: 0, polar: 'neutral', noScale: true },
    ],
  },
  Pimp: {
    wins: [
      { label: 'Flip chrome rims & Vogues $X', type: 'cash', baseVal: 175, polar: 'win' },
      { label: 'Backroom Cee-Lo sweep $X', type: 'cash', baseVal: 145, polar: 'win' },
      { label: 'Pawn rival’s Cuban link $X', type: 'cash', baseVal: 160, polar: 'win' },
      { label: 'PAYDAY', type: 'payday', baseVal: 0, polar: 'win', noScale: true },
      { label: 'After-hours dice cut $X e/4 turns', type: 'job', baseVal: 100, interval: 4, polar: 'win' },
      { label: 'Sling custom mink coats $X', type: 'cash', baseVal: 135, polar: 'win' },
      { label: 'VIP poker table sting $X', type: 'cash', baseVal: 200, polar: 'win' },
      { label: 'Detail & tint corner lot $X e/4 turns', type: 'job', baseVal: 85, interval: 4, polar: 'win' },
      { label: 'Collect late street tax $X', type: 'cash', baseVal: 115, polar: 'win' },
      { label: 'Barbershop weekend rake $X e/4 turns', type: 'job', baseVal: 95, interval: 4, polar: 'win' },
      { label: 'Resold vintage Cadillac $X', type: 'cash', baseVal: 215, polar: 'win' },
      { label: 'Players Ball trophy bet $X', type: 'cash', baseVal: 190, polar: 'win' },
      { label: 'Underground dog fight win $X', type: 'cash', baseVal: 155, polar: 'win' },
      { label: 'Chop shop bumper flip $X', type: 'cash', baseVal: 180, polar: 'win' },
      { label: 'Club promoter guestlist cut $X', type: 'cash', baseVal: 140, polar: 'win' },
      { label: 'Won pink slip in drag race $X', type: 'cash', baseVal: 225, polar: 'win' },
      { label: 'Hustled tourist at pool hall $X', type: 'cash', baseVal: 125, polar: 'win' },
      { label: 'Sell designer shades out trunk $X', type: 'cash', baseVal: 130, polar: 'win' },
    ],
    losses: [
      { label: 'Haters set him up — Get shot', type: 'get_shot', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Baby mama court hearing $X loss', type: 'cash', baseVal: -140, polar: 'loss' },
      { label: 'Vice sting bailout $X loss', type: 'cash', baseVal: -185, polar: 'loss' },
      { label: 'Caddy transmission blew $X loss', type: 'cash', baseVal: -125, polar: 'loss' },
      { label: 'Dice game setup — lose all $$$', type: 'rob_all', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'High-roller strip club tab $X loss', type: 'cash', baseVal: -110, polar: 'loss' },
      { label: 'Hospital stitches — Lose 1 turn', type: 'lose_turn', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Crooked precinct payoff $X loss', type: 'cash', baseVal: -160, polar: 'loss' },
      { label: 'Gator shoes ruined in rain $X loss', type: 'cash', baseVal: -95, polar: 'loss' },
      { label: 'Towed whip impound fee $X loss', type: 'cash', baseVal: -135, polar: 'loss' },
      { label: 'Snatched gold cane at club $X loss', type: 'cash', baseVal: -150, polar: 'loss' },
      { label: 'Powder nose binge $X loss', type: 'cash', baseVal: -120, polar: 'loss' },
      { label: 'Lost high-stakes poker hand $X loss', type: 'cash', baseVal: -170, polar: 'loss' },
      { label: 'Jumped outside liquor store — lose 1/2 $$$', type: 'rob_half', baseVal: 0, polar: 'loss', noScale: true },
    ],
    utilities: [
      { label: 'Dice roll windfall $X', type: 'cash', baseVal: 150, polar: 'win' },
      { label: 'Cruising the strip — nothing', type: 'nothing', baseVal: 0, polar: 'neutral', noScale: true },
    ],
  },
  Kingpin: {
    wins: [
      { label: 'Wholesale brick flip $X', type: 'cash', baseVal: 325, polar: 'win' },
      { label: 'Storefront laundromat $X e/4 turns', type: 'job', baseVal: 200, interval: 4, polar: 'win' },
      { label: 'PAYDAY', type: 'payday', baseVal: 0, polar: 'win', noScale: true },
      { label: 'Persuade hoe', type: 'persuade_hoe', baseVal: 0, polar: 'win', noScale: true },
      { label: 'Position bodyguard', type: 'pos_bg', baseVal: 0, polar: 'win', noScale: true },
      { label: 'Cartel tribute drop $X', type: 'cash', baseVal: 400, polar: 'win' },
      { label: 'Crooked judge retainer $X', type: 'cash', baseVal: 275, polar: 'win' },
      { label: 'Armored convoy protection cut $X', type: 'cash', baseVal: 355, polar: 'win' },
      { label: 'VIP nightclub silent partner $X e/4 turns', type: 'job', baseVal: 250, interval: 4, polar: 'win' },
      { label: 'Shipping dock container cut $X', type: 'cash', baseVal: 360, polar: 'win' },
      { label: 'City council zoning kickback $X', type: 'cash', baseVal: 295, polar: 'win' },
      { label: 'Shell company dividend $X e/4 turns', type: 'job', baseVal: 225, interval: 4, polar: 'win' },
      { label: 'Casino junket commission $X', type: 'cash', baseVal: 340, polar: 'win' },
      { label: 'Offshore crypto cashout $X', type: 'cash', baseVal: 375, polar: 'win' },
      { label: 'Bribed inspector cleared route $X', type: 'cash', baseVal: 260, polar: 'win' },
      { label: 'Bought out rival’s block $X', type: 'cash', baseVal: 310, polar: 'win' },
      { label: 'Underground fight purse $X', type: 'cash', baseVal: 330, polar: 'win' },
    ],
    losses: [
      { label: 'Federal RICO wiretap fee $X loss', type: 'cash', baseVal: -325, polar: 'loss' },
      { label: 'Cartel hit squad — Get shot', type: 'get_shot', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Pay taxes 10% of all $$$', type: 'tax', baseVal: 0.1, polar: 'loss', noScale: true },
      { label: 'Fed surveillance — Lose 1 turn', type: 'lose_turn', baseVal: 0, polar: 'loss', noScale: true },
      { label: 'Penthouse & yacht party $X loss', type: 'cash', baseVal: -275, polar: 'loss' },
      { label: 'Stash house raided $X loss', type: 'cash', baseVal: -350, polar: 'loss' },
      { label: 'Defense attorney retainer $X loss', type: 'cash', baseVal: -290, polar: 'loss' },
      { label: 'Pay taxes 15% of all $$$', type: 'tax', baseVal: 0.15, polar: 'loss', noScale: true },
      { label: 'Ex-wife mansion settlement $X loss', type: 'cash', baseVal: -315, polar: 'loss' },
      { label: 'Corrupt accountant skimmed $X loss', type: 'cash', baseVal: -260, polar: 'loss' },
    ],
    utilities: [
      { label: 'Downtown protection racket $X', type: 'cash', baseVal: 320, polar: 'win' },
    ],
  },
};

/**
 * Desired target count of WIN cards out of the 4 cards per square,
 * shaped by role skill & street experience:
 * - HIT (rookie): 1–2 wins (~38% good)
 * - Hoe (veteran): 2–3 wins (~57% good)
 * - BG (enforcer): 2–3 wins (~60% good)
 * - Pimp (hustler): 2–3 wins (~63% good)
 * - Kingpin (boss): 3 wins (~73% good)
 * - BB (Bottom Bitch — elite closer): 3–4 wins (~80% good)
 */
function pickPolarityMix(
  role: Role,
  origWin: number,
  neededCards: number,
  origPolar: 'win' | 'loss' | 'neutral',
  rng: () => number,
): Array<'win' | 'loss' | 'utility'> {
  let desiredTotalWins = 2;

  if (role === 'HIT') {
    desiredTotalWins = rng() < 0.45 ? 1 : 2;
    desiredTotalWins = Math.min(2, Math.max(1, desiredTotalWins));
  } else if (role === 'Hoe') {
    desiredTotalWins = rng() < 0.3 ? 3 : 2;
  } else if (role === 'BG') {
    desiredTotalWins = rng() < 0.42 ? 3 : 2;
  } else if (role === 'Pimp') {
    desiredTotalWins = rng() < 0.52 ? 3 : 2;
  } else if (role === 'Kingpin') {
    desiredTotalWins = rng() < 0.85 ? 3 : 2;
  } else if (role === 'BB') {
    desiredTotalWins = origWin === 1 || neededCards === 4 ? (rng() < 0.35 ? 4 : 3) : 3;
  }

  const neededExtraWins = Math.max(0, Math.min(neededCards, desiredTotalWins - origWin));
  const mix: Array<'win' | 'loss' | 'utility'> = [];
  for (let i = 0; i < neededExtraWins; i++) mix.push('win');
  while (mix.length < neededCards) {
    const pool = ROLE_POOLS[role];
    const allowUtility =
      pool.utilities.length > 0 &&
      !mix.includes('utility') &&
      origPolar !== 'neutral' &&
      rng() < 0.14;
    mix.push(allowUtility ? 'utility' : 'loss');
  }
  return mix;
}

const SINGLETON_TYPES = new Set<OutcomeType>([
  'get_shot',
  'cab',
  'payday',
  'free_hit',
  'persuade_hoe',
  'shoot_outsider',
  'rob_outsider_half',
  'kidnap_outsider',
  'pos_bg',
  'rob_all',
  'rob_half',
  'tax',
  'lose_turn',
  'buy_car',
]);

/**
 * Returns the canonical 4-card deck for a given (side, role, coord, deckId):
 * - Deck #1 (Classic Block): Card 0 is the original square outcome from OUTCOMES + 3 twists.
 * - Decks #2–#10: Completely fresh, unique 4-card combinations seeded per edition across the entire game!
 */
export function getMysteryDeckForSquare(
  side: Side,
  role: Role,
  coord: Coord,
  deckId = 1,
): Outcome[] {
  const edition = getMysteryDeckEdition(deckId);
  const seed = hashSeed(`${edition.seedTag}:${side}:${role}:${coord}`);
  const rng = mulberry32(seed);
  const pool = ROLE_POOLS[role];

  const usedLabels = new Set<string>();
  const usedSingletons = new Set<OutcomeType>();
  const cards: Outcome[] = [];

  let origPolar: 'win' | 'loss' | 'neutral' = 'neutral';
  let origWin = 0;
  let neededCards = 4;

  if (edition.keepsClassicOriginal) {
    const original: Outcome = OUTCOMES[side]?.[role]?.[coord] ?? {
      label: 'Quiet block — nothing',
      type: 'nothing',
      val: 0,
    };
    cards.push({ ...original });
    usedLabels.add(original.label.toLowerCase());
    if (SINGLETON_TYPES.has(original.type)) {
      usedSingletons.add(original.type);
    }
    origPolar = classifyOutcomePolarity(original);
    origWin = origPolar === 'win' ? 1 : 0;
    neededCards = 3;
  }

  const targetMix = pickPolarityMix(role, origWin, neededCards, origPolar, rng);

  const pickFrom = (bucket: TemplateOutcome[]): Outcome | null => {
    const shuffled = [...bucket];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    for (const tpl of shuffled) {
      const inst = instantiateTemplate(tpl, side);
      const normLabel = inst.label.toLowerCase();
      if (usedLabels.has(normLabel)) continue;
      if (SINGLETON_TYPES.has(inst.type) && usedSingletons.has(inst.type)) continue;
      usedLabels.add(normLabel);
      if (SINGLETON_TYPES.has(inst.type)) usedSingletons.add(inst.type);
      return inst;
    }
    return null;
  };

  for (const kind of targetMix) {
    const primaryBucket =
      kind === 'win' ? pool.wins : kind === 'utility' ? pool.utilities : pool.losses;
    let picked = pickFrom(primaryBucket);
    if (!picked) {
      picked = pickFrom(kind === 'win' ? pool.losses : pool.wins);
    }
    if (!picked) {
      picked = instantiateTemplate(
        {
          label: kind === 'win' ? 'Side hustle tip $X' : 'Street fine $X loss',
          type: 'cash',
          baseVal: kind === 'win' ? 65 : -65,
          polar: kind === 'win' ? 'win' : 'loss',
        },
        side,
      );
    }
    cards.push(picked);
  }

  return cards;
}

/**
 * Returns the 4 outcomes from the active game's locked Mystery Deck edition,
 * freshly shuffled into random face-down slots (exact 25% odds per card).
 */
export function shuffleMysteryCardsForVisit(
  side: Side,
  role: Role,
  coord: Coord,
  deckId = 1,
): Outcome[] {
  const cards = getMysteryDeckForSquare(side, role, coord, deckId).map((c) => ({ ...c }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function getRoleStakesMeta(role: Role): {
  oddsText: string;
  vibe: string;
} {
  switch (role) {
    case 'HIT':
      return {
        oddsText: 'Rookie Risk · Higher Trap Odds',
        vibe: 'Still learning the block — watch out for stings, stiffed tricks, and setups.',
      };
    case 'Hoe':
      return {
        oddsText: 'Street-Smart · Solid Odds',
        vibe: 'Knows how to hustle a check, though rivals and undercover stings still lurk.',
      };
    case 'BB':
      return {
        oddsText: 'Top Earner · Rarely Misses',
        vibe: 'The Bottom Bitch runs the block — heavily stacked with wins and steady money.',
      };
    case 'BG':
      return {
        oddsText: 'Heavy Muscle · Street Action',
        vibe: 'Security payouts, shakedowns, and outsider hits — watch for crossfire and bail.',
      };
    case 'Pimp':
      return {
        oddsText: 'Playa Hustle · High Upside',
        vibe: 'Paydays, rims, and side jobs mixed with street heat — pick with your gut.',
      };
    case 'Kingpin':
      return {
        oddsText: 'Boss Level · High-Stakes Moves',
        vibe: 'Massive empire scores and power plays — only heavy heat or taxes can clip you.',
      };
  }
}
