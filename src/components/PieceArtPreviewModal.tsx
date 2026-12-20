import { useState } from 'react';
import { X, Grid2X2, Maximize2 } from 'lucide-react';
import pimpOpt3Img from '../assets/images/eastside_pimp_opt3_clean_1797665129591.jpg';
import hitOpt1Img from '../assets/images/eastside_hit_opt1_1797665992344.jpg';
import hitOpt2Img from '../assets/images/eastside_hit_opt2_1797665993459.jpg';
import hitOpt3Img from '../assets/images/eastside_hit_opt3_1797665993831.jpg';
import hoeOpt1Img from '../assets/images/eastside_hoe_opt1_1797666463948.jpg';
import hoeOpt2Img from '../assets/images/eastside_hoe_opt2_1797666464988.jpg';
import hoeOpt3Img from '../assets/images/eastside_hoe_opt3_1797666464123.jpg';
import bbOpt1Img from '../assets/images/eastside_bb_opt1_1797666716540.jpg';
import bbOpt2Img from '../assets/images/eastside_bb_opt2_1797666716352.jpg';
import bbOpt3Img from '../assets/images/eastside_bb_opt3_1797666717186.jpg';
import bgOpt1Img from '../assets/images/eastside_bg_opt1_1797666944997.jpg';
import bgOpt2Img from '../assets/images/eastside_bg_opt2_clean_1797666964426.jpg';
import bgOpt3Img from '../assets/images/eastside_bg_opt3_1797666946628.jpg';
import kngOpt1Img from '../assets/images/eastside_kingpin_opt1_1797667208778.jpg';
import kngOpt2Img from '../assets/images/eastside_kingpin_opt2_1797667209355.jpg';
import kngOpt3Img from '../assets/images/eastside_kingpin_opt3_1797667210376.jpg';

// South Side (Orange) — all 6 roles x 3 options (18 total)
import sHitOpt1Img from '../assets/images/south_hit_opt1_1797667466966.jpg';
import sHitOpt2Img from '../assets/images/south_hit_opt2_1797667467376.jpg';
import sHitOpt3Img from '../assets/images/south_hit_opt3_1797667467730.jpg';
import sHoeOpt1Img from '../assets/images/south_hoe_opt1_1797667514273.jpg';
import sHoeOpt2Img from '../assets/images/south_hoe_opt2_1797667514853.jpg';
import sHoeOpt3Img from '../assets/images/south_hoe_opt3_1797667516243.jpg';
import sBbOpt1Img from '../assets/images/south_bb_opt1_1797667516873.jpg';
import sBbOpt2Img from '../assets/images/south_bb_opt2_1797667516582.jpg';
import sBbOpt3Img from '../assets/images/south_bb_opt3_1797667518090.jpg';
import sPimpOpt1Img from '../assets/images/south_pimp_opt1_1797667444554.jpg';
import sPimpOpt2Img from '../assets/images/south_pimp_opt2_1797667444623.jpg';
import sPimpOpt3Img from '../assets/images/south_pimp_opt3_1797667445767.jpg';
import sBgOpt1Img from '../assets/images/south_bg_opt1_1797667469221.jpg';
import sBgOpt2Img from '../assets/images/south_bg_opt2_1797667469981.jpg';
import sBgOpt3Img from '../assets/images/south_bg_opt3_1797667470333.jpg';
import sKngOpt1Img from '../assets/images/south_kng_opt1_1797667445614.jpg';
import sKngOpt2Img from '../assets/images/south_kng_opt2_1797667446645.jpg';
import sKngOpt3Img from '../assets/images/south_kingpin_opt3_matched_1797667815380.jpg';

// West Side (All Black) — all 6 roles x 3 options (18 total, exact 1-to-1 matched characters)
import wHitOpt1Img from '../assets/images/west_hit_opt1_1797668376551.jpg';
import wHitOpt2Img from '../assets/images/west_hit_opt2_1797668377219.jpg';
import wHitOpt3Img from '../assets/images/west_hit_opt3_1797668378823.jpg';
import wHoeOpt1Img from '../assets/images/west_hoe_opt1_1797668400099.jpg';
import wHoeOpt2Img from '../assets/images/west_hoe_opt2_1797668401140.jpg';
import wHoeOpt3Img from '../assets/images/west_hoe_opt3_1797668401419.jpg';
import wBbOpt1Img from '../assets/images/west_bb_opt1_1797668402056.jpg';
import wBbOpt2Img from '../assets/images/west_bb_opt2_1797668402625.jpg';
import wBbOpt3Img from '../assets/images/west_bb_opt3_1797668404029.jpg';
import wPimpOpt1Img from '../assets/images/west_pimp_opt1_1797668378608.jpg';
import wPimpOpt2Img from '../assets/images/west_pimp_opt2_1797668380007.jpg';
import wPimpOpt3Img from '../assets/images/west_pimp_opt3_1797668380910.jpg';
import wBgOpt1Img from '../assets/images/west_bg_opt1_1797668381380.jpg';
import wBgOpt2Img from '../assets/images/west_bg_opt2_1797668381965.jpg';
import wBgOpt3Img from '../assets/images/west_bg_opt3_1797668382096.jpg';
import wKngOpt1Img from '../assets/images/west_kng_opt1_1797668406148.jpg';
import wKngOpt2Img from '../assets/images/west_kng_opt2_1797668406158.jpg';
import wKngOpt3Img from '../assets/images/west_kng_opt3_1797668406267.jpg';

