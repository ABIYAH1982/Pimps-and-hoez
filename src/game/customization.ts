import { BLACK_HOOD_FEMALE_NAMES, BLACK_HOOD_MALE_NAMES, MEXICAN_HOOD_NAMES } from './names';
import type { CrewTheme, Role } from './types';

export type HatId =
  | 'none'
  | 'fedora'
  | 'crown'
  | 'cowboy'
  | 'bucket'
  | 'tophat'
  | 'beret'
  | 'snapback'
  | 'beanie'
  | 'tiara'
  | 'visor';

export type GlassesId =
  | 'none'
  | 'aviators'
  | 'wayfarers'
  | 'round_lennon'
  | 'cat_eye'
  | 'shield_visor'
  | 'heart_shades'
  | 'dollar_shades'
  | 'gold_rimless'
  | 'cyber_shades'
  | 'tinted_squares';

export type CoatId =
  | 'none'
  | 'fur_collar'
  | 'mink_coat'
  | 'pinstripe_blazer'
  | 'velvet_cape'
  | 'leather_jacket'
  | 'satin_robe'
  | 'cropped_bomber'
  | 'cashmere_trench'
  | 'sequin_vest'
  | 'royal_mantle';

export type JewelryId =
  | 'none'
  | 'cuban_gold'
  | 'dollar_medallion'
  | 'diamond_choker'
  | 'pearl_strand'
  | 'iced_cross'
  | 'triple_chains'
  | 'emerald_pendant'
  | 'ruby_heart'
  | 'gold_hoops'
  | 'crown_chain';

export type AccessoryId =
  | 'none'
  | 'gold_cane'
  | 'cash_fan'
  | 'designer_clutch'
  | 'champagne_glass'
  | 'vip_sash'
  | 'pimp_chalice'
  | 'cigar'
  | 'rose_bouquet'
  | 'iced_watch'
  | 'diamond_mic';

export interface PieceCustomization {
  hatId: HatId;
  glassesId: GlassesId;
  coatId: CoatId;
  coatColor: string;
  pantsColor?: string;
  shoeColor?: string;
  jewelryId: JewelryId;
  accessoryId: AccessoryId;
}

export type StripeId =
  | 'none'
  | 'racing_stripes'
  | 'pinstripe_flames'
  | 'two_tone_roof'
  | 'gold_band'
  | 'money_decal';

export type RimStyleId =
  | 'dayton_wires'
  | 'gold_spinners'
  | 'deep_five_star'
  | 'turbine_blades'
  | 'dollar_rims'
  | 'heart_spokes'
  | 'mesh_bbs'
  | 'tri_bar'
  | 'stealth_monoblock'
  | 'diamond_cut';

export type TintId =
  | 'clear'
  | 'smoked'
  | 'limo_black'
  | 'gold_mirror'
  | 'purple_haze'
  | 'ruby_tint'
  | 'ice_blue'
  | 'emerald_tint';

export type TrimId = 'chrome' | 'gold' | 'blackout' | 'rose_gold' | 'platinum';

export type OrnamentId = 'faction' | 'crown' | 'dollar' | 'bullhorns' | 'heart' | 'winged_v' | 'none';

export interface CarCustomization {
  carName?: string;
  plateText?: string;
  paintId: string;
  stripeId: StripeId;
  secondaryColor: string;
  rimStyleId: RimStyleId;
  rimColorId: string;
  tintId: TintId;
  trimId: TrimId;
  ornamentId: OrnamentId;
  underglowColor: string; // 'none' or hex
}

export interface CatalogItem<T extends string> {
  id: T;
  label: string;
  icon: string;
  tag?: string;
}

// 10 distinct Hats + None
export const HAT_CATALOG: CatalogItem<HatId>[] = [
  { id: 'none', label: 'No Hat (Hair)', icon: '💇', tag: 'Clean' },
  { id: 'fedora', label: 'Velvet Fedora', icon: '🎩', tag: 'Feather' },
  { id: 'crown', label: '24K Gold Crown', icon: '👑', tag: 'Royalty' },
  { id: 'cowboy', label: 'Pimp Stetson', icon: '🤠', tag: 'Wide Brim' },
  { id: 'bucket', label: 'Designer Bucket', icon: '👒', tag: 'Street' },
  { id: 'tophat', label: 'High Top Hat', icon: '🎩', tag: 'VIP' },
  { id: 'beret', label: 'Velvet Beret', icon: '🥐', tag: 'Sleek' },
  { id: 'snapback', label: 'Iced Snapback', icon: '🧢', tag: 'Fitted' },
  { id: 'beanie', label: 'Cash Beanie', icon: '🧶', tag: 'Lowkey' },
  { id: 'tiara', label: 'Diamond Tiara', icon: '💎', tag: 'Queen' },
  { id: 'visor', label: 'Luxury Visor', icon: '🎾', tag: 'Rich' },
];

