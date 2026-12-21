import { COORDS, SIDES } from './config';
import { OUTCOMES } from './outcomes';
import type { Coord, Outcome, OutcomeType, Role, Side } from './types';

export const MYSTERY_DECK_COUNT = 10;

const ALL_ROLES: Role[] = ['HIT', 'Hoe', 'BB', 'BG', 'Pimp', 'Kingpin'];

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
    tagline: 'Original board consequences locked with three unique street twists per spot.',
    seedTag: 'classic-block-v2',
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
    seedTag: 'vice-taskforce-v2',
    keepsClassicOriginal: false,
  },
  {
    id: 4,
    name: 'High-Roller Strip',
    tagline: 'VIP champagne sweeps, celebrity whales, and wild bottle tabs.',
    seedTag: 'high-roller-strip-v2',
    keepsClassicOriginal: false,
  },
  {
    id: 5,
    name: 'Boulevard Hustle',
    tagline: 'Backroom Cee-Lo, chrome rims, pawnshop flips, and street fades.',
    seedTag: 'boulevard-hustle-v2',
    keepsClassicOriginal: false,
  },
  {
    id: 6,
    name: 'Penthouse Suite',
    tagline: 'Yacht weekends, silent partners, crooked judges, and fur sprees.',
    seedTag: 'penthouse-suite-v2',
    keepsClassicOriginal: false,
  },
  {
    id: 7,
    name: 'After-Hours Club',
    tagline: 'Pole nights, door security cuts, backstage tips, and bar blowouts.',
    seedTag: 'after-hours-club-v2',
    keepsClassicOriginal: false,
  },
  {
    id: 8,
    name: 'Iron Block',
    tagline: 'Rival ambushes, shakedowns, brick escorts, and turf crossfire.',
    seedTag: 'iron-block-v2',
    keepsClassicOriginal: false,
  },
  {
    id: 9,
    name: 'Neon Cashout',
    tagline: 'Fast paydays, new recruits, wiretaps, and luxury import deals.',
    seedTag: 'neon-cashout-v2',
    keepsClassicOriginal: false,
  },
  {
    id: 10,
    name: 'Empire Finale',
    tagline: 'All-out legend edition packed with big scores and brutal twists.',
    seedTag: 'empire-finale-v2',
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
  const step = abs >= 100 ? 25 : 5;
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

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Normalized stem used to detect both exact duplicates and
 * same-scenario-different-dollar duplicates across an entire deck.
 */
function normalizeOutcomeStem(label: string): string {
  return label
    .toLowerCase()
    .replace(/\$[\d,]+/g, '')
    .replace(/e\/\d+\s*turns?/g, '')
    .replace(/\b\d+%\b/g, '')
    .replace(/\blose\s+1\s+turn\b|\blose\s+turn\b/g, '')
    .replace(/\blose\s+1\/2\s*\$*/g, '')
    .replace(/\blose\s+all\s*\$*/g, '')
    .replace(/\b(loss|win)\b/g, '')
    .replace(/[^a-z]+/g, ' ')
    .trim();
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
 * Completely disjoint venue & landmark pools for each side.
 * Zero overlap between North, West, South, and East so characters on
 * different sides of the board never see the same street, club, or business.
 */
const SIDE_VENUES: Record<Side, string[]> = {
  North: [
    'Uptown', 'Old Town', 'Elm St', 'Canal', 'Depot', 'Railside', 'Brickyard', 'Midtown',
    'Gaslight', 'Market St', 'Overpass', 'Main St', 'Station Row', 'Northgate', 'Millhouse', 'Cobblestone',
    'Parkview', 'Ironbridge', 'Clocktower', 'Harborview', 'Ferry Dock', 'Foundry', 'Boiler Room', 'Maple Ave',
    'Bellview', 'Lantern St', 'Stonebridge', 'Quarry Rd', 'Warehouse 4', 'Coal Yard', 'Elmwood', 'Union Sq',
  ],
  West: [
    'Sunset', 'Palms', 'Marina', 'Canyon', 'Bayview', 'Boardwalk', 'Cedar', 'Pacific',
    'Promenade', 'Terrace', 'Westgate', 'Vine St', 'Mesa', 'Arcade', 'Plaza', 'Lagoon',
    'Driftwood', 'Palm Grove', 'Coastline', 'Hillcrest', 'Fairway', 'Solstice', 'Bayside', 'Malibu Row',
    'Sunnyside', 'Catalina', 'Vista Point', 'Harbor West', 'Pier West', 'Coral Ave', 'Zephyr', 'Westwind',
  ],
  South: [
    'Southside', 'Crossroads', 'Velvet Row', 'Cypress', 'Peachtree', 'Magnolia', 'Riverside', 'Junction',
    'Bayou', 'Redlight', 'Sugarhill', 'Grove', 'Alamo', 'Broad St', 'Mirage', 'Neon Mile',
    'Delta Ave', 'Cottonwood', 'Savannah', 'Dixie Sq', 'Pecan St', 'Veranda', 'Laneway', 'Redwood',
    'Bourbon St', 'Honeysuckle', 'Pinecrest', 'Creekside', 'Sycamore', 'Laredo', 'Memphis Sq', 'Palmetto',
  ],
  East: [
    'Eastside', 'Gold Coast', 'Penthouse', 'Skyline', 'Dockside', 'Diamond Row', 'Harbor East', 'Empire',
    'Regency', 'Crown Ave', 'Sterling', 'Monarch', 'Pier 9', 'Velvet Tower', 'Exchange', 'Upper Deck',
    'Beacon Hill', 'Wall St Row', 'Sovereign', 'Astoria', 'Madison Row', 'Marble Hall', 'Imperial', 'Gilded Row',
    'Tribeca', 'Capitol Sq', 'Biltmore', 'Savoy', 'Mayfair', 'Onyx Tower', 'Crestline', 'Grand Pier',
  ],
};

/**
 * Extra disjoint timing/style tags per deck edition so decks 1–10 feel distinct
 * and never collide across slots even on dense squares.
 */
const DECK_FLAVORS: Record<number, string[]> = {
  1: ['Block', 'Corner', 'Classic', 'Original', 'Local', 'Evening'],
  2: ['Midnight', 'Velvet', 'Late-Night', 'Moonlit', 'Afterdark', 'Candlelit'],
  3: ['Precinct', 'Undercover', 'Subpoena', 'Back-Alley', 'Warrant', 'Siren'],
  4: ['VIP', 'High-Roller', 'Champagne', 'Bottle', 'Jackpot', 'Velvet-Rope'],
  5: ['Chrome', 'Dice', 'Pawn', 'Boulevard', 'Hustle', 'Side-Lot'],
  6: ['Suite', 'Yacht', 'Gala', 'Private', 'Executive', 'Charter'],
  7: ['Backstage', 'After-Hours', 'Stage', 'Greenroom', 'Spotlight', 'Encore'],
  8: ['Iron', 'Armored', 'Turf', 'Crossfire', 'Lockdown', 'Enforcer'],
  9: ['Neon', 'Wire', 'Express', 'Flash', 'Quick-Drop', 'Cashout'],
  10: ['Syndicate', 'Legend', 'Apex', 'Finale', 'Dynasty', 'Crown'],
};

interface ActionDef {
  text: string;
  baseVal: number;
  interval?: number;
}

/**
 * Disjoint action pools per role.
 * Every role has its own unique vocabulary for wins, jobs, losses, bad jobs, and special plays.
 */
const ROLE_DATA: Record<
  Role,
  {
    wins: ActionDef[];
    losses: ActionDef[];
    jobsBySide: Record<Side, ActionDef[]>;
    badJobs: ActionDef[];
    getShots: string[];
    robAlls: string[];
    robHalfs: string[];
    loseTurns: string[];
    nothings: string[];
    paydays?: string[];
    freeHits?: string[];
    persuadeHoes?: string[];
    posBgs?: string[];
    shootOutsiders?: string[];
    robOutsiders?: string[];
    kidnapOutsiders?: string[];
    taxes?: Array<{ text: string; rate: number }>;
  }
> = {
  HIT: {
    wins: [
      { text: 'late-night trick', baseVal: 60 },
      { text: 'amateur pole tip', baseVal: 75 },
      { text: 'lifted Rolex cashout', baseVal: 95 },
      { text: 'motel double date', baseVal: 110 },
      { text: 'truck stop hustle', baseVal: 55 },
      { text: 'bachelorette tip jar', baseVal: 70 },
      { text: 'convention lobby wink', baseVal: 90 },
      { text: 'golf caddy wallet scoop', baseVal: 80 },
      { text: 'diner booth sweet talk', baseVal: 50 },
      { text: 'airport bar sugar tip', baseVal: 120 },
      { text: 'car show hostess fee', baseVal: 100 },
      { text: 'video extra cameo', baseVal: 115 },
      { text: 'sold trick his bracelet', baseVal: 75 },
      { text: 'bowling alley flirt tip', baseVal: 65 },
      { text: 'night bus commuter trick', baseVal: 55 },
      { text: 'arcade date windfall', baseVal: 85 },
      { text: 'karaoke room tip roll', baseVal: 90 },
      { text: 'late diner quickie', baseVal: 60 },
      { text: 'rooftop mixer wink', baseVal: 105 },
      { text: 'weekend motel tip', baseVal: 95 },
      { text: 'valet pickup bonus', baseVal: 70 },
      { text: 'sports bar regular tip', baseVal: 80 },
      { text: 'poolside chat payout', baseVal: 100 },
      { text: 'thrift flip resale', baseVal: 65 },
    ],
    losses: [
      { text: 'stiffed by cheap trick', baseVal: -55 },
      { text: 'vice decoy sting fine', baseVal: -95 },
      { text: 'snapped heels & weave', baseVal: -45 },
      { text: 'snitched at motel desk', baseVal: -75 },
      { text: 'rookie bar tab blowout', baseVal: -65 },
      { text: 'lost purse in rideshare', baseVal: -60 },
      { text: 'mall wig shoplift ticket', baseVal: -50 },
      { text: 'bogus hundred bill', baseVal: -80 },
      { text: 'pepper-sprayed by ex', baseVal: -70 },
      { text: 'clinic penicillin bill', baseVal: -85 },
      { text: 'doorman bag penalty', baseVal: -40 },
      { text: 'bounced Uber charge', baseVal: -50 },
      { text: 'spilled drink dress bill', baseVal: -65 },
      { text: 'curfew ticket citation', baseVal: -55 },
      { text: 'broken phone screen', baseVal: -75 },
      { text: 'towed hatchback fee', baseVal: -90 },
      { text: 'bad dye job redo', baseVal: -45 },
      { text: 'missed deposit forfeit', baseVal: -60 },
      { text: 'fake coach bag scam', baseVal: -70 },
      { text: 'meter maid boot fee', baseVal: -55 },
    ],
    jobsBySide: {
      North: [
        { text: 'diner night waitress shift', baseVal: 45, interval: 4 },
        { text: 'coat check tip shift', baseVal: 50, interval: 4 },
        { text: 'laundry folding side gig', baseVal: 40, interval: 4 },
        { text: 'morning bakery counter', baseVal: 45, interval: 4 },
      ],
      West: [
        { text: 'boardwalk flyer gig', baseVal: 50, interval: 4 },
        { text: 'coffee kiosk shift', baseVal: 55, interval: 4 },
        { text: 'beachfront towel desk', baseVal: 45, interval: 4 },
        { text: 'promo wristband shift', baseVal: 50, interval: 4 },
      ],
      South: [
        { text: 'honky-tonk tray shift', baseVal: 50, interval: 4 },
        { text: 'pool hall rack girl gig', baseVal: 55, interval: 4 },
        { text: 'roadhouse barback run', baseVal: 45, interval: 4 },
        { text: 'fish fry register shift', baseVal: 50, interval: 4 },
      ],
      East: [
        { text: 'champagne cart runner', baseVal: 55, interval: 4 },
        { text: 'valet booth greeter', baseVal: 60, interval: 4 },
        { text: 'cloakroom hostess shift', baseVal: 50, interval: 4 },
        { text: 'hotel lobby escort desk', baseVal: 65, interval: 4 },
      ],
    },
    badJobs: [
      { text: 'Fall in love rookie tab', baseVal: -30, interval: 4 },
      { text: 'Fall in love motel lease', baseVal: -35, interval: 4 },
      { text: 'Fall in love phone bill', baseVal: -25, interval: 4 },
      { text: 'Drug habit late night', baseVal: -35, interval: 4 },
    ],
    getShots: [
      'caught in alley crossfire',
      'stray shot outside motel',
      'corner turf drive-by',
      'wrong-place ambush fire',
    ],
    robAlls: [
      'corner pickpocket cleanout',
      'motel bag snatch wipeout',
      'back-alley mugging sweep',
    ],
    robHalfs: [
      'rival rookie jump half-cut',
      'bus stop purse snatch',
      'alleyway crew ambush',
    ],
    loseTurns: [
      'county holding overnight',
      'clinic recovery rest',
      'missed bus stranded',
    ],
    nothings: [
      'slow rainy corner — nothing',
      'patrol cruiser passed — laid low',
      'empty motel lot — quiet',
    ],
  },
  Hoe: {
    wins: [
      { text: 'hotel high-roller date', baseVal: 140 },
      { text: 'champagne booth booking', baseVal: 165 },
      { text: 'financed trick wallet', baseVal: 185 },
      { text: 'bachelor suite sweep', baseVal: 210 },
      { text: 'out-of-town baller tip', baseVal: 150 },
      { text: 'after-hours escort run', baseVal: 125 },
      { text: 'jacuzzi suite booking', baseVal: 195 },
      { text: 'swiped lawyer gold clip', baseVal: 175 },
      { text: 'weekend flight envelope', baseVal: 220 },
      { text: 'birthday client envelope', baseVal: 155 },
      { text: 'limousine cruise date', baseVal: 160 },
      { text: 'boutique resale score', baseVal: 130 },
      { text: 'athlete suite tip', baseVal: 205 },
      { text: 'pawned sneaky link chain', baseVal: 170 },
      { text: 'steakhouse escort fee', baseVal: 145 },
      { text: 'golf resort weekend tip', baseVal: 190 },
      { text: 'executive mixer date', baseVal: 165 },
      { text: 'velvet booth repeat tip', baseVal: 180 },
      { text: 'cabaret backstage tip', baseVal: 150 },
      { text: 'hotel bar whale scoop', baseVal: 200 },
      { text: 'private spa escort', baseVal: 175 },
      { text: 'wedding guest bonus', baseVal: 140 },
      { text: 'suite champagne tip', baseVal: 185 },
      { text: 'red-eye layover date', baseVal: 160 },
    ],
    losses: [
      { text: 'vice decoy bust fine', baseVal: -140 },
      { text: 'rival hoe brawl bill', baseVal: -90 },
      { text: 'lashes & boutique spree', baseVal: -115 },
      { text: 'late powder party bill', baseVal: -105 },
      { text: 'bailed crooked client', baseVal: -125 },
      { text: 'luxury spa & nails bill', baseVal: -95 },
      { text: 'hotel mirror damage fee', baseVal: -110 },
      { text: 'gas station bag snatch', baseVal: -130 },
      { text: 'informant hush payoff', baseVal: -155 },
      { text: 'tipsy roulette spin loss', baseVal: -120 },
      { text: 'dropped diamond stud', baseVal: -85 },
      { text: 'room service chargeback', baseVal: -100 },
      { text: 'salon lace-front redo', baseVal: -115 },
      { text: 'missed flight rebook', baseVal: -135 },
      { text: 'counterfeit designer purse', baseVal: -90 },
      { text: 'valet fender ding bill', baseVal: -110 },
      { text: 'club coat theft loss', baseVal: -95 },
      { text: 'hotel late checkout fee', baseVal: -80 },
      { text: 'cancelled retainer penalty', baseVal: -125 },
      { text: 'late night valet detour tab', baseVal: -85 },
    ],
    jobsBySide: {
      North: [
        { text: 'cabaret pole residency', baseVal: 70, interval: 4 },
        { text: 'motel front referral cut', baseVal: 75, interval: 4 },
        { text: 'late lounge dancer retainer', baseVal: 65, interval: 4 },
        { text: 'billiard hall hostess cut', baseVal: 70, interval: 4 },
      ],
      West: [
        { text: 'marina charter hostess', baseVal: 80, interval: 4 },
        { text: 'surf club VIP server', baseVal: 75, interval: 4 },
        { text: 'rooftop deck dancer cut', baseVal: 85, interval: 4 },
        { text: 'coastal lounge booking', baseVal: 70, interval: 4 },
      ],
      South: [
        { text: 'parlor house hostess cut', baseVal: 80, interval: 4 },
        { text: 'jazz supper club dancer', baseVal: 75, interval: 4 },
        { text: 'riverboat card-room gig', baseVal: 85, interval: 4 },
        { text: 'velvet booth concierge', baseVal: 90, interval: 4 },
      ],
      East: [
        { text: 'penthouse salon residency', baseVal: 95, interval: 4 },
        { text: 'private gallery hostess', baseVal: 90, interval: 4 },
        { text: 'skyline cigar girl cut', baseVal: 100, interval: 4 },
        { text: 'yacht dock greeter gig', baseVal: 85, interval: 4 },
      ],
    },
    badJobs: [
      { text: 'Drug habit late binge', baseVal: -40, interval: 4 },
      { text: 'Drug habit VIP tab', baseVal: -45, interval: 4 },
      { text: 'Fall in love club lease', baseVal: -40, interval: 4 },
      { text: 'Drug habit motel run', baseVal: -50, interval: 4 },
    ],
    getShots: [
      'parking lot drive-by hit',
      'motel stairwell crossfire',
      'jealous date gunfire',
      'club exit ambush shot',
    ],
    robAlls: [
      'hotel safe empty sweep',
      'alley drop robbery cleanout',
      'rival crew room raid',
    ],
    robHalfs: [
      'penthouse robe & dash',
      'hallway purse hold-up',
      'backroom dice ambush',
    ],
    loseTurns: [
      'detained overnight cell',
      'flu bed rest night',
      'delayed flight layover',
    ],
    nothings: [
      'quiet strip tonight — nothing',
      'rain cleared the block — nothing',
      'slow Sunday lobby — nothing',
    ],
    freeHits: [
      'mentor street rookie',
      'spot sharp new recruit',
      'bring cousin onto block',
    ],
  },
  BB: {
    wins: [
      { text: 'whale suite takeover', baseVal: 225 },
      { text: 'bottle-service VIP cut', baseVal: 190 },
      { text: 'skimmed Amex bar tab', baseVal: 250 },
      { text: 'celebrity suite booking', baseVal: 275 },
      { text: 'crew corner tax sweep', baseVal: 175 },
      { text: 'luxury yacht weekend', baseVal: 300 },
      { text: 'high-limit poker hostess', baseVal: 240 },
      { text: 'black-card kickback', baseVal: 215 },
      { text: 'label after-party sweep', baseVal: 260 },
      { text: 'private jet retainer', baseVal: 310 },
      { text: 'box seat suite takeover', baseVal: 235 },
      { text: 'clean wire-drop fee', baseVal: 200 },
      { text: 'fake magnum bottle flip', baseVal: 185 },
      { text: 'diamond salon hush tip', baseVal: 220 },
      { text: 'auction gala whale fee', baseVal: 265 },
      { text: 'skybox weekend envelope', baseVal: 290 },
      { text: 'estate pool party cut', baseVal: 245 },
      { text: 'casino host comp cashout', baseVal: 230 },
      { text: 'vip concierge override', baseVal: 205 },
      { text: 'penthouse keycard bonus', baseVal: 255 },
      { text: 'boutique buyer commission', baseVal: 195 },
      { text: 'chauffeur referral cut', baseVal: 180 },
      { text: 'executive gala closer', baseVal: 280 },
      { text: 'midnight suite closer', baseVal: 270 },
    ],
    losses: [
      { text: 'designer fur & Birkin bill', baseVal: -180 },
      { text: 'high-stakes sting bail', baseVal: -220 },
      { text: 'crooked detective payoff', baseVal: -150 },
      { text: 'VIP bottle service tab', baseVal: -160 },
      { text: 'penthouse valet crash', baseVal: -145 },
      { text: 'suite cleanup penalty', baseVal: -170 },
      { text: 'rival sabotage fine', baseVal: -195 },
      { text: 'first-class bag stolen', baseVal: -165 },
      { text: 'designer heel blowout', baseVal: -140 },
      { text: 'spa suite overcharge', baseVal: -155 },
      { text: 'charter cancellation fee', baseVal: -185 },
      { text: 'damaged couture dress', baseVal: -175 },
      { text: 'missed wire bank fee', baseVal: -160 },
      { text: 'bounced client check', baseVal: -190 },
      { text: 'jewelry appraisal scam', baseVal: -170 },
      { text: 'private security overage', baseVal: -145 },
    ],
    jobsBySide: {
      North: [
        { text: 'uptown talent desk cut', baseVal: 100, interval: 4 },
        { text: 'loft lounge booking cut', baseVal: 110, interval: 4 },
        { text: 'stable roster fee', baseVal: 95, interval: 4 },
        { text: 'north boutique ledger', baseVal: 105, interval: 4 },
      ],
      West: [
        { text: 'coastal agency dispatch', baseVal: 115, interval: 4 },
        { text: 'sunset villa booking fee', baseVal: 120, interval: 4 },
        { text: 'marina hostess syndicate', baseVal: 110, interval: 4 },
        { text: 'palm terrace host desk', baseVal: 125, interval: 4 },
      ],
      South: [
        { text: 'magnolia escort ledger', baseVal: 120, interval: 4 },
        { text: 'parlor roster commission', baseVal: 125, interval: 4 },
        { text: 'riverfront suite office', baseVal: 115, interval: 4 },
        { text: 'velvet lounge booking co', baseVal: 130, interval: 4 },
      ],
      East: [
        { text: 'gilded concierge agency', baseVal: 140, interval: 4 },
        { text: 'empire executive roster', baseVal: 150, interval: 4 },
        { text: 'penthouse dispatch desk', baseVal: 135, interval: 4 },
        { text: 'diamond gala retainer', baseVal: 145, interval: 4 },
      ],
    },
    badJobs: [
      { text: 'Fall in love penthouse tab', baseVal: -75, interval: 4 },
      { text: 'Drug habit couture run', baseVal: -80, interval: 4 },
      { text: 'Fall in love yacht lease', baseVal: -70, interval: 4 },
    ],
    getShots: [
      'jealous ex lobby ambush',
      'balcony sniper scare',
      'rival limousine crossfire',
      'gala valet shooting',
    ],
    robAlls: [
      'safe deposit heist wipe',
      'suite vault cleanout',
    ],
    robHalfs: [
      'blackmail photo payout',
      'courier bag intercept',
    ],
    loseTurns: [
      'subpoena hearing delay',
      'customs hold overnight',
      'hospital rest order',
    ],
    nothings: [
      'quiet executive suite — nothing',
      'slow gala evening — nothing',
    ],
    freeHits: [
      'train rising star rookie',
      'recruit VIP lounge newbie',
      'scout fresh block talent',
    ],
  },
  BG: {
    wins: [
      { text: 'VIP door security fee', baseVal: 140 },
      { text: 'overdue vigorish collect', baseVal: 185 },
      { text: 'armored brick escort', baseVal: 215 },
      { text: 'rival dealer shakedown', baseVal: 165 },
      { text: 'heavy package drop', baseVal: 195 },
      { text: 'backstage rapper guard', baseVal: 205 },
      { text: 'duffel bag courier run', baseVal: 175 },
      { text: 'dice scam breakup fee', baseVal: 150 },
      { text: 'seized rival stash flip', baseVal: 225 },
      { text: 'alley watch protection', baseVal: 160 },
      { text: 'cash cage escort pay', baseVal: 190 },
      { text: 'recovered stolen chain', baseVal: 230 },
      { text: 'midnight gate watch', baseVal: 145 },
      { text: 'vault truck shadow pay', baseVal: 210 },
      { text: 'warehouse lockup guard', baseVal: 155 },
      { text: 'pawn courier detail', baseVal: 170 },
      { text: 'high-stakes room watch', baseVal: 200 },
      { text: 'late poker game bouncer', baseVal: 165 },
      { text: 'debt collector bonus', baseVal: 185 },
      { text: 'truck yard night watch', baseVal: 175 },
      { text: 'backdoor key guard fee', baseVal: 150 },
      { text: 'recovered whip bounty', baseVal: 220 },
      { text: 'vip garage sweep pay', baseVal: 160 },
      { text: 'dock crate escort fee', baseVal: 205 },
    ],
    losses: [
      { text: 'dirty strap ticket fine', baseVal: -175 },
      { text: 'assault charge bailout', baseVal: -150 },
      { text: 'botched trap drop loss', baseVal: -135 },
      { text: 'vice squad shakedown', baseVal: -120 },
      { text: 'heavy bottle tab bill', baseVal: -95 },
      { text: 'kevlar vest & ammo bill', baseVal: -110 },
      { text: 'bouncer lawsuit settle', baseVal: -165 },
      { text: 'SUV impound tow fee', baseVal: -145 },
      { text: 'bad batch refund loss', baseVal: -130 },
      { text: 'broken door repair bill', baseVal: -105 },
      { text: 'hospital stitch bill', baseVal: -140 },
      { text: 'lost radio gear fine', baseVal: -90 },
      { text: 'tinted window citation', baseVal: -85 },
      { text: 'missed escort penalty', baseVal: -125 },
      { text: 'nightclub glass breakage', baseVal: -115 },
      { text: 'attorney bail retainer', baseVal: -160 },
    ],
    jobsBySide: {
      North: [
        { text: 'depot door contract', baseVal: 80, interval: 4 },
        { text: 'rail yard night watch', baseVal: 85, interval: 4 },
        { text: 'foundry gate guard post', baseVal: 90, interval: 4 },
        { text: 'market lot patrol fee', baseVal: 75, interval: 4 },
      ],
      West: [
        { text: 'marina pier guard detail', baseVal: 90, interval: 4 },
        { text: 'sunset velvet rope post', baseVal: 95, interval: 4 },
        { text: 'canyon garage watchman', baseVal: 85, interval: 4 },
        { text: 'arcade door security', baseVal: 80, interval: 4 },
      ],
      South: [
        { text: 'bayou warehouse detail', baseVal: 95, interval: 4 },
        { text: 'roadhouse bounce contract', baseVal: 90, interval: 4 },
        { text: 'crossroads vault guard', baseVal: 100, interval: 4 },
        { text: 'riverfront escort route', baseVal: 85, interval: 4 },
      ],
      East: [
        { text: 'diamond lobby post', baseVal: 110, interval: 4 },
        { text: 'pier 9 crate security', baseVal: 105, interval: 4 },
        { text: 'penthouse door contract', baseVal: 115, interval: 4 },
        { text: 'skyline armored shift', baseVal: 120, interval: 4 },
      ],
    },
    badJobs: [
      { text: 'Drug habit night watch', baseVal: -45, interval: 4 },
      { text: 'Drug habit bar tab', baseVal: -50, interval: 4 },
      { text: 'Drug habit trap dip', baseVal: -55, interval: 4 },
    ],
    getShots: [
      'shootout alley crossfire',
      'loading dock ambush shot',
      'rival sniper door hit',
      'stash house fire exchange',
    ],
    robAlls: [
      'trunk duffel jacked',
      'armored car hijack wipe',
    ],
    robHalfs: [
      'rival jump split stash',
      'garage ambush half-loss',
    ],
    loseTurns: [
      'holding cell overnight',
      'tactical concussion rest',
      'precinct questioning hold',
    ],
    nothings: [
      'corner dead quiet — nothing',
      'empty loading dock — nothing',
    ],
    shootOutsiders: [
      'clear outsider off door',
      'check rival on perimeter',
      'ambush scout in alley',
      'enforce turf line shot',
    ],
    robOutsiders: [
      'shakedown rival duffel',
      'strip outsider bankroll',
      'collect turf fine cash',
    ],
    kidnapOutsiders: [
      'snatch rival lookout',
      'bag outsider at curb',
      'pull trespasser in van',
    ],
  },
  Pimp: {
    wins: [
      { text: 'chrome rims & Vogues flip', baseVal: 175 },
      { text: 'backroom Cee-Lo sweep', baseVal: 145 },
      { text: 'rival Cuban link pawn', baseVal: 160 },
      { text: 'custom mink coat flip', baseVal: 135 },
      { text: 'VIP poker table sting', baseVal: 200 },
      { text: 'overdue street tax win', baseVal: 115 },
      { text: 'vintage Cadillac flip', baseVal: 215 },
      { text: 'players ball trophy bet', baseVal: 190 },
      { text: 'kennel side bet win', baseVal: 155 },
      { text: 'chop shop bumper flip', baseVal: 180 },
      { text: 'promoter guestlist cut', baseVal: 140 },
      { text: 'drag race pink slip win', baseVal: 225 },
      { text: 'pool hall hustle win', baseVal: 125 },
      { text: 'trunk shades blowout', baseVal: 130 },
      { text: 'gator shoe resale flip', baseVal: 145 },
      { text: 'gold tooth jeweler flip', baseVal: 165 },
      { text: 'custom stereo bay flip', baseVal: 150 },
      { text: 'craps corner fade win', baseVal: 185 },
      { text: 'auction classic whip win', baseVal: 210 },
      { text: 'late boxing side bet', baseVal: 170 },
      { text: 'watch box quick trade', baseVal: 155 },
      { text: 'VIP parking lot hustle', baseVal: 120 },
      { text: 'custom suit trunk sale', baseVal: 135 },
      { text: 'domino tournament pot', baseVal: 160 },
    ],
    losses: [
      { text: 'baby mama court fee', baseVal: -140 },
      { text: 'vice sting bailout', baseVal: -185 },
      { text: 'Caddy transmission blew', baseVal: -125 },
      { text: 'high-roller lounge tab', baseVal: -110 },
      { text: 'crooked precinct payoff', baseVal: -160 },
      { text: 'gator shoes rain ruined', baseVal: -95 },
      { text: 'towed whip impound fee', baseVal: -135 },
      { text: 'snatched gold cane bill', baseVal: -150 },
      { text: 'late powder binge bill', baseVal: -120 },
      { text: 'bad poker bluff loss', baseVal: -170 },
      { text: 'scratched pearlescent paint', baseVal: -105 },
      { text: 'missed alimony payment', baseVal: -155 },
      { text: 'broken fur zipper repair', baseVal: -90 },
      { text: 'blown hydraulic pump', baseVal: -140 },
      { text: 'fake diamond chain swap', baseVal: -165 },
      { text: 'overbooked motel fine', baseVal: -100 },
    ],
    /**
     * Disjoint Pimp jobs per side — so a Southside Pimp can NEVER get the same
     * job business as an Eastside, Westside, or Northside Pimp!
     */
    jobsBySide: {
      North: [
        { text: 'corner barbershop chair', baseVal: 85, interval: 4 },
        { text: 'tire patch garage bay', baseVal: 90, interval: 4 },
        { text: 'sneaker shine kiosk', baseVal: 80, interval: 4 },
        { text: 'coin laundromat machines', baseVal: 95, interval: 4 },
        { text: 'bodega ATM surcharge', baseVal: 85, interval: 4 },
        { text: 'parking lot toll booth', baseVal: 100, interval: 4 },
      ],
      West: [
        { text: 'window tint shop bay', baseVal: 95, interval: 4 },
        { text: 'boardwalk arcade cabs', baseVal: 90, interval: 4 },
        { text: 'car wash detail line', baseVal: 100, interval: 4 },
        { text: 'rim polish warehouse', baseVal: 105, interval: 4 },
        { text: 'skate & sneaker resale', baseVal: 85, interval: 4 },
        { text: 'beach valet contract', baseVal: 110, interval: 4 },
      ],
      South: [
        { text: 'pool hall table rake', baseVal: 100, interval: 4 },
        { text: 'smokehouse patio bar', baseVal: 95, interval: 4 },
        { text: 'car audio bass shop', baseVal: 105, interval: 4 },
        { text: 'smoke & vape storefront', baseVal: 90, interval: 4 },
        { text: 'backroom domino house', baseVal: 110, interval: 4 },
        { text: 'custom paint booth', baseVal: 100, interval: 4 },
      ],
      East: [
        { text: 'cigar lounge door cut', baseVal: 120, interval: 4 },
        { text: 'luxury watch brokerage', baseVal: 130, interval: 4 },
        { text: 'private valet fleet', baseVal: 115, interval: 4 },
        { text: 'custom tailor showroom', baseVal: 125, interval: 4 },
        { text: 'wine cellar storage', baseVal: 110, interval: 4 },
        { text: 'equity trading desk', baseVal: 135, interval: 4 },
      ],
    },
    badJobs: [
      { text: 'Drug habit dice binge', baseVal: -50, interval: 4 },
      { text: 'Fall in love caddy lease', baseVal: -55, interval: 4 },
      { text: 'Drug habit late tab', baseVal: -45, interval: 4 },
    ],
    getShots: [
      'haters alley setup shot',
      'valet lot drive-by fire',
      'dice game crossfire hit',
      'club curb ambush shot',
    ],
    robAlls: [
      'loaded dice setup cleanout',
      'trunk bankroll hijacked',
      'motel safe wipeout',
    ],
    robHalfs: [
      'liquor store jump half',
      'garage stickup split',
      'barbershop ambush cut',
    ],
    loseTurns: [
      'hospital stitches rest',
      'bench warrant hold',
      'stranded flat tire delay',
    ],
    nothings: [
      'cruising the strip — nothing',
      'foggy quiet boulevard — nothing',
    ],
    paydays: [
      'corner envelope drop',
      'block ledger payout',
      'crew street rake',
      'velvet house share',
      'night shift collection',
    ],
  },
  Kingpin: {
    wins: [
      { text: 'wholesale brick flip', baseVal: 325 },
      { text: 'cartel tribute drop', baseVal: 400 },
      { text: 'crooked judge retainer', baseVal: 275 },
      { text: 'armored convoy cut', baseVal: 355 },
      { text: 'shipping container cut', baseVal: 360 },
      { text: 'council zoning kickback', baseVal: 295 },
      { text: 'casino junket fee', baseVal: 340 },
      { text: 'offshore crypto cashout', baseVal: 375 },
      { text: 'bribed route clearance', baseVal: 260 },
      { text: 'rival block buyout', baseVal: 310 },
      { text: 'underground fight purse', baseVal: 330 },
      { text: 'port manifest override', baseVal: 345 },
      { text: 'bond trader backhand', baseVal: 385 },
      { text: 'customs lane bypass', baseVal: 300 },
      { text: 'hotel deed commission', baseVal: 390 },
      { text: 'syndicate poker pot', baseVal: 350 },
      { text: 'rail freight toll cut', baseVal: 315 },
      { text: 'armored auction take', baseVal: 365 },
      { text: 'luxury fleet lease cut', baseVal: 280 },
      { text: 'maritime cargo share', baseVal: 370 },
    ],
    losses: [
      { text: 'federal wiretap fee', baseVal: -325 },
      { text: 'yacht & gala blowout', baseVal: -275 },
      { text: 'stash house raid loss', baseVal: -350 },
      { text: 'defense counsel fee', baseVal: -290 },
      { text: 'mansion divorce settle', baseVal: -315 },
      { text: 'crooked CPA skim loss', baseVal: -260 },
      { text: 'dock seizure loss', baseVal: -340 },
      { text: 'campaign hush payout', baseVal: -285 },
      { text: 'armored SUV wreck bill', baseVal: -270 },
      { text: 'offshore bank freeze', baseVal: -360 },
      { text: 'shell audit penalty', baseVal: -305 },
      { text: 'pilot detour surcharge', baseVal: -250 },
    ],
    jobsBySide: {
      North: [
        { text: 'northside depot freight', baseVal: 200, interval: 4 },
        { text: 'cold storage warehouse', baseVal: 215, interval: 4 },
        { text: 'uptown laundry chain', baseVal: 195, interval: 4 },
        { text: 'canal tow fleet stake', baseVal: 210, interval: 4 },
      ],
      West: [
        { text: 'coastal marina slip co', baseVal: 220, interval: 4 },
        { text: 'pacific import brokerage', baseVal: 235, interval: 4 },
        { text: 'sunset hotel wing stake', baseVal: 245, interval: 4 },
        { text: 'canyon winery front', baseVal: 225, interval: 4 },
      ],
      South: [
        { text: 'delta trucking charter', baseVal: 230, interval: 4 },
        { text: 'bayou casino barge cut', baseVal: 250, interval: 4 },
        { text: 'crossroads bail bonds', baseVal: 225, interval: 4 },
        { text: 'magnolia club syndicate', baseVal: 240, interval: 4 },
      ],
      East: [
        { text: 'skyline nightclub equity', baseVal: 275, interval: 4 },
        { text: 'diamond vault holding', baseVal: 290, interval: 4 },
        { text: 'harbor container trust', baseVal: 265, interval: 4 },
        { text: 'empire shell dividend', baseVal: 280, interval: 4 },
      ],
    },
    badJobs: [
      { text: 'Drug habit cartel leak', baseVal: -110, interval: 4 },
      { text: 'Fall in love penthouse tab', baseVal: -100, interval: 4 },
    ],
    getShots: [
      'cartel hit squad fire',
      'helipad sniper ambush',
      'armored sedan crossfire',
      'rooftop terrace hit',
    ],
    robAlls: [
      'vault breach total wipe',
      'cartel tribute seizure',
    ],
    robHalfs: [
      'treasury raid half-cut',
      'offshore wire intercept',
    ],
    loseTurns: [
      'fed tail lockdown',
      'grand jury testimony',
      'safe house lay-low',
    ],
    nothings: [
      'empire running smooth — nothing',
      'calm harbor night — nothing',
    ],
    paydays: [
      'syndicate tribute drop',
      'empire vault sweep',
      'boss ledger payout',
      'territory cash share',
      'safe house collection',
      'district rake envelope',
      'executive wire drop',
      'crown treasury payout',
      'house bankroll cut',
      'top-floor cashout',
      'port authority take',
      'private vault dividend',
    ],
    persuadeHoes: [
      'champagne box pitch',
      'penthouse offer pitch',
      'VIP roster buyout',
      'private suite recruitment',
    ],
    posBgs: [
      'rooftop sniper watch',
      'harbor gate detail',
      'elevator lobby post',
      'backdoor vault detail',
    ],
    taxes: [
      { text: 'federal IRS audit 10% tax', rate: 0.1 },
      { text: 'city excise levy 15% tax', rate: 0.15 },
      { text: 'port customs assessment 10% tax', rate: 0.1 },
    ],
  },
};

/**
 * Number of guaranteed PAYDAY squares out of 16 per side for Kingpins.
 * Kingpins run the board — they get LOTS of paydays on every quadrant in every deck!
 */
const KINGPIN_PAYDAY_QUOTA: Record<Side, number> = {
  North: 9,
  West: 10,
  South: 11,
  East: 12,
};

/**
 * Desired target count of WIN cards out of the 4 cards per square,
 * shaped by role skill & street experience:
 * - HIT (rookie): 1–2 wins
 * - Hoe (veteran): 2–3 wins
 * - BG (enforcer): 2–3 wins
 * - Pimp (hustler): 2–3 wins
 * - Kingpin (boss): 3 wins (with heavy payday presence!)
 * - BB (Bottom Bitch): 3–4 wins
 */
function pickPolarityMix(
  role: Role,
  origWin: number,
  neededCards: number,
  origPolar: 'win' | 'loss' | 'neutral',
  forcePayday: boolean,
  rng: () => number,
): Array<'win' | 'loss' | 'utility' | 'payday' | 'job' | 'special'> {
  let desiredTotalWins = 2;
  if (role === 'HIT') {
    desiredTotalWins = rng() < 0.45 ? 1 : 2;
  } else if (role === 'Hoe') {
    desiredTotalWins = rng() < 0.32 ? 3 : 2;
  } else if (role === 'BG') {
    desiredTotalWins = rng() < 0.45 ? 3 : 2;
  } else if (role === 'Pimp') {
    desiredTotalWins = rng() < 0.56 ? 3 : 2;
  } else if (role === 'Kingpin') {
    desiredTotalWins = rng() < 0.88 ? 3 : 2;
  } else if (role === 'BB') {
    desiredTotalWins = origWin === 1 || neededCards === 4 ? (rng() < 0.35 ? 4 : 3) : 3;
  }

  const mix: Array<'win' | 'loss' | 'utility' | 'payday' | 'job' | 'special'> = [];
  let winsAdded = origWin;

  if (forcePayday && neededCards > 0) {
    mix.push('payday');
    winsAdded += 1;
  }

  // Give a crisp chance for a role/side-exclusive job card on squares
  if (mix.length < neededCards && winsAdded < desiredTotalWins && rng() < 0.22) {
    mix.push('job');
    winsAdded += 1;
  }

  // Special role power plays (Pimp payday, Hoe/BB free HIT, BG outsider actions, Kingpin persuade/pos_bg)
  if (
    mix.length < neededCards &&
    winsAdded < desiredTotalWins &&
    role !== 'HIT' &&
    rng() < (role === 'BG' ? 0.32 : role === 'Kingpin' ? 0.26 : role === 'Pimp' ? 0.22 : 0.14)
  ) {
    mix.push('special');
    winsAdded += 1;
  }

  while (mix.length < neededCards && winsAdded < desiredTotalWins) {
    mix.push('win');
    winsAdded += 1;
  }

  while (mix.length < neededCards) {
    const allowUtility = origPolar !== 'neutral' && rng() < 0.12 && !mix.includes('utility');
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

type DeckCardTable = Record<Side, Record<Role, Record<Coord, Outcome[]>>>;

/** Cached full generated 1,536-card tables keyed by normalized deckId (1..10). */
const DECK_TABLE_CACHE = new Map<number, DeckCardTable>();

function buildDeckTable(deckId: number): DeckCardTable {
  const edition = getMysteryDeckEdition(deckId);
  const rng = mulberry32(hashSeed(`global-deck:${edition.seedTag}`));
  const deckFlavors = DECK_FLAVORS[edition.id] ?? DECK_FLAVORS[1];

  // Global deck-wide uniqueness registries — guarantees ZERO duplicate cards across
  // ALL 4 sides × ALL 6 roles × ALL 16 squares × 4 cards = 1,536 cards per deck!
  const usedExactLabels = new Set<string>();
  const usedStems = new Set<string>();
  const usedJobStems = new Set<string>();

  const registerLabel = (label: string, isJob = false): boolean => {
    const exact = label.trim().toLowerCase();
    const stem = normalizeOutcomeStem(label);
    if (!exact || usedExactLabels.has(exact)) return false;
    if (stem && usedStems.has(stem)) return false;
    if (isJob && stem && usedJobStems.has(stem)) return false;
    usedExactLabels.add(exact);
    if (stem) usedStems.add(stem);
    if (isJob && stem) usedJobStems.add(stem);
    return true;
  };

  // Pre-allocate Deck #1 anchored OUTCOMES labels so NO generated twist card anywhere on the
  // board can ever duplicate an anchored card!
  if (edition.keepsClassicOriginal) {
    for (const side of SIDES) {
      for (const role of ALL_ROLES) {
        for (const coord of COORDS) {
          const orig = OUTCOMES[side]?.[role]?.[coord];
          if (orig) {
            usedExactLabels.add(orig.label.trim().toLowerCase());
            const stem = normalizeOutcomeStem(orig.label);
            if (stem) usedStems.add(stem);
            if (orig.type === 'job' && stem) usedJobStems.add(stem);
          }
        }
      }
    }
  }

  // Track which venue index each (side) uses next, shuffled per deck for freshness
  const venueOrderBySide: Record<Side, string[]> = {
    North: shuffleInPlace([...SIDE_VENUES.North], rng),
    West: shuffleInPlace([...SIDE_VENUES.West], rng),
    South: shuffleInPlace([...SIDE_VENUES.South], rng),
    East: shuffleInPlace([...SIDE_VENUES.East], rng),
  };
  const venueCursor: Record<Side, number> = { North: 0, West: 0, South: 0, East: 0 };

  const nextVenue = (side: Side): string => {
    const list = venueOrderBySide[side];
    const v = list[venueCursor[side] % list.length];
    venueCursor[side] += 1;
    return v;
  };

  // Pre-assign Kingpin PAYDAY square sets so quotas are hit with 100% precision
  const kingpinPaydayCoords = new Map<Side, Set<Coord>>();
  for (const side of SIDES) {
    const chosen = new Set<Coord>();
    const quota = KINGPIN_PAYDAY_QUOTA[side];
    // Include any Deck #1 squares that already anchor a payday
    if (edition.keepsClassicOriginal) {
      for (const coord of COORDS) {
        if (OUTCOMES[side]?.Kingpin?.[coord]?.type === 'payday') {
          chosen.add(coord);
        }
      }
    }
    const candidates = shuffleInPlace(
      COORDS.filter((c) => !chosen.has(c)),
      rng,
    );
    for (const c of candidates) {
      if (chosen.size >= quota) break;
      chosen.add(c);
    }
    kingpinPaydayCoords.set(side, chosen);
  }

  // Per-(side, role) job pools so every job action is exclusively owned by that side+role
  const sideRoleJobCursor = new Map<string, number>();

  const claimUniqueCard = (
    side: Side,
    role: Role,
    coord: Coord,
    kind: 'win' | 'loss' | 'utility' | 'payday' | 'job' | 'special',
    usedSingletons: Set<OutcomeType>,
    preferCoordFlavor = false,
  ): Outcome => {
    const data = ROLE_DATA[role];
    const scale = DISTRICT_SCALE[side];
    const flavorList = deckFlavors;

    const tryBuildCash = (def: ActionDef, suffix: string, isLoss: boolean): Outcome | null => {
      const scaled = roundCash(def.baseVal * scale);
      const val = isLoss ? -Math.abs(scaled) : Math.abs(scaled);
      const absLabel = `$${Math.abs(val).toLocaleString()}`;
      const label = isLoss
        ? `${suffix} ${def.text} ${absLabel} loss`
        : `${suffix} ${def.text} ${absLabel}`;
      if (!registerLabel(label)) return null;
      return { label, type: 'cash', val };
    };

    // 1. PAYDAY (Kingpin quota or Pimp special)
    if (kind === 'payday' && !usedSingletons.has('payday')) {
      const templates = data.paydays ?? ['block payout'];
      for (let attempt = 0; attempt < 40; attempt++) {
        const venue = nextVenue(side);
        const tpl = templates[(attempt + Math.floor(rng() * templates.length)) % templates.length];
        const fl = attempt === 0 ? '' : ` ${flavorList[attempt % flavorList.length]}`;
        const label =
          attempt < 20
            ? `PAYDAY · ${venue}${fl} ${tpl}`
            : `PAYDAY · ${venue} ${coord}${fl} ${tpl}`;
        if (registerLabel(label)) {
          usedSingletons.add('payday');
          return { label, type: 'payday', val: 0 };
        }
      }
    }

    // 2. JOB (strictly disjoint per side & role — zero shared job names ever!)
    if (kind === 'job') {
      const key = `${side}:${role}`;
      const jobs = data.jobsBySide[side];
      const cursor = sideRoleJobCursor.get(key) ?? 0;
      for (let attempt = 0; attempt < jobs.length; attempt++) {
        const idx = (cursor + attempt) % jobs.length;
        const jobDef = jobs[idx];
        const val = roundCash(jobDef.baseVal * scale);
        const interval = jobDef.interval ?? 4;
        const venue = nextVenue(side);
        const label = `${venue} ${jobDef.text} $${Math.abs(val).toLocaleString()} e/${interval} turns`;
        if (registerLabel(label, true)) {
          sideRoleJobCursor.set(key, idx + 1);
          return { label, type: 'job', val, interval };
        }
      }
      // If this side's primary job pool is fully used, fall back to a unique cash win
      kind = 'win';
    }

    // 3. SPECIAL ROLE POWER PLAYS
    if (kind === 'special') {
      const specialOptions: Array<() => Outcome | null> = [];
      if (role === 'Pimp' && !usedSingletons.has('payday')) {
        specialOptions.push(() => {
          const tpl = data.paydays?.[Math.floor(rng() * (data.paydays?.length || 1))] ?? 'street rake';
          const label = `PAYDAY · ${nextVenue(side)} ${tpl}`;
          if (!registerLabel(label)) return null;
          usedSingletons.add('payday');
          return { label, type: 'payday', val: 0 };
        });
      }
      if ((role === 'Hoe' || role === 'BB') && data.freeHits && !usedSingletons.has('free_hit')) {
        specialOptions.push(() => {
          const tpl = data.freeHits![Math.floor(rng() * data.freeHits!.length)];
          const label = `Free H.I.T · ${nextVenue(side)} ${tpl}`;
          if (!registerLabel(label)) return null;
          usedSingletons.add('free_hit');
          return { label, type: 'free_hit', val: 0 };
        });
      }
      if (role === 'BG') {
        if (data.shootOutsiders && !usedSingletons.has('shoot_outsider')) {
          specialOptions.push(() => {
            const tpl = data.shootOutsiders![Math.floor(rng() * data.shootOutsiders!.length)];
            const label = `Shoot outsider · ${nextVenue(side)} ${tpl}`;
            if (!registerLabel(label)) return null;
            usedSingletons.add('shoot_outsider');
            return { label, type: 'shoot_outsider', val: 0 };
          });
        }
        if (data.robOutsiders && !usedSingletons.has('rob_outsider_half')) {
          specialOptions.push(() => {
            const tpl = data.robOutsiders![Math.floor(rng() * data.robOutsiders!.length)];
            const label = `Rob outsider $500 · ${nextVenue(side)} ${tpl}`;
            if (!registerLabel(label)) return null;
            usedSingletons.add('rob_outsider_half');
            return { label, type: 'rob_outsider_half', val: 0 };
          });
        }
        if (data.kidnapOutsiders && !usedSingletons.has('kidnap_outsider')) {
          specialOptions.push(() => {
            const tpl = data.kidnapOutsiders![Math.floor(rng() * data.kidnapOutsiders!.length)];
            const label = `Kidnap outsider · ${nextVenue(side)} ${tpl}`;
            if (!registerLabel(label)) return null;
            usedSingletons.add('kidnap_outsider');
            return { label, type: 'kidnap_outsider', val: 0 };
          });
        }
      }
      if (role === 'Kingpin') {
        if (data.persuadeHoes && !usedSingletons.has('persuade_hoe')) {
          specialOptions.push(() => {
            const tpl = data.persuadeHoes![Math.floor(rng() * data.persuadeHoes!.length)];
            const label = `Persuade hoe · ${nextVenue(side)} ${tpl}`;
            if (!registerLabel(label)) return null;
            usedSingletons.add('persuade_hoe');
            return { label, type: 'persuade_hoe', val: 0 };
          });
        }
        if (data.posBgs && !usedSingletons.has('pos_bg')) {
          specialOptions.push(() => {
            const tpl = data.posBgs![Math.floor(rng() * data.posBgs!.length)];
            const label = `Position bodyguard · ${nextVenue(side)} ${tpl}`;
            if (!registerLabel(label)) return null;
            usedSingletons.add('pos_bg');
            return { label, type: 'pos_bg', val: 0 };
          });
        }
      }
      shuffleInPlace(specialOptions, rng);
      for (const fn of specialOptions) {
        const res = fn();
        if (res) return res;
      }
      kind = 'win';
    }

    // 4. UTILITY / NEUTRAL
    if (kind === 'utility') {
      const tpl = data.nothings[Math.floor(rng() * data.nothings.length)];
      for (let attempt = 0; attempt < 20; attempt++) {
        const venue = nextVenue(side);
        const label = attempt === 0 ? `${venue} ${tpl}` : `${venue} ${coord} ${tpl}`;
        if (registerLabel(label)) {
          return { label, type: 'nothing', val: 0 };
        }
      }
      kind = 'win';
    }

    // 5. LOSS (variety of get_shot, rob_half, rob_all, lose_turn, tax, badJob, cash loss)
    if (kind === 'loss') {
      const roll = rng();
      if (roll < 0.14 && !usedSingletons.has('get_shot')) {
        const tpl = data.getShots[Math.floor(rng() * data.getShots.length)];
        for (let a = 0; a < 18; a++) {
          const fl = a === 0 ? '' : ` ${flavorList[a % flavorList.length]}`;
          const label = `Get shot · ${nextVenue(side)}${fl} ${tpl}`;
          if (registerLabel(label)) {
            usedSingletons.add('get_shot');
            return { label, type: 'get_shot', val: 0 };
          }
        }
      } else if (roll < 0.24 && !usedSingletons.has('lose_turn')) {
        const tpl = data.loseTurns[Math.floor(rng() * data.loseTurns.length)];
        for (let a = 0; a < 18; a++) {
          const label = `${nextVenue(side)} ${tpl} — lose 1 turn`;
          if (registerLabel(label)) {
            usedSingletons.add('lose_turn');
            return { label, type: 'lose_turn', val: 0 };
          }
        }
      } else if (roll < 0.32 && !usedSingletons.has('rob_half')) {
        const tpl = data.robHalfs[Math.floor(rng() * data.robHalfs.length)];
        for (let a = 0; a < 18; a++) {
          const label = `${nextVenue(side)} ${tpl} — lose 1/2 $$$`;
          if (registerLabel(label)) {
            usedSingletons.add('rob_half');
            return { label, type: 'rob_half', val: 0 };
          }
        }
      } else if (roll < 0.38 && !usedSingletons.has('rob_all')) {
        const tpl = data.robAlls[Math.floor(rng() * data.robAlls.length)];
        for (let a = 0; a < 18; a++) {
          const label = `${nextVenue(side)} ${tpl} — lose all $$$`;
          if (registerLabel(label)) {
            usedSingletons.add('rob_all');
            return { label, type: 'rob_all', val: 0 };
          }
        }
      } else if (roll < 0.48 && data.taxes && !usedSingletons.has('tax')) {
        const tx = data.taxes[Math.floor(rng() * data.taxes.length)];
        for (let a = 0; a < 18; a++) {
          const label = `${nextVenue(side)} ${tx.text}`;
          if (registerLabel(label)) {
            usedSingletons.add('tax');
            return { label, type: 'tax', val: tx.rate };
          }
        }
      } else if (roll < 0.56 && data.badJobs.length > 0) {
        const bj = data.badJobs[Math.floor(rng() * data.badJobs.length)];
        const val = -Math.abs(roundCash(bj.baseVal * scale));
        const interval = bj.interval ?? 4;
        const label = `${nextVenue(side)} ${bj.text} $${Math.abs(val).toLocaleString()} e/${interval} turns loss`;
        if (registerLabel(label, true)) {
          return { label, type: 'job', val, interval };
        }
      }

      const shuffledLosses = shuffleInPlace([...data.losses], rng);
      for (let pass = 0; pass < flavorList.length + 1; pass++) {
        for (const def of shuffledLosses) {
          const venue = nextVenue(side);
          const prefix =
            pass === 0 && !preferCoordFlavor
              ? venue
              : pass <= flavorList.length
                ? `${venue} ${flavorList[(pass - 1 + flavorList.length) % flavorList.length]}`
                : `${venue} ${coord}`;
          const built = tryBuildCash(def, prefix, true);
          if (built) return built;
        }
      }
      // Mathematical uniqueness guarantee fallback
      for (let salt = 0; salt < 1000; salt++) {
        const def = data.losses[salt % data.losses.length];
        const venue = SIDE_VENUES[side][salt % SIDE_VENUES[side].length];
        const fl = flavorList[(salt >> 2) % flavorList.length];
        const built = tryBuildCash(def, `${venue} ${fl} ${coord}`, true);
        if (built) return built;
      }
    }

    // 6. WIN (cash score)
    const shuffledWins = shuffleInPlace([...data.wins], rng);
    for (let pass = 0; pass < flavorList.length + 1; pass++) {
      for (const def of shuffledWins) {
        const venue = nextVenue(side);
        const prefix =
          pass === 0 && !preferCoordFlavor
            ? venue
            : pass <= flavorList.length
              ? `${venue} ${flavorList[(pass - 1 + flavorList.length) % flavorList.length]}`
              : `${venue} ${coord}`;
        const built = tryBuildCash(def, prefix, false);
        if (built) return built;
      }
    }

    // Mathematical uniqueness guarantee fallback (combining venue + flavor + coord + role tag)
    const val = Math.abs(roundCash((data.wins[0]?.baseVal ?? 100) * scale));
    for (let n = 0; n < 500; n++) {
      const venue = SIDE_VENUES[side][n % SIDE_VENUES[side].length];
      const fl = flavorList[(n + 1) % flavorList.length];
      const act = data.wins[(n + 3) % data.wins.length].text;
      const label = `${venue} ${fl} ${act} $${val.toLocaleString()} (${side} ${coord})`;
      if (registerLabel(label)) {
        return { label, type: 'cash', val };
      }
    }
    return {
      label: `${nextVenue(side)} ${coord} ${role} bonus $${val.toLocaleString()}`,
      type: 'cash',
      val,
    };
  };

  const table = {} as DeckCardTable;

  for (const side of SIDES) {
    table[side] = {} as Record<Role, Record<Coord, Outcome[]>>;
    for (const role of ALL_ROLES) {
      table[side][role] = {} as Record<Coord, Outcome[]>;
      const kpPaydays = role === 'Kingpin' ? kingpinPaydayCoords.get(side) : undefined;

      for (const coord of COORDS) {
        const cards: Outcome[] = [];
        const usedSingletons = new Set<OutcomeType>();
        let origPolar: 'win' | 'loss' | 'neutral' = 'neutral';
        let origWin = 0;
        let neededCards = 4;

        if (edition.keepsClassicOriginal) {
          const original: Outcome = OUTCOMES[side]?.[role]?.[coord] ?? {
            label: `${side} ${coord} quiet block — nothing`,
            type: 'nothing',
            val: 0,
          };
          cards.push({ ...original });
          if (SINGLETON_TYPES.has(original.type)) {
            usedSingletons.add(original.type);
          }
          origPolar = classifyOutcomePolarity(original);
          origWin = origPolar === 'win' ? 1 : 0;
          neededCards = 3;
        }

        const forcePayday = Boolean(
          role === 'Kingpin' && kpPaydays?.has(coord) && !usedSingletons.has('payday'),
        );

        const targetMix = pickPolarityMix(
          role,
          origWin,
          neededCards,
          origPolar,
          forcePayday,
          rng,
        );

        for (const kind of targetMix) {
          cards.push(claimUniqueCard(side, role, coord, kind, usedSingletons));
        }

        // Lock the 4 cards into a fixed deterministic slot order for the entire game playthrough!
        shuffleInPlace(cards, rng);
        table[side][role][coord] = cards;
      }
    }
  }

  return table;
}

function getOrBuildDeckTable(deckId?: number): DeckCardTable {
  const id = normalizeMysteryDeckId(deckId);
  let table = DECK_TABLE_CACHE.get(id);
  if (!table) {
    table = buildDeckTable(id);
    DECK_TABLE_CACHE.set(id, table);
  }
  return table;
}

/**
 * Returns the locked, deterministic 4-card deck for (side, role, coord, deckId).
 * All 4 cards AND their slot positions stay identical for the ENTIRE game playthrough,
 * whoever lands on the spot!
 */
export function getMysteryDeckForSquare(
  side: Side,
  role: Role,
  coord: Coord,
  deckId = 1,
): Outcome[] {
  const table = getOrBuildDeckTable(deckId);
  const cards = table[side]?.[role]?.[coord] ?? [];
  return cards.map((c) => ({ ...c }));
}

/**
 * Returns the active game's locked 4 mystery cards for (side, role, coord, deckId),
 * freshly shuffled into random face-down slots on every visit so positions cannot be memorized.
 */
export function shuffleMysteryCardsForVisit(
  side: Side,
  role: Role,
  coord: Coord,
  deckId = 1,
): Outcome[] {
  const cards = getMysteryDeckForSquare(side, role, coord, deckId);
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
        oddsText: 'Boss Level · Loaded With Paydays',
        vibe: 'Heavy payday presence and empire scores — only federal heat or taxes can clip you.',
      };
  }
}