// North Side (All Red — Mexican Crew) — all 6 roles x 3 options (18 total, exact 1-to-1 matched characters)
import nHitOpt1Img from '../assets/images/north_hit_opt1_1797668823001.jpg';
import nHitOpt2Img from '../assets/images/north_hit_opt2_1797668822838.jpg';
import nHitOpt3Img from '../assets/images/north_hit_opt3_1797668823710.jpg';
import nHoeOpt1Img from '../assets/images/north_hoe_opt1_1797668923481.jpg';
import nHoeOpt2Img from '../assets/images/north_hoe_opt2_1797668849402.jpg';
import nHoeOpt3Img from '../assets/images/north_hoe_opt3_1797668885681.jpg';
import nBbOpt1Img from '../assets/images/north_bb_opt1_1797668886358.jpg';
import nBbOpt2Img from '../assets/images/north_bb_opt2_1797668886388.jpg';
import nBbOpt3Img from '../assets/images/north_bb_opt3_1797668887936.jpg';
import nPimpOpt1Img from '../assets/images/north_pimp_opt1_1797668824470.jpg';
import nPimpOpt2Img from '../assets/images/north_pimp_opt2_1797668825256.jpg';
import nPimpOpt3Img from '../assets/images/north_pimp_opt3_1797668825966.jpg';
import nBgOpt1Img from '../assets/images/north_bg_opt1_1797668826624.jpg';
import nBgOpt2Img from '../assets/images/north_bg_opt2_1797668827042.jpg';
import nBgOpt3Img from '../assets/images/north_bg_opt3_1797668827973.jpg';
import nKngOpt1Img from '../assets/images/north_kng_opt1_1797668853455.jpg';
import nKngOpt2Img from '../assets/images/north_kng_opt2_1797668854135.jpg';
import nKngOpt3Img from '../assets/images/north_kng_opt3_1797668854717.jpg';

type SideKey = 'north' | 'west' | 'south' | 'east';

interface ArtOption {
  id: number;
  title: string;
  subtitle: string;
  src: string;
  locked?: boolean;
}

interface PieceGroup {
  key: string;
  tabLabel: string;
  heading: string;
  helper: string;
  options: ArtOption[];
  defaultOpt: number;
}