// 10 distinct Sunglasses + None
export const GLASSES_CATALOG: CatalogItem<GlassesId>[] = [
  { id: 'none', label: 'No Shades', icon: '👀' },
  { id: 'aviators', label: 'Gold Aviators', icon: '🕶️', tag: 'OG' },
  { id: 'wayfarers', label: 'Jet Wayfarers', icon: '😎', tag: 'Dark' },
  { id: 'round_lennon', label: 'Rose Rounds', icon: '🔮', tag: 'Retro' },
  { id: 'cat_eye', label: 'Diva Cat-Eye', icon: '😼', tag: 'Sharp' },
  { id: 'shield_visor', label: 'Flat-Top Shield', icon: '🛡️', tag: 'Bold' },
  { id: 'heart_shades', label: 'Heart Frames', icon: '💖', tag: 'Flirt' },
  { id: 'dollar_shades', label: '$$ Bling Shades', icon: '🤑', tag: 'Money' },
  { id: 'gold_rimless', label: 'Iced Rimless', icon: '✨', tag: 'Cartier' },
  { id: 'cyber_shades', label: 'Neon Cyber', icon: '⚡', tag: 'Glow' },
  { id: 'tinted_squares', label: 'Amber Squares', icon: '🟧', tag: '70s' },
];

// 10 Coats / Clothes + None (Tailored Vest/Shirt)
export const COAT_CATALOG: CatalogItem<CoatId>[] = [
  { id: 'none', label: 'Fitted Shirt & Pants', icon: '👕', tag: 'Clean' },
  { id: 'fur_collar', label: 'Plush Fur Collar', icon: '🧥', tag: 'Baller' },
  { id: 'mink_coat', label: 'Full Mink Coat', icon: '🦁', tag: 'Plush' },
  { id: 'pinstripe_blazer', label: 'Pinstripe Suit', icon: '🤵', tag: 'Sharp' },
  { id: 'velvet_cape', label: 'Velvet Cape', icon: '🦸', tag: 'Regal' },
  { id: 'leather_jacket', label: 'Biker Leather', icon: '🖤', tag: 'Tough' },
  { id: 'satin_robe', label: 'Silk Satin Wrap', icon: '👘', tag: 'Smooth' },
  { id: 'cropped_bomber', label: 'Varsity Bomber', icon: '🧥', tag: 'Street' },
  { id: 'cashmere_trench', label: 'Long Trench', icon: '🕵️', tag: 'Boss' },
  { id: 'sequin_vest', label: 'Sequin Glow Vest', icon: '✨', tag: 'Club' },
  { id: 'royal_mantle', label: 'Ermine Mantle', icon: '👑', tag: 'Kingpin' },
];

export const COAT_COLORS: Array<{
  id: string;
  label: string;
  hex: string;
  dark: string;
  trim: string;
  shirt: string;
}> = [
  { id: 'yellow', label: 'Luxury Yellow', hex: '#eab308', dark: '#a16207', trim: '#fef08a', shirt: '#fefce8' },
  { id: 'red', label: 'Crimson Red', hex: '#dc2626', dark: '#7f1d1d', trim: '#fca5a5', shirt: '#fff1f2' },
  { id: 'orange', label: 'Blaze Orange', hex: '#ea580c', dark: '#7c2d12', trim: '#fed7aa', shirt: '#fff7ed' },
  { id: 'black', label: 'Midnight Black', hex: '#1e293b', dark: '#090d16', trim: '#e2e8f0', shirt: '#f8fafc' },
  { id: 'purple', label: 'Royal Purple', hex: '#9333ea', dark: '#4c1d95', trim: '#e9d5ff', shirt: '#faf5ff' },
  { id: 'green', label: 'Money Green', hex: '#16a34a', dark: '#14532d', trim: '#bbf7d0', shirt: '#f0fdf4' },
  { id: 'pink', label: 'Hot Pink', hex: '#ec4899', dark: '#831843', trim: '#fbcfe8', shirt: '#fdf2f8' },
  { id: 'blue', label: 'Ice Blue', hex: '#0284c7', dark: '#0c4a6e', trim: '#bae6fd', shirt: '#f0f9ff' },
  { id: 'ivory', label: 'Snow White', hex: '#e2e8f0', dark: '#94a3b8', trim: '#fef08a', shirt: '#ffffff' },
  { id: 'espresso', label: 'Mink Brown', hex: '#78350f', dark: '#451a03', trim: '#fde68a', shirt: '#fef3c7' },
];

