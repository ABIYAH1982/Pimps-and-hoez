import type { CrewTheme } from './types';

// Large random pools of street/hood names so every new game feels fresh
export const BLACK_HOOD_MALE_NAMES = [
  'DeShawn',
  'Tyrone',
  'Darnell',
  'Lil Ray',
  'Big Slim',
  'Trey',
  'Malik',
  'Kareem',
  'Jermaine',
  'Terrell',
  'Quentin',
  'Lamar',
  'Cuddy',
  'Aaron',
  'Bully',
  'Darius',
  'Devonte',
  'Rashad',
  'Maurice',
  'Marquis',
  'Khalil',
  'Big Meech',
  'Smoke',
  'Dre',
  'Pookie',
  'Twin',
  'CJ',
  'Money Mike',
  'Slick Rick',
  'Ghost',
  'Montel',
  'Kev',
  'D-Bo',
  'Tone',
  'Trayvon',
  'J-Roc',
];

export const BLACK_HOOD_FEMALE_NAMES = [
  'Keisha',
  'Tasha',
  'Shanice',
  'Brianna',
  'Aaliyah',
  'Diamond',
  'Monique',
  'Latoya',
  'Kiara',
  'Tamika',
  'Destiny',
  'Nia',
  'Roxy',
  'Chanel',
  'Coco',
  'Shay',
  'Tiana',
  'Nadia',
  'Zuri',
  'Precious',
  'Simone',
  'Kendra',
  'Sasha',
  'Jasmine',
];

// Mexican / Chicano street names specifically for the Red (North) crew
export const MEXICAN_HOOD_NAMES = [
  'El Flaco',
  'Chato',
  'Tito',
  'Manny',
  'Gordo',
  'Chente',
  'Rico',
  'Mateo',
  'Lalo',
  'Nacho',
  'Chucho',
  'Beto',
  'Paco',
  'Diego',
  'Vato',
  'Cesar',
  'Raul',
  'Pancho',
  'Hector',
  'Kiko',
  'Primo',
  'Rafa',
  'Santos',
  'Chuy',
  'Memo',
  'Guero',
  'Nene',
  'Toro',
  'Cholo',
  'Beto Loco',
  'Angel',
  'Ernesto',
];

function pickRandomFrom(pool: string[], exclude: Set<string>): string {
  const available = pool.filter((n) => !exclude.has(n));
  const source = available.length > 0 ? available : pool;
  return source[Math.floor(Math.random() * source.length)] ?? 'Player';
}

/** Pick `count` unique random hood names for AI players at the start of a dice roll. */
export function pickInitialAiNames(count: number): string[] {
  const used = new Set<string>();
  const picked: string[] = [];
  for (let i = 0; i < count; i++) {
    const name = pickRandomFrom(BLACK_HOOD_MALE_NAMES, used);
    used.add(name);
    picked.push(name);
  }
  return picked;
}

/**
 * Resolve an AI player's name for their drafted crew theme:
 * - Red (North) always gets a random Mexican street name
 * - Pink / Blue (All-Female Queens) get a random female hood name
 * - All other crews get/keep a random Black/hood name
 */
export function pickAiNameForCrew(
  theme: CrewTheme,
  existingName: string | undefined,
  usedNames: Set<string>,
): string {
  if (theme === 'North') {
    return pickRandomFrom(MEXICAN_HOOD_NAMES, usedNames);
  }
  if (theme === 'Pink' || theme === 'Blue' || theme === 'HunterGreen' || theme === 'Peach') {
    return pickRandomFrom(BLACK_HOOD_FEMALE_NAMES, usedNames);
  }
  if (existingName && BLACK_HOOD_MALE_NAMES.includes(existingName) && !usedNames.has(existingName)) {
    return existingName;
  }
  return pickRandomFrom(BLACK_HOOD_MALE_NAMES, usedNames);
}