const NORTH_GROUPS: PieceGroup[] = [
  {
    key: 'north-hit',
    tabLabel: 'HIT ✓',
    heading: 'North Side HIT (Live)',
    helper: 'Option 3 is live & walking full-body on the North side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Dark Waves & Cropped Jacket',
        subtitle: 'Glossy dark waves w/ side part, crimson cropped jacket, plaid mini & red ankle boots',
        src: nHitOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Braided Ponytail & Trench',
        subtitle: 'High braided ponytail, scarlet trench mini dress & red knee boots',
        src: nHitOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Layered Curls & Fur Vest',
        subtitle: 'Retro layered dark curls & bangs, ruby jumpsuit, black fur vest & platform heels',
        src: nHitOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'north-hoe',
    tabLabel: 'Hoe ✓',
    heading: 'North Side Hoe (Live)',
    helper: 'Option 3 is live & walking full-body on the North side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Dark Waves & Sequined Wrap',
        subtitle: 'Same woman as HIT #1: crimson sequined wrap dress, black fur stole & red stilettos',
        src: nHoeOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Braided Ponytail & Halter',
        subtitle: 'Same woman as HIT #2: scarlet velvet halter jumpsuit, red-black fur coat & platforms',
        src: nHoeOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Curls & Sequined Blazer',
        subtitle: 'Same woman as HIT #3: ruby sequined blazer mini, black fur shrug & red knee boots',
        src: nHoeOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'north-bb',
    tabLabel: 'BB ✓',
    heading: 'North Side Bottom Bitch (Live)',
    helper: 'Option 3 is live & walking full-body on the North side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Waves, Mink & High-Slit Gown',
        subtitle: 'Same woman as HIT/Hoe #1: crimson mink, crystal gown, cat-eye shades & red purse',
        src: nBbOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Braids, Mink & Crystal Mini',
        subtitle: 'Same woman as HIT/Hoe #2: gold hair cuffs, scarlet mink, crystal mini & red purse',
        src: nBbOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Curls, Sequined Suit & Cape',
        subtitle: 'Same woman as HIT/Hoe #3: red-gold sequined pantsuit, mink cape, aviators & purse',
        src: nBbOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'north-pimp',
    tabLabel: 'Pimp ✓',
    heading: 'North Side Pimp (Live)',
    helper: 'Option 1 is live & walking full-body on the North side!',
    defaultOpt: 1,
    options: [
      {
        id: 1,
        title: 'Option 1 · Goatee & Ruby Pinstripe',
        subtitle: 'Suave boss w/ mustache & goatee, ruby pinstripe 3-piece, shades & red fedora',
        src: nPimpOpt1Img,
        locked: true,
      },
      {
        id: 2,
        title: 'Option 2 · Pencil Mustache & Velvet',
        subtitle: 'Classic boss w/ pencil mustache, crimson velvet blazer, black fur collar & fedora',
        src: nPimpOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Older Veteran & Overcoat',
        subtitle: 'Silver-streaked mustache & grey temples, burgundy belted overcoat & white feather',
        src: nPimpOpt3Img,
      },
    ],
  },
  {
    key: 'north-bg',
    tabLabel: 'BG ✓',
    heading: 'North Side Bodyguard (Live)',
    helper: 'Option 2 is live & walking full-body on the North side!',
    defaultOpt: 2,
    options: [
      {
        id: 1,
        title: 'Option 1 · Studded Crimson Biker',
        subtitle: 'Studded crimson biker gear, goatee, scar, bandana, shades & hip holster',
        src: nBgOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Tattooed Vest Enforcer',
        subtitle: 'Crimson biker vest, inked arms, paisley bandana, chain, scar & hip holster',
        src: nBgOpt2Img,
        locked: true,
      },
      {
        id: 3,
        title: 'Option 3 · Ruby Leather Trench',
        subtitle: 'Towering ruby leather trench, mustache/goatee, scar, shades & thigh holster',
        src: nBgOpt3Img,
      },
    ],
  },
  {
    key: 'north-kingpin',
    tabLabel: 'Kingpin ✓',
    heading: 'North Side Kingpin (Live)',
    helper: 'Option 1 is live — all 6 North Side Mexican pieces are complete!',
    defaultOpt: 1,
    options: [
      {
        id: 1,
        title: 'Option 1 · Goatee Boss & Lion Staff',
        subtitle: 'Same man as Pimp #1: crimson mink, ruby sequined 3-piece, diamond pendant & lion staff',
        src: nKngOpt1Img,
        locked: true,
      },
      {
        id: 2,
        title: 'Option 2 · Mustache Boss & Crown Pin',
        subtitle: 'Same man as Pimp #2: scarlet mink, crystal-lapel tux, medallion & gold lion staff',
        src: nKngOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Veteran Boss & Burgundy Mink',
        subtitle: 'Same older man as Pimp #3: silver mustache, burgundy mink, ruby-gold tux & lion staff',
        src: nKngOpt3Img,
      },
    ],
  },
];