export interface FactionOutfitPalette {
  coatColor: string;
  pantsColor: string;
  shoeColor: string;
  hatColor: string;
  hatBand: string;
  trimColor: string;
  shirtColor: string;
  skinTone: string;
  skinShadow: string;
  hairColor: string;
}

export const FACTION_OUTFIT_PALETTES: Record<CrewTheme, FactionOutfitPalette> = {
  East: {
    coatColor: '#eab308', // Yellow
    pantsColor: '#ca8a04',
    shoeColor: '#713f12',
    hatColor: '#eab308',
    hatBand: '#fef08a',
    trimColor: '#fef08a',
    shirtColor: '#fef9c3',
    skinTone: '#8d5524',
    skinShadow: '#5c3412',
    hairColor: '#18181b',
  },
  North: {
    coatColor: '#dc2626', // Red
    pantsColor: '#991b1b',
    shoeColor: '#450a0a',
    hatColor: '#dc2626',
    hatBand: '#fde047',
    trimColor: '#fca5a5',
    shirtColor: '#fff1f2',
    skinTone: '#c68642',
    skinShadow: '#8d5524',
    hairColor: '#18181b',
  },
  South: {
    coatColor: '#ea580c', // Orange
    pantsColor: '#c2410c',
    shoeColor: '#431407',
    hatColor: '#ea580c',
    hatBand: '#facc15',
    trimColor: '#fed7aa',
    shirtColor: '#fff7ed',
    skinTone: '#7c4722',
    skinShadow: '#4a2810',
    hairColor: '#111827',
  },
  West: {
    coatColor: '#1e293b', // Midnight Black
    pantsColor: '#0f172a',
    shoeColor: '#020617',
    hatColor: '#18181b',
    hatBand: '#cbd5e1',
    trimColor: '#e2e8f0',
    shirtColor: '#cbd5e1',
    skinTone: '#8d5524',
    skinShadow: '#5c3412',
    hairColor: '#09090b',
  },
  Purple: {
    coatColor: '#9333ea', // Purple
    pantsColor: '#6b21a8',
    shoeColor: '#3b0764',
    hatColor: '#7e22ce',
    hatBand: '#fde047',
    trimColor: '#e9d5ff',
    shirtColor: '#f3e8ff',
    skinTone: '#8d5524',
    skinShadow: '#5c3412',
    hairColor: '#18181b',
  },
  Green: {
    coatColor: '#16a34a', // Green
    pantsColor: '#15803d',
    shoeColor: '#052e16',
    hatColor: '#15803d',
    hatBand: '#fde047',
    trimColor: '#bbf7d0',
    shirtColor: '#dcfce7',
    skinTone: '#7c4722',
    skinShadow: '#4a2810',
    hairColor: '#111827',
  },
  Pink: {
    coatColor: '#ec4899', // Hot Pink
    pantsColor: '#db2777',
    shoeColor: '#831843',
    hatColor: '#ec4899',
    hatBand: '#fef08a',
    trimColor: '#fbcfe8',
    shirtColor: '#fdf2f8',
    skinTone: '#b87644',
    skinShadow: '#7c4722',
    hairColor: '#271717',
  },
  Blue: {
    coatColor: '#0284c7', // Ice Blue
    pantsColor: '#0369a1',
    shoeColor: '#082f49',
    hatColor: '#0284c7',
    hatBand: '#e0f2fe',
    trimColor: '#bae6fd',
    shirtColor: '#f0f9ff',
    skinTone: '#9e6238',
    skinShadow: '#63391d',
    hairColor: '#111827',
  },
  HunterGreen: {
    coatColor: '#1f6e43', // Hunter Green
    pantsColor: '#14532d',
    shoeColor: '#052e16',
    hatColor: '#1f6e43',
    hatBand: '#fde047',
    trimColor: '#86efac',
    shirtColor: '#f0fdf4',
    skinTone: '#8d5524',
    skinShadow: '#5c3412',
    hairColor: '#18181b',
  },
  Peach: {
    coatColor: '#f8a378', // Warm Peach
    pantsColor: '#e2845a',
    shoeColor: '#7c3c21',
    hatColor: '#f8a378',
    hatBand: '#fde68a',
    trimColor: '#ffd7c2',
    shirtColor: '#fff5ef',
    skinTone: '#a96b3e',
    skinShadow: '#6b3f20',
    hairColor: '#271717',
  },
};

