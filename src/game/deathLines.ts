const HILARIOUS_DEATH_LINES = [
  'TELL MY MAMA I LEFT THE STOVE ON!!',
  'NOT THE FRESH SNEAKERS!!',
  'MY RIMS AIN’T EVEN PAID OFF YET!!',
  'DELETE MY BROWSER HISTORY, BRO!!',
  'AW MAN, I JUST GOT A HAIRCUT!!',
  'WAIT — DID I LOCK MY CAR?!',
  'I WAS TWO DAYS FROM RETIRING OFF THIS BLOCK!!',
  'WHO’S GONNA FEED MY PITBULL?!',
  'AT LEAST DON’T CREASE MY JORDANS!!',
  'BRO, WE WAS JUST HAVING A DISAGREEMENT!!',
  'MY PHONE IS ON 2%... CALL AN AMBULANCE!!',
  'DON’T LET MY EX GET MY CHAIN!!',
  'MAN, I STILL GOT A COUPON FOR WINGSTOP!!',
  'OH, SO WE USING REAL BULLETS NOW?!',
  'PUT MY GOOD WATCH ON MY COFFIN, DAWG!!',
  'I KNEW I SHOULDN’T HAVE LEFT THE HOUSE TODAY!!',
  'THAT’S IT, I’M LEAVING A 1-STAR REVIEW!!',
  'MY CREDIT SCORE WAS FINALLY GOING UP!!',
  'AIGHT, IMMA JUST LAY RIGHT HERE FOR A SEC...',
  'YO, STOP! I’M TICKLISH!!',
];

const SURVIVE_HIT_LINES = [
  'OW! THAT STUNG, BRO!',
  'MY GOOD JACKET!!',
  'BRO, YOU GRAZED MY CHAIN!',
  'OH, IT’S ON NOW!!',
  'HEY! WATCH THE DRIP!',
  'TIS BUT A FLESH WOUND!',
  'OKAY, THAT ONE WAS RUDE!',
  'SHOTS FIRED?! I’M TELLIN’!',
];

let deathQueue: string[] = [];
let surviveQueue: string[] = [];

function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getNextDeathLine(): string {
  if (deathQueue.length === 0) {
    deathQueue = shuffle(HILARIOUS_DEATH_LINES);
  }
  return deathQueue.pop() ?? HILARIOUS_DEATH_LINES[0];
}

export function getNextSurviveHitLine(): string {
  if (surviveQueue.length === 0) {
    surviveQueue = shuffle(SURVIVE_HIT_LINES);
  }
  return surviveQueue.pop() ?? SURVIVE_HIT_LINES[0];
}