const WEST_GROUPS: PieceGroup[] = [
  {
    key: 'west-hit',
    tabLabel: 'HIT ✓',
    heading: 'West Side HIT (Live)',
    helper: 'Option 3 is live & walking full-body on the West side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Braids & Cropped Leather',
        subtitle: 'Jet-black braids, cropped leather jacket, turtleneck, pleated mini & ankle boots',
        src: wHitOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Ponytail & Trench Mini',
        subtitle: 'High wavy ponytail, charcoal-black trench dress, silver buttons & knee boots',
        src: wHitOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Sleek Bob & Fur Vest',
        subtitle: 'Black bob & bangs, shiny satin jumpsuit, plush fur vest & platform heels',
        src: wHitOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'west-hoe',
    tabLabel: 'Hoe ✓',
    heading: 'West Side Hoe (Live)',
    helper: 'Option 3 is live & walking full-body on the West side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Braids & Sequined Wrap',
        subtitle: 'Same woman as HIT #1: sequined mini dress, plush black fur stole & stilettos',
        src: wHoeOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Ponytail & Halter Jumpsuit',
        subtitle: 'Same woman as HIT #2: satin halter jumpsuit, diamond belt & open fur coat',
        src: wHoeOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Sleek Bob & Blazer Dress',
        subtitle: 'Same woman as HIT #3: sequined blazer dress, fur shrug & knee boots',
        src: wHoeOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'west-bb',
    tabLabel: 'BB ✓',
    heading: 'West Side Bottom Bitch (Live)',
    helper: 'Option 3 is live & walking full-body on the West side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Braids, Mink & High-Slit Gown',
        subtitle: 'Same woman as HIT/Hoe #1: hair cuffs, cat-eye shades, mink coat, quilted purse',
        src: wBbOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Ponytail, Fur & Diamond Mini',
        subtitle: 'Same woman as HIT/Hoe #2: oversized shades, crystal mini, mink coat, quilted purse',
        src: wBbOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Bob, Sequined Suit & Mink Cape',
        subtitle: 'Same woman as HIT/Hoe #3: aviators, sequined pantsuit, mink cape, quilted purse',
        src: wBbOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'west-pimp',
    tabLabel: 'Pimp ✓',
    heading: 'West Side Pimp (Live)',
    helper: 'Option 1 is live & walking full-body on the West side!',
    defaultOpt: 1,
    options: [
      {
        id: 1,
        title: 'Option 1 · Goatee & Pinstripe Suit',
        subtitle: '3-piece black pinstripe, satin lapels, shades, Dobbs hat & ebony-chrome cane',
        src: wPimpOpt1Img,
        locked: true,
      },
      {
        id: 2,
        title: 'Option 2 · Pencil Mustache & Velvet',
        subtitle: 'Charcoal velvet blazer, fur collar, wide fedora, silver rings & chrome cane',
        src: wPimpOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Older Veteran & Leather Trench',
        subtitle: 'Silver-grey mustache & temples, aviators, belted leather trench & chrome cane',
        src: wPimpOpt3Img,
      },
    ],
  },
  {
    key: 'west-bg',
    tabLabel: 'BG ✓',
    heading: 'West Side Bodyguard (Live)',
    helper: 'Option 3 is live & walking full-body on the West side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Studded All-Black Biker',
        subtitle: 'Silver-studded leather jacket & pants, bandana, shades, scar & hip holster',
        src: wBgOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Tattooed Vest Enforcer',
        subtitle: 'Sleeveless leather vest, inked arms, paisley bandana, chain, scar & holster',
        src: wBgOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Leather Trench Enforcer',
        subtitle: 'Glossy billowing trench, goatee, shades, neck bandana, scar & thigh holster',
        src: wBgOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'west-kingpin',
    tabLabel: 'Kingpin ✓',
    heading: 'West Side Kingpin (Live)',
    helper: 'Option 1 is live & walking full-body on the West side!',
    defaultOpt: 1,
    options: [
      {
        id: 1,
        title: 'Option 1 · Goatee Boss & Silver Lion',
        subtitle: 'Same man as Pimp #1: huge black mink, sequined 3-piece, diamond pendant & lion staff',
        src: wKngOpt1Img,
        locked: true,
      },
      {
        id: 2,
        title: 'Option 2 · Mustache Boss & Crown Pin',
        subtitle: 'Same man as Pimp #2: sweeping mink, crystal-lapel tux, medallion & lion staff',
        src: wKngOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Veteran Boss & Pewter Mink',
        subtitle: 'Same older man as Pimp #3: silver mustache, plush mink, sequined tux & lion staff',
        src: wKngOpt3Img,
      },
    ],
  },
];

const SOUTH_GROUPS: PieceGroup[] = [
  {
    key: 'south-hit',
    tabLabel: 'HIT ✓',
    heading: 'South Side HIT (Live)',
    helper: 'Option 3 is live & walking full-body on the South side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Cropped Leather & Ponytail',
        subtitle: 'Burnt-orange cropped jacket, turtleneck, wrap skirt & heeled boots',
        src: sHitOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Trench Mini & Afro',
        subtitle: 'Tangerine belted trench dress, retro glasses, clutch & ankle boots',
        src: sHitOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Fur Vest Jumpsuit',
        subtitle: 'Sunset-orange satin flared jumpsuit, black fur vest & platform heels',
        src: sHitOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'south-hoe',
    tabLabel: 'Hoe ✓',
    heading: 'South Side Hoe (Live)',
    helper: 'Option 3 is live & walking full-body on the South side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Satin Wrap & Black Fur',
        subtitle: 'Glittering orange wrap dress, black fur stole, hoops & stiletto heels',
        src: sHoeOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Leopard Fur & Velvet Jumpsuit',
        subtitle: 'Tangerine velvet jumpsuit, orange-black fur coat & platform heels',
        src: sHoeOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Sequined Blazer & Knee Boots',
        subtitle: 'Sequined sunset blazer dress, black fur shrug & metallic orange boots',
        src: sHoeOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'south-bb',
    tabLabel: 'BB ✓',
    heading: 'South Side Bottom Bitch (Live)',
    helper: 'Option 3 is live & walking full-body on the South side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Orange Mink & Crystal Gown',
        subtitle: 'Full-length orange mink, diamond choker, shades, quilted purse & cap-toe heels',
        src: sBbOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Floor Fur & Diamond Mini',
        subtitle: 'Sweeping orange fur, diamond mini dress, shades, quilted purse & stilettos',
        src: sBbOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Sequined Suit & Orange Mink',
        subtitle: 'Sequined orange pantsuit, plush mink coat, aviators, diamonds & quilted purse',
        src: sBbOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'south-pimp',
    tabLabel: 'Pimp ✓',
    heading: 'South Side Pimp (Live)',
    helper: 'Option 3 is live & walking full-body on the South side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Burnt-Orange & Cream Fur',
        subtitle: '3-piece suit, cream fur collar, Dobbs hat & silver-orange cane',
        src: sPimpOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Pinstripe Overcoat & Shades',
        subtitle: 'Tangerine overcoat, houndstooth suit, goatee & ebony cane',
        src: sPimpOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Velvet Suit & Aviators',
        subtitle: 'Distinguished grey-haired boss, black fur collar, white feather hat & brass cane',
        src: sPimpOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'south-bg',
    tabLabel: 'BG ✓',
    heading: 'South Side Bodyguard (Live)',
    helper: 'Option 3 is live & walking full-body on the South side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Studded Orange Biker',
        subtitle: 'Burnt-orange studded leather jacket & pants, bandana, shades & scar',
        src: sBgOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Tattooed Vest Enforcer',
        subtitle: 'Tangerine biker vest, inked arms, paisley bandana, chain & scar',
        src: sBgOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Leather Trench Biker',
        subtitle: 'Sunset-orange leather trench, bandana, shades, goatee, scar & thigh holster',
        src: sBgOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'south-kingpin',
    tabLabel: 'Kingpin ✓',
    heading: 'South Side Kingpin (Live)',
    helper: 'Matched older-man face from Pimp 3 wearing Kingpin 3’s mink coat & lion staff!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Tangerine Mink & Panther Staff',
        subtitle: 'Goatee boss, sparkling suit, diamond hatband & gold staff',
        src: sKngOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Tiger Collar & Lion Staff',
        subtitle: 'Suave boss, orange mink w/ tiger collar, crown pin & lion staff',
        src: sKngOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Matched Boss & Orange Mink',
        subtitle: 'Same older grey-haired boss from Pimp 3 in huge orange mink, sequined suit, pendant & lion staff',
        src: sKngOpt3Img,
        locked: true,
      },
    ],
  },
];