// 10 Jewelry + None
export const JEWELRY_CATALOG: CatalogItem<JewelryId>[] = [
  { id: 'none', label: 'No Jewelry', icon: '🚫' },
  { id: 'cuban_gold', label: 'Cuban Link', icon: '⛓️', tag: 'Neck' },
  { id: 'dollar_medallion', label: '$ Medallion', icon: '💲', tag: 'Neck' },
  { id: 'diamond_choker', label: 'Diamond Choker', icon: '💎', tag: 'Neck' },
  { id: 'pearl_strand', label: 'Pearl Strand', icon: '📿', tag: 'Neck' },
  { id: 'iced_cross', label: 'Iced-Out Cross', icon: '✝️', tag: 'Neck' },
  { id: 'triple_chains', label: 'Triple Stack', icon: '🏅', tag: 'Neck' },
  { id: 'emerald_pendant', label: 'Emerald Drop', icon: '💚', tag: 'Neck' },
  { id: 'ruby_heart', label: 'Ruby Heart', icon: '❤️', tag: 'Neck' },
  { id: 'gold_hoops', label: 'Gold Hoops', icon: '💫', tag: 'Ears' },
  { id: 'crown_chain', label: 'Crown Chain', icon: '👑', tag: 'Neck' },
];

// 10 Accessories + None
export const ACCESSORY_CATALOG: CatalogItem<AccessoryId>[] = [
  { id: 'none', label: 'No Gear', icon: '🚫' },
  { id: 'gold_cane', label: 'Diamond Cane', icon: '🦯', tag: 'In Hand' },
  { id: 'cash_fan', label: 'Cash Stack Fan', icon: '💵', tag: 'In Hand' },
  { id: 'designer_clutch', label: 'Designer Bag', icon: '👜', tag: 'On Arm' },
  { id: 'champagne_glass', label: 'Champagne Flute', icon: '🥂', tag: 'In Hand' },
  { id: 'vip_sash', label: 'VIP Gold Sash', icon: '🎗️', tag: 'Torso' },
  { id: 'pimp_chalice', label: 'Pimp Chalice', icon: '🏆', tag: 'In Hand' },
  { id: 'cigar', label: 'Havana Cigar', icon: '🚬', tag: 'Mouth' },
  { id: 'rose_bouquet', label: 'Red Rose', icon: '🌹', tag: 'In Hand' },
  { id: 'iced_watch', label: 'Iced Rolex', icon: '⌚', tag: 'Wrist' },
  { id: 'diamond_mic', label: 'Gold Mic', icon: '🎤', tag: 'In Hand' },
];

// Car Paint Catalog
export interface CarPaintOption {
  id: string;
  label: string;
  bodyTop: string;
  bodyMid: string;
  bodyDark: string;
  finish: string;
}

export const CAR_PAINT_CATALOG: CarPaintOption[] = [
  { id: 'faction', label: 'Crew Default', bodyTop: '', bodyMid: '', bodyDark: '', finish: 'Signature' },
  { id: 'candy_apple', label: 'Candy Apple Red', bodyTop: '#ff6b6b', bodyMid: '#dc2626', bodyDark: '#5c0c0c', finish: 'Candy' },
  { id: 'gold_24k', label: '24K Liquid Gold', bodyTop: '#fef08a', bodyMid: '#eab308', bodyDark: '#713f12', finish: 'Metallic' },
  { id: 'midnight_jet', label: 'Midnight Jet', bodyTop: '#64748b', bodyMid: '#1e293b', bodyDark: '#030712', finish: 'Gloss' },
  { id: 'royal_plum', label: 'Royal Plum Velvet', bodyTop: '#d8b4fe', bodyMid: '#9333ea', bodyDark: '#3b0764', finish: 'Pearl' },
  { id: 'emerald_money', label: 'Emerald Cash', bodyTop: '#4ade80', bodyMid: '#16a34a', bodyDark: '#0a361d', finish: 'Metallic' },
  { id: 'hot_pink', label: 'Hot Pink Pearl', bodyTop: '#f9a8d4', bodyMid: '#ec4899', bodyDark: '#6b1037', finish: 'Pearl' },
  { id: 'ice_sapphire', label: 'Ice Sapphire', bodyTop: '#7dd3fc', bodyMid: '#0284c7', bodyDark: '#082f49', finish: 'Metallic' },
  { id: 'sunset_orange', label: 'Sunset Tangerine', bodyTop: '#fdba74', bodyMid: '#ea580c', bodyDark: '#631d07', finish: 'Candy' },
  { id: 'pearl_white', label: 'Diamond White', bodyTop: '#ffffff', bodyMid: '#cbd5e1', bodyDark: '#475569', finish: 'Pearl' },
  { id: 'chameleon_teal', label: 'Chameleon Teal', bodyTop: '#5eead4', bodyMid: '#0d9488', bodyDark: '#134e4a', finish: 'Flip' },
  { id: 'crimson_velvet', label: 'Burgundy Wine', bodyTop: '#fb7185', bodyMid: '#9f1239', bodyDark: '#4c0519', finish: 'Satin' },
  { id: 'stealth_matte', label: 'Stealth Gunmetal', bodyTop: '#475569', bodyMid: '#334155', bodyDark: '#0f172a', finish: 'Matte' },
  { id: 'electric_violet', label: 'Neon Magenta', bodyTop: '#f0abfc', bodyMid: '#c026d3', bodyDark: '#4a044e', finish: 'Chrome' },
];