const EAST_GROUPS: PieceGroup[] = [
  {
    key: 'east-kingpin',
    tabLabel: 'Kingpin ✓',
    heading: 'Eastside Kingpin (Live)',
    helper: 'Option 3 is live — all 6 Eastside Yellow pieces are complete!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Gold Sparkle & Roaring Lion',
        subtitle: 'Huge canary mink, sparkling gold 3-piece suit, diamond hatband, rings & lion staff',
        src: kngOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Leopard Collar & Diamond Lion',
        subtitle: 'Massive mink with leopard collar, crown hat pin, shades & lion clamping a diamond',
        src: kngOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Draped Mink & Cream Velvet',
        subtitle: 'Royal yellow mink cape, cream-gold suit, giant diamond pendant & solid gold lion staff',
        src: kngOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'east-bg',
    tabLabel: 'BG ✓',
    heading: 'Eastside Bodyguard (Live)',
    helper: 'Option 1 is live & walking full-body on the East side!',
    defaultOpt: 1,
    options: [
      {
        id: 1,
        title: 'Option 1 · Studded Biker Jacket',
        subtitle: 'All-yellow studded leather jacket & pants, bandana, shades, scar & hip holster',
        src: bgOpt1Img,
        locked: true,
      },
      {
        id: 2,
        title: 'Option 2 · Tattooed Vest Enforcer',
        subtitle: 'Yellow leather biker vest, inked arms, paisley bandana, chain, scar & hip holster',
        src: bgOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Leather Trench Biker',
        subtitle: 'Yellow leather trench coat, flying bandana tails, goatee, scar & armored boots',
        src: bgOpt3Img,
      },
    ],
  },
  {
    key: 'east-bb',
    tabLabel: 'BB ✓',
    heading: 'Eastside Bottom Bitch (Live)',
    helper: 'Option 3 is live & walking full-body on the East side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Yellow Fur & Diamond Mini',
        subtitle: 'Floor-length canary fur, diamond mini gown, choker, hair cuffs, shades & quilted purse',
        src: bbOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Sequined Suit & High Updo',
        subtitle: 'Sequined yellow pantsuit, plush fur collar, high braided updo, aviators & diamonds',
        src: bbOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Fur Cape & High-Slit Gown',
        subtitle: 'Sweeping yellow fur cape, crystal gown, cat-eye shades, watch & cap-toe stilettos',
        src: bbOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'east-hoe',
    tabLabel: 'Hoe ✓',
    heading: 'Eastside Hoe (Live)',
    helper: 'Option 1 is live & walking full-body on the East side!',
    defaultOpt: 1,
    options: [
      {
        id: 1,
        title: 'Option 1 · Satin Wrap & Black Fur',
        subtitle: 'Gold satin wrap dress, plush black fur stole, gold hoops, bangles & quilted clutch',
        src: hoeOpt1Img,
        locked: true,
      },
      {
        id: 2,
        title: 'Option 2 · Leopard Fur & Jumpsuit',
        subtitle: 'Yellow velvet jumpsuit, yellow-black leopard fur coat, layered chains & platforms',
        src: hoeOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Sequined Blazer & Gold Boots',
        subtitle: 'Shimmering sequined yellow blazer dress, black fur shrug & knee-high gold boots',
        src: hoeOpt3Img,
      },
    ],
  },
  {
    key: 'east-hit',
    tabLabel: 'H.I.T. ✓',
    heading: 'Eastside Hoe in Training (Live)',
    helper: 'Option 3 is live & walking full-body on the East side!',
    defaultOpt: 3,
    options: [
      {
        id: 1,
        title: 'Option 1 · Belted Trench Dress',
        subtitle: 'Canary-yellow belted coat dress, black buttons, yellow-black heeled boots & clutch',
        src: hitOpt1Img,
      },
      {
        id: 2,
        title: 'Option 2 · Fur Vest Jumpsuit',
        subtitle: 'Golden-yellow satin flared jumpsuit, black fur vest (matches East Pimp) & platform heels',
        src: hitOpt2Img,
      },
      {
        id: 3,
        title: 'Option 3 · Sleek Braids & Wrap Skirt',
        subtitle: 'Yellow cropped jacket, turtleneck, yellow-black wrap skirt, shades & shoulder purse',
        src: hitOpt3Img,
        locked: true,
      },
    ],
  },
  {
    key: 'east-pimp',
    tabLabel: 'Pimp ✓',
    heading: 'Eastside Pimp (Live)',
    helper: 'Locked in & walking full-body across the board!',
    defaultOpt: 3,
    options: [
      {
        id: 3,
        title: 'Option 3 · 1970s Chicago Noir',
        subtitle: 'Golden-yellow suit, black fur overcoat, Dobbs hat & chrome-gold cane',
        src: pimpOpt3Img,
        locked: true,
      },
    ],
  },
];