export const CAR_STRIPE_CATALOG: CatalogItem<StripeId>[] = [
  { id: 'none', label: 'Clean Body', icon: '✨' },
  { id: 'racing_stripes', label: 'Twin Racing Bands', icon: '🏁' },
  { id: 'pinstripe_flames', label: 'Lowrider Flames', icon: '🔥' },
  { id: 'two_tone_roof', label: 'Two-Tone Roof', icon: '🎨' },
  { id: 'gold_band', label: 'Luxury Side Trim', icon: '⚜️' },
  { id: 'money_decal', label: '$$$ Money Print', icon: '💵' },
];

export const CAR_SECONDARY_COLORS: Array<{ id: string; label: string; hex: string }> = [
  { id: 'gold', label: '24K Gold', hex: '#facc15' },
  { id: 'white', label: 'Pearl White', hex: '#f8fafc' },
  { id: 'black', label: 'Jet Black', hex: '#0f172a' },
  { id: 'crimson', label: 'Candy Red', hex: '#ef4444' },
  { id: 'cyan', label: 'Ice Cyan', hex: '#38bdf8' },
  { id: 'pink', label: 'Hot Pink', hex: '#f472b6' },
  { id: 'lime', label: 'Money Green', hex: '#22c55e' },
  { id: 'purple', label: 'Royal Purple', hex: '#a855f7' },
];

// 10 Rim Styles
export const CAR_RIM_CATALOG: CatalogItem<RimStyleId>[] = [
  { id: 'dayton_wires', label: '100-Spoke Daytons', icon: '🕸️' },
  { id: 'gold_spinners', label: '3-Blade Spinners', icon: '🌀' },
  { id: 'deep_five_star', label: 'Deep 5-Star', icon: '⭐' },
  { id: 'turbine_blades', label: 'Aero Turbines', icon: '🌪️' },
  { id: 'dollar_rims', label: '$$$ Sign Rims', icon: '💲' },
  { id: 'heart_spokes', label: 'Diva Hearts', icon: '💖' },
  { id: 'mesh_bbs', label: 'BBS Mesh Gold', icon: '🔶' },
  { id: 'tri_bar', label: 'Tri-Bar Knockoff', icon: '🔱' },
  { id: 'stealth_monoblock', label: 'VIP Monoblock', icon: '⚫' },
  { id: 'diamond_cut', label: 'Diamond Multi-Spoke', icon: '💎' },
];

export const CAR_RIM_COLORS: Array<{ id: string; label: string; hex: string; dark: string }> = [
  { id: 'gold', label: '24K Gold', hex: '#fcd34d', dark: '#78350f' },
  { id: 'chrome', label: 'Mirror Chrome', hex: '#f1f5f9', dark: '#475569' },
  { id: 'blackout', label: 'Gloss Black', hex: '#334155', dark: '#020617' },
  { id: 'rosegold', label: 'Rose Gold', hex: '#fda4af', dark: '#881337' },
  { id: 'ice', label: 'Ice Blue', hex: '#38bdf8', dark: '#0c4a6e' },
  { id: 'candyred', label: 'Candy Red', hex: '#f87171', dark: '#7f1d1d' },
  { id: 'emerald', label: 'Money Green', hex: '#4ade80', dark: '#14532d' },
  { id: 'hotpink', label: 'Hot Pink', hex: '#f472b6', dark: '#831843' },
];

export const CAR_TINT_CATALOG: Array<{
  id: TintId;
  label: string;
  topColor: string;
  midColor: string;
  opacity: number;
}> = [
  { id: 'clear', label: 'Crystal Clear', topColor: '#e0f2fe', midColor: '#94a3b8', opacity: 0.42 },
  { id: 'smoked', label: 'Light Smoke', topColor: '#94a3b8', midColor: '#334155', opacity: 0.72 },
  { id: 'limo_black', label: '5% Limo Black', topColor: '#334155', midColor: '#020617', opacity: 0.96 },
  { id: 'gold_mirror', label: '24K Gold Mirror', topColor: '#fef08a', midColor: '#a16207', opacity: 0.88 },
  { id: 'purple_haze', label: 'Purple Haze', topColor: '#e9d5ff', midColor: '#581c87', opacity: 0.86 },
  { id: 'ruby_tint', label: 'Ruby Mirror', topColor: '#fecdd3', midColor: '#881337', opacity: 0.86 },
  { id: 'ice_blue', label: 'Ice Mirror', topColor: '#bae6fd', midColor: '#0369a1', opacity: 0.85 },
  { id: 'emerald_tint', label: 'Emerald Tint', topColor: '#bbf7d0', midColor: '#14532d', opacity: 0.85 },
];

export const CAR_TRIM_CATALOG: Array<{ id: TrimId; label: string; hex: string }> = [
  { id: 'chrome', label: 'Mirror Chrome', hex: '#f1f5f9' },
  { id: 'gold', label: '24K Gold Trim', hex: '#fbbf24' },
  { id: 'blackout', label: 'Blackout Stealth', hex: '#1e293b' },
  { id: 'rose_gold', label: 'Rose Gold', hex: '#fda4af' },
  { id: 'platinum', label: 'Ice Platinum', hex: '#bae6fd' },
];

export const CAR_ORNAMENT_CATALOG: CatalogItem<OrnamentId>[] = [
  { id: 'faction', label: 'Crew Default', icon: '🚘' },
  { id: 'crown', label: 'Royal Crown', icon: '👑' },
  { id: 'dollar', label: 'Gold $ Crest', icon: '💲' },
  { id: 'bullhorns', label: 'Texas Bullhorns', icon: '🤘' },
  { id: 'heart', label: 'Diamond Heart', icon: '💖' },
  { id: 'winged_v', label: 'Flying Wings', icon: '🪽' },
  { id: 'none', label: 'Shaved Smooth', icon: '🚫' },
];

export const CAR_UNDERGLOW_COLORS: Array<{ id: string; label: string; hex: string }> = [
  { id: 'faction', label: 'Crew Match', hex: 'faction' },
  { id: 'gold', label: '24K Gold', hex: '#facc15' },
  { id: 'cyan', label: 'Ice Neon', hex: '#22d3ee' },
  { id: 'pink', label: 'Hot Pink', hex: '#f472b6' },
  { id: 'emerald', label: 'Cash Green', hex: '#22c55e' },
  { id: 'crimson', label: 'Blood Red', hex: '#ef4444' },
  { id: 'purple', label: 'UV Violet', hex: '#c084fc' },
  { id: 'none', label: 'Off', hex: 'none' },
];

export function createDefaultPieceCustomization(
  theme: CrewTheme,
  role: Role = 'Pimp',
): PieceCustomization {
  const pal = FACTION_OUTFIT_PALETTES[theme] ?? FACTION_OUTFIT_PALETTES.East;
  const isFemaleCrew = theme === 'Pink' || theme === 'Blue' || theme === 'HunterGreen' || theme === 'Peach';
  const isBoss = role === 'Pimp' || role === 'Kingpin';
  const isBg = role === 'BG';

  if (isBoss) {
    return {
      hatId: role === 'Kingpin' ? 'crown' : isFemaleCrew ? 'tiara' : 'fedora',
      glassesId: isFemaleCrew ? 'cat_eye' : 'aviators',
      coatId: role === 'Kingpin' ? 'royal_mantle' : 'fur_collar',
      coatColor: pal.coatColor,
      pantsColor: pal.pantsColor,
      shoeColor: pal.shoeColor,
      jewelryId: isFemaleCrew ? 'diamond_choker' : 'dollar_medallion',
      accessoryId: isFemaleCrew ? 'designer_clutch' : 'gold_cane',
    };
  }

  if (isBg) {
    return {
      hatId: 'none',
      glassesId: 'wayfarers',
      coatId: 'leather_jacket',
      coatColor: pal.coatColor,
      pantsColor: pal.pantsColor,
      shoeColor: pal.shoeColor,
      jewelryId: 'cuban_gold',
      accessoryId: 'none',
    };
  }

  // HIT, Hoe, BB
  return {
    hatId: role === 'BB' ? (isFemaleCrew ? 'tiara' : 'beret') : 'none',
    glassesId: role === 'HIT' ? 'none' : 'cat_eye',
    coatId: role === 'BB' ? 'mink_coat' : role === 'Hoe' ? 'satin_robe' : 'none',
    coatColor: pal.coatColor,
    pantsColor: pal.pantsColor,
    shoeColor: pal.shoeColor,
    jewelryId: role === 'BB' ? 'diamond_choker' : role === 'Hoe' ? 'gold_hoops' : 'none',
    accessoryId: role === 'BB' ? 'cash_fan' : 'none',
  };
}