interface PieceArtPreviewModalProps {
  onClose: () => void;
}

export function PieceArtPreviewModal({ onClose }: PieceArtPreviewModalProps) {
  const [side, setSide] = useState<SideKey>('north');
  const [showAllGrid, setShowAllGrid] = useState<boolean>(true);
  const groups =
    side === 'north'
      ? NORTH_GROUPS
      : side === 'west'
        ? WEST_GROUPS
        : side === 'south'
          ? SOUTH_GROUPS
          : EAST_GROUPS;
  const [groupKey, setGroupKey] = useState<string>(NORTH_GROUPS[0].key);
  const group = groups.find((g) => g.key === groupKey) ?? groups[0];
  const [selectedId, setSelectedId] = useState<number>(group.defaultOpt);

  const active =
    group.options.find((opt) => opt.id === selectedId) ?? group.options[0];

  const switchSide = (nextSide: SideKey) => {
    setSide(nextSide);
    const nextGroups =
      nextSide === 'north'
        ? NORTH_GROUPS
        : nextSide === 'west'
          ? WEST_GROUPS
          : nextSide === 'south'
            ? SOUTH_GROUPS
            : EAST_GROUPS;
    setGroupKey(nextGroups[0].key);
    setSelectedId(nextGroups[0].defaultOpt);
    setShowAllGrid(nextSide === 'north' || nextSide === 'west' || nextSide === 'south');
  };

  const switchGroup = (nextKey: string) => {
    setGroupKey(nextKey);
    const next = groups.find((g) => g.key === nextKey);
    if (next) setSelectedId(next.defaultOpt);
    setShowAllGrid(false);
  };

  const zoomOption = (nextKey: string, optId: number) => {
    setGroupKey(nextKey);
    setSelectedId(optId);
    setShowAllGrid(false);
  };

  const accentBorder =
    side === 'north'
      ? 'border-[#f87171]/60'
      : side === 'west'
        ? 'border-[#cbd5e1]/60'
        : side === 'south'
          ? 'border-[#fb923c]/60'
          : 'border-[#f5b942]/50';
  const accentText =
    side === 'north'
      ? 'text-[#f87171]'
      : side === 'west'
        ? 'text-[#e2e8f0]'
        : side === 'south'
          ? 'text-[#fb923c]'
          : 'text-[#f5b942]';
  const accentBg =
    side === 'north'
      ? 'bg-[#f87171]'
      : side === 'west'
        ? 'bg-[#e2e8f0]'
        : side === 'south'
          ? 'bg-[#fb923c]'
          : 'bg-[#f5b942]';
  const accentActiveTab =
    side === 'north'
      ? 'border-[#f87171] bg-[#f87171]/20 text-[#fca5a5]'
      : side === 'west'
        ? 'border-[#cbd5e1] bg-[#cbd5e1]/20 text-white'
        : side === 'south'
          ? 'border-[#fb923c] bg-[#fb923c]/20 text-[#fdba74]'
          : 'border-[#f5b942] bg-[#f5b942]/18 text-[#f5b942]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2.5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Piece Art Preview"
    >
      <div
        className={`flex max-h-[94vh] w-full max-w-[490px] flex-col overflow-hidden rounded-[16px] border ${accentBorder} bg-[#161923] shadow-2xl`}
      >
        {/* Fixed header */}
        <div className="shrink-0 border-b border-[#2f3447] px-3.5 pt-3 pb-2.5">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <h2 className={`font-display text-lg font-extrabold leading-tight ${accentText}`}>
                {showAllGrid
                  ? side === 'north'
                    ? 'North Side (All Red) — All 6 Live!'
                    : side === 'west'
                      ? 'West Side (All Black) — All 6 Live!'
                      : 'South Side (Orange) — All 6 Live!'
                  : group.heading}
              </h2>
              <p className="mt-0.5 text-[11px] leading-snug text-[#98a0b8]">
                {showAllGrid
                  ? side === 'north'
                    ? 'HIT #3, Hoe #3, BB #3, Pimp #1, Kingpin #1 & BG #2 are live — 24/24 pieces complete!'
                    : side === 'west'
                      ? 'HIT #3, Hoe #3, BB #3, Pimp #1, Kingpin #1 & BG #3 are live on the board!'
                      : 'All 6 South Side pieces (Option 3 set) are live on the board — Kingpin matched to Pimp 3.'
                  : group.helper}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="shrink-0 rounded-[8px] border border-[#2f3447] bg-[#1f2330] p-1.5 text-[#f3f5fa] hover:border-[#f5b942]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Side Switcher */}
          <div className="mb-2 grid grid-cols-2 gap-1 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => switchSide('north')}
              className={`rounded-[8px] border px-1.5 py-1.5 text-[10px] font-extrabold transition-colors ${
                side === 'north'
                  ? 'border-[#f87171] bg-[#f87171]/20 text-[#fca5a5]'
                  : 'border-[#2f3447] bg-[#10131c] text-[#98a0b8] hover:text-white'
              }`}
            >
              North (Red) ✓
            </button>
            <button
              type="button"
              onClick={() => switchSide('west')}
              className={`rounded-[8px] border px-1.5 py-1.5 text-[10px] font-extrabold transition-colors ${
                side === 'west'
                  ? 'border-[#cbd5e1] bg-[#cbd5e1]/20 text-white'
                  : 'border-[#2f3447] bg-[#10131c] text-[#98a0b8] hover:text-white'
              }`}
            >
              West (Black) ✓
            </button>
            <button
              type="button"
              onClick={() => switchSide('south')}
              className={`rounded-[8px] border px-1.5 py-1.5 text-[10px] font-extrabold transition-colors ${
                side === 'south'
                  ? 'border-[#fb923c] bg-[#fb923c]/20 text-[#fdba74]'
                  : 'border-[#2f3447] bg-[#10131c] text-[#98a0b8] hover:text-white'
              }`}
            >
              South (Orange) ✓
            </button>
            <button
              type="button"
              onClick={() => switchSide('east')}
              className={`rounded-[8px] border px-1.5 py-1.5 text-[10px] font-extrabold transition-colors ${
                side === 'east'
                  ? 'border-[#f5b942] bg-[#f5b942]/20 text-[#fde047]'
                  : 'border-[#2f3447] bg-[#10131c] text-[#98a0b8] hover:text-white'
              }`}
            >
              East (Yellow) ✓
            </button>
          </div>

          {/* Role tabs + All 18 toggle */}
          <div className="flex flex-wrap items-center gap-1">
            {(side === 'north' || side === 'west' || side === 'south') && (
              <button
                type="button"
                onClick={() => setShowAllGrid(true)}
                className={`inline-flex items-center gap-1 rounded-[7px] border px-2 py-1 text-[10.5px] font-bold ${
                  showAllGrid
                    ? accentActiveTab
                    : 'border-[#2f3447] bg-[#1f2330] text-[#d3d9eb] hover:border-[#4b5370]'
                }`}
              >
                <Grid2X2 className="h-3 w-3" />
                All 18
              </button>
            )}
            {groups.map((g) => (
              <button
                key={g.key}
                type="button"
                onClick={() => switchGroup(g.key)}
                className={`rounded-[7px] border px-2 py-1 text-[10.5px] font-bold ${
                  !showAllGrid && g.key === group.key
                    ? accentActiveTab
                    : 'border-[#2f3447] bg-[#1f2330] text-[#d3d9eb] hover:border-[#4b5370]'
                }`}
              >
                {g.tabLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-3">
          {(side === 'north' || side === 'west' || side === 'south') && showAllGrid ? (
            <div className="space-y-4">
              {groups.map((g) => (
                <section
                  key={g.key}
                  className="rounded-[12px] border border-[#2f3447] bg-[#10131c] p-2.5"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div>
                      <h3
                        className={`text-xs font-extrabold ${
                          side === 'north'
                            ? 'text-[#fca5a5]'
                            : side === 'west'
                              ? 'text-[#e2e8f0]'
                              : 'text-[#fdba74]'
                        }`}
                      >
                        {g.heading}
                      </h3>
                      <p className="text-[10px] text-[#98a0b8]">{g.helper}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchGroup(g.key)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-[6px] border border-[#2f3447] bg-[#1f2330] px-2 py-1 text-[10px] font-bold text-[#f3f5fa] hover:border-[#cbd5e1]"
                    >
                      <Maximize2 className="h-2.5 w-2.5" />
                      Zoom
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {g.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => zoomOption(g.key, opt.id)}
                        className={`group overflow-hidden rounded-[9px] border bg-[#161a26] text-left transition-transform hover:border-[#cbd5e1] active:scale-[0.97] ${
                          opt.locked ? 'border-[#2ecc71]/80' : 'border-[#2f3447]'
                        }`}
                      >
                        <img
                          src={opt.src}
                          alt={`${g.tabLabel} Option ${opt.id}`}
                          className="block aspect-[2/3] w-full object-contain bg-[#161a26]"
                        />
                        <div className="border-t border-[#1e2333] bg-[#141824] px-1 py-1 text-center text-[10px] font-extrabold text-[#f3f5fa]">
                          {opt.locked ? `#${opt.id} LIVE ✓` : `${g.tabLabel} #${opt.id}`}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <>
              {/* Large featured view */}
              <div
                className={`mb-3 overflow-hidden rounded-[12px] border ${accentBorder} ${
                  side === 'north' || side === 'west' ? 'bg-[#161a26]' : 'bg-[#0c0e14]'
                }`}
              >
                <img
                  src={active.src}
                  alt={active.title}
                  className="mx-auto block aspect-[2/3] max-h-[380px] w-full object-contain"
                />
                <div className="border-t border-[#2f3447] bg-[#10131c] px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-white">{active.title}</div>
                    {active.locked && (
                      <span className="rounded bg-[#2ecc71]/20 px-1.5 py-0.5 font-mono text-[10px] font-black text-[#69f0ae]">
                        ON BOARD
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11.5px] leading-snug text-[#d3d9eb]">
                    {active.subtitle}
                  </div>
                </div>
              </div>

              {/* Thumbnails */}
              {group.options.length > 1 && (
                <div className="grid grid-cols-3 gap-2">
                  {group.options.map((opt) => {
                    const isSel = opt.id === active.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedId(opt.id)}
                        className={`overflow-hidden rounded-[10px] border-2 text-left transition-transform active:scale-[0.97] ${
                          side === 'north' || side === 'west' ? 'bg-[#161a26]' : 'bg-[#0c0e14]'
                        } ${
                          isSel
                            ? side === 'north'
                              ? 'border-[#f87171] shadow-[0_0_0_1px_#f87171]'
                              : side === 'west'
                                ? 'border-[#cbd5e1] shadow-[0_0_0_1px_#cbd5e1]'
                                : side === 'south'
                                  ? 'border-[#fb923c] shadow-[0_0_0_1px_#fb923c]'
                                  : 'border-[#f5b942] shadow-[0_0_0_1px_#f5b942]'
                            : 'border-[#2f3447] hover:border-[#4b5370]'
                        }`}
                      >
                        <img
                          src={opt.src}
                          alt={opt.title}
                          className="block aspect-[2/3] w-full object-contain"
                        />
                        <div className="bg-[#10131c] px-1.5 py-1 text-center text-[10.5px] font-bold text-[#f3f5fa]">
                          {opt.locked ? `Opt ${opt.id} ✓` : `Option ${opt.id}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Fixed footer */}
        <div className="shrink-0 border-t border-[#2f3447] bg-[#12151f] px-3.5 py-2.5">
          {side === 'north' && (
            <p className="mb-2 text-center text-[10.5px] font-semibold text-[#69f0ae]">
              All 6 North Side (All Red) pieces are live — all 24 custom board pieces complete!
            </p>
          )}
          {side === 'west' && (
            <p className="mb-2 text-center text-[10.5px] font-semibold text-[#69f0ae]">
              All 6 West Side (All Black) pieces are live on the board!
            </p>
          )}
          {side === 'south' && (
            <p className="mb-2 text-center text-[10.5px] font-semibold text-[#69f0ae]">
              All 6 South Side (Orange) pieces are live on the board!
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`w-full rounded-[10px] ${accentBg} px-4 py-2 text-sm font-extrabold text-[#111] transition-transform hover:brightness-110 active:scale-[0.98]`}
          >
            Close Preview &amp; Back to Game
          </button>
        </div>
      </div>
    </div>
  );
}