export function createDefaultCarCustomization(theme: CrewTheme): CarCustomization {
  const defaultRimStyle: RimStyleId =
    theme === 'North'
      ? 'dayton_wires'
      : theme === 'East'
        ? 'gold_spinners'
        : theme === 'South'
          ? 'deep_five_star'
          : theme === 'West'
            ? 'tri_bar'
            : theme === 'Purple'
              ? 'diamond_cut'
              : theme === 'Green'
                ? 'dollar_rims'
                : theme === 'Pink'
                  ? 'heart_spokes'
                  : theme === 'HunterGreen'
                    ? 'diamond_cut'
                    : theme === 'Peach'
                      ? 'heart_spokes'
                      : 'turbine_blades';

  return {
    paintId: 'faction',
    stripeId: 'none',
    secondaryColor: '#facc15',
    rimStyleId: defaultRimStyle,
    rimColorId: theme === 'South' ? 'chrome' : theme === 'Blue' ? 'ice' : 'gold',
    tintId: 'smoked',
    trimId: theme === 'South' ? 'blackout' : 'chrome',
    ornamentId: 'faction',
    underglowColor: 'faction',
    plateText: '',
  };
}

export function generateRandomPieceCustomization(theme: CrewTheme, role: Role): PieceCustomization {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const hats = HAT_CATALOG.filter((h) => h.id !== 'none');
  const glasses = GLASSES_CATALOG.filter((g) => g.id !== 'none');
  const coats = COAT_CATALOG.filter((c) => c.id !== 'none');
  const jewelry = JEWELRY_CATALOG.filter((j) => j.id !== 'none');
  const acc = ACCESSORY_CATALOG.filter((a) => a.id !== 'none');
  const isBoss = role === 'Pimp' || role === 'Kingpin';
  const pal = FACTION_OUTFIT_PALETTES[theme] ?? FACTION_OUTFIT_PALETTES.East;
  const randomColor = Math.random() > 0.45 ? { hex: pal.coatColor, dark: pal.pantsColor } : pick(COAT_COLORS);
  return {
    hatId: isBoss || Math.random() > 0.2 ? pick(hats).id : 'none',
    glassesId: Math.random() > 0.2 ? pick(glasses).id : 'none',
    coatId: isBoss || Math.random() > 0.2 ? pick(coats).id : 'none',
    coatColor: randomColor.hex,
    pantsColor: randomColor.dark,
    shoeColor: pal.shoeColor,
    jewelryId: pick(jewelry).id,
    accessoryId: pick(acc).id,
  };
}

// Rich role + faction tailored name pools (for generating 10 unique character names on demand)
const FEMALE_CHICANO_NAMES = [
  'Marisol', 'Lupita', 'Ximena', 'Esmeralda', 'Valeria', 'Paloma', 'Carmela', 'Rosita',
  'Yolanda', 'Bianca', 'Selena', 'Dulce', 'Sofia', 'Frida', 'Reina', 'Chiquita',
  'La Flaca', 'Estrella', 'Nena', 'Lola', 'Graciela', 'Veronica', 'Perla', 'Camila',
];

const FEMALE_EXTRA_NAMES = [
  'Velvet', 'Sapphire', 'Cashmere', 'Cinnamon', 'Honey', 'Diva', 'Starlight', 'Karma',
  'Mercedes', 'Lexus', 'Hennessy', 'Crystal', 'Vixen', 'Lace', 'Scarlett', 'Deja',
  'Tequila', 'Angel', 'Foxy', 'Bambi', 'Nyla', 'Jada', 'Zoe', 'Keke',
];

const BOSS_EPITHETS = [
  'Big', 'Slick', 'Money', 'Ice', 'King', 'Don', 'Velvet', 'Goldie', 'Smooth', 'Boss',
];

const FEMALE_BOSS_TITLES = [
  'Queen', 'Lady', 'Duchess', 'Ms.', 'Madam', 'Empress', 'Diamond', 'Goddess',
];

const BG_NAMES = [
  'Tank', 'Brutus', 'Goliath', 'Dozer', 'Brick', 'Kodiak', 'Diesel', 'Juggernaut',
  'Sledge', 'Knox', 'Rhino', 'Viper', 'Hoss', 'Cobra', 'Bouncer', 'Titan',
  'Razor', 'Mack', 'Bruno', 'Atlas', 'Moose', 'Chopper', 'Bane', 'Spike',
];

const CHICANO_BG_NAMES = [
  'El Oso', 'Toro', 'Gordito', 'El Tanque', 'Chivo', 'Rocco', 'Lobo', 'Bruto',
  'Ciclone', 'Navaja', 'Tigre', 'Matador', 'Pantera', 'Bala', 'El Jefe', 'El Morro',
];

function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates 10 unique, thematic character names tailored to both the piece's Role
 * and any of the 8 Crew Factions (`North`, `East`, `South`, `West`, `Purple`, `Green`, `Pink`, `Blue`).
 */
export function generateTenCharacterNames(role: Role, crewTheme: CrewTheme): string[] {
  const isFemaleCrew = crewTheme === 'Pink' || crewTheme === 'Blue' || crewTheme === 'HunterGreen' || crewTheme === 'Peach';
  const isMexicanCrew = crewTheme === 'North';
  const isFemaleRole = isFemaleCrew || role === 'HIT' || role === 'Hoe' || role === 'BB';

  const candidates: string[] = [];

  if (isMexicanCrew) {
    if (role === 'BG') {
      candidates.push(...CHICANO_BG_NAMES, ...MEXICAN_HOOD_NAMES.map((n) => `Big ${n}`));
    } else if (isFemaleRole) {
      candidates.push(
        ...FEMALE_CHICANO_NAMES,
        ...FEMALE_CHICANO_NAMES.slice(0, 8).map((n) => `La ${n.replace(/^La\s+/i, '')}`),
      );
    } else {
      candidates.push(
        ...MEXICAN_HOOD_NAMES,
        ...MEXICAN_HOOD_NAMES.slice(0, 12).map((n) => `Don ${n.replace(/^El\s+/i, '')}`),
      );
    }
  } else if (isFemaleCrew) {
    if (role === 'BG') {
      candidates.push(
        ...FEMALE_EXTRA_NAMES.map((n) => `Lady ${n}`),
        ...BLACK_HOOD_FEMALE_NAMES.slice(0, 10).map((n) => `Big ${n}`),
      );
    } else if (role === 'Pimp' || role === 'Kingpin') {
      const base = shuffleArray([...BLACK_HOOD_FEMALE_NAMES, ...FEMALE_EXTRA_NAMES]);
      candidates.push(
        ...base.slice(0, 12).map((n, i) => `${FEMALE_BOSS_TITLES[i % FEMALE_BOSS_TITLES.length]} ${n}`),
        ...FEMALE_EXTRA_NAMES,
      );
    } else {
      candidates.push(...BLACK_HOOD_FEMALE_NAMES, ...FEMALE_EXTRA_NAMES);
    }
  } else if (isFemaleRole) {
    candidates.push(...BLACK_HOOD_FEMALE_NAMES, ...FEMALE_EXTRA_NAMES);
  } else if (role === 'BG') {
    candidates.push(
      ...BG_NAMES,
      ...BLACK_HOOD_MALE_NAMES.slice(0, 10).map((n) => `Big ${n.replace(/^Big\s+/i, '')}`),
    );
  } else {
    const crewPrefix =
      crewTheme === 'Purple'
        ? ['Velvet', 'Prince', 'Royal', 'Plum']
        : crewTheme === 'Green'
          ? ['Money', 'Cash', 'Bankroll', 'Dollar']
          : crewTheme === 'East'
            ? ['24K', 'Gold', 'Penthouse', 'Champagne']
            : crewTheme === 'West'
              ? ['Midnight', 'Shadow', 'OG', 'Caddy']
              : ['Blaze', 'Donk', 'Hustle', 'South'];

    const shuffledMale = shuffleArray(BLACK_HOOD_MALE_NAMES);
    candidates.push(
      ...shuffledMale,
      ...shuffledMale.slice(0, 6).map((n, idx) => `${crewPrefix[idx % crewPrefix.length]} ${n}`),
      ...shuffledMale.slice(6, 12).map((n, idx) => `${BOSS_EPITHETS[idx % BOSS_EPITHETS.length]} ${n}`),
    );
  }

  const unique = Array.from(new Set(candidates));
  return shuffleArray(unique).slice(0, 10);
}

export function pickUniqueRandomCharacterName(
  role: Role,
  crewTheme: CrewTheme,
  takenNames: string[] = [],
): string {
  const taken = new Set(takenNames.map((n) => n.trim().toLowerCase()).filter(Boolean));
  const pool = generateTenCharacterNames(role, crewTheme);
  const fresh = pool.find((n) => !taken.has(n.toLowerCase()));
  if (fresh) return fresh;
  const secondPool = generateTenCharacterNames(role, crewTheme);
  return secondPool.find((n) => !taken.has(n.toLowerCase())) ?? secondPool[0] ?? 'Hustler';
}

export function getPieceDisplayName(
  piece: { customName?: string; role: Role },
  fallbackLabel: string,
): string {
  const trimmed = piece.customName?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallbackLabel;
}
