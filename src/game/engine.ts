import {
  AI_NAMES,
  COORDS,
  GAME_CONFIG,
  NEIGHBOR_SIDES,
  OPPOSITE_SIDE,
  PAYDAY_RATES,
  PERSUADABLE_ROLES,
  PLAYER_COLORS,
  ROLE_META,
  ROWS,
  SHOOTABLE,
  SIDES,
  START_SQUARE,
  getBuyCost,
  getGunCost,
  getUpgradeCost,
  revealKey,
} from './config';
import { getSpecificJobUpfrontCash } from './outcomes';
import {
  getMysteryDeckEdition,
  pickRandomMysteryDeckId,
  shuffleMysteryCardsForVisit,
} from './mysteryOutcomes';
import {
  createDefaultPieceCustomization,
  getPieceDisplayName,
  pickUniqueRandomCharacterName,
} from './customization';
import type { CarCustomization, PieceCustomization } from './customization';
import { pickAiNameForCrew } from './names';
import { CREW_THEME_META } from './pieceArt';
import type {
  Coord,
  DraftSlot,
  GameState,
  LogEntry,
  ModalAction,
  MoveDest,
  Outcome,
  PeriodicPayoutEvent,
  Piece,
  Player,
  Row,
  Side,
  SideJob,
} from './types';
import { sfx } from './sound';

export function buildDeck(): Coord[] {
  const deck: Coord[] = [];
  for (let i = 0; i < 4; i++) {
    for (const c of COORDS) deck.push(c);
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function cloneState(state: GameState): GameState {
  return {
    ...state,
    deck: [...state.deck],
    discardPile: [...(state.discardPile ?? [])],
    players: state.players.map((p) => ({
      ...p,
      carCustom: p.carCustom ? { ...p.carCustom } : undefined,
      sideJobs: {
        North: p.sideJobs.North.map((j) => ({ ...j })),
        East: p.sideJobs.East.map((j) => ({ ...j })),
        South: p.sideJobs.South.map((j) => ({ ...j })),
        West: p.sideJobs.West.map((j) => ({ ...j })),
      },
    })),
    pieces: state.pieces.map((pc) => ({
      ...pc,
      customization: pc.customization ? { ...pc.customization } : undefined,
    })),
    logs: [...state.logs],
    revealed: { ...state.revealed },
    lastTrail: state.lastTrail ? { ...state.lastTrail } : null,
    lastOutcomeBanner: state.lastOutcomeBanner ? { ...state.lastOutcomeBanner } : null,
    modal: null,
    positioningBg: state.positioningBg ? { ...state.positioningBg, bgIds: [...state.positioningBg.bgIds] } : null,
    pendingMystery: state.pendingMystery
      ? {
          ...state.pendingMystery,
          cards: state.pendingMystery.cards.map((c) => ({ ...c })),
        }
      : null,
    pendingJobPayouts: state.pendingJobPayouts
      ? state.pendingJobPayouts.map((ev) => ({ ...ev }))
      : null,
  };
}

export function addLog(
  state: GameState,
  message: string,
  tone: LogEntry['tone'] = 'neutral',
) {
  const p = state.players[state.turnIndex];
  const entry: LogEntry = {
    id: state.nextLogId++,
    round: state.round,
    turnText: p ? `${p.name} · T${p.turnsTaken}` : `Round ${state.round}`,
    message,
    tone,
  };
  state.logs.unshift(entry);
  if (state.logs.length > GAME_CONFIG.MAX_LOG_ENTRIES) {
    state.logs.pop();
  }
}

export function currentPlayer(state: GameState): Player {
  return state.players[state.turnIndex];
}

export function shortPlayerName(player: Player | undefined | null): string {
  if (!player) return 'Player';
  return player.name.replace(/\s*\([^)]*\)\s*$/, '').trim() || 'You';
}

export function piecesAt(state: GameState, side: Side, coord: Coord): Piece[] {
  return state.pieces.filter((pc) => pc.side === side && pc.coord === coord);
}

export function playerPieces(state: GameState, ownerId: number): Piece[] {
  return state.pieces.filter((pc) => pc.ownerId === ownerId);
}

export function isNegativeTrait(job: { val: number; label: string }): boolean {
  return job.val < 0 || /fall in love|drug habit/i.test(job.label || '');
}

export function clearNegativeTraitsForPiece(
  state: GameState,
  player: Player,
  piece: Piece,
  reason: string,
): string[] {
  const cleared: string[] = [];
  for (const s of SIDES) {
    const kept = [];
    for (const j of player.sideJobs[s]) {
      if (j.pieceId === piece.id && isNegativeTrait(j)) {
        cleared.push(`${s}: ${j.label}`);
      } else {
        kept.push(j);
      }
    }
    player.sideJobs[s] = kept;
  }
  if (cleared.length > 0) {
    addLog(
      state,
      `Cleared negative trait(s) for ${ROLE_META[piece.role].label} (${reason}): ${cleared.join(', ')}.`,
      'neutral',
    );
  }
  return cleared;
}

export function clearFallInLoveForPiece(
  state: GameState,
  player: Player,
  piece: Piece,
): string[] {
  const cleared: string[] = [];
  for (const s of SIDES) {
    const kept = [];
    for (const j of player.sideJobs[s]) {
      if (j.pieceId === piece.id && /fall in love/i.test(j.label || '')) {
        cleared.push(`${s}: ${j.label}`);
      } else {
        kept.push(j);
      }
    }
    player.sideJobs[s] = kept;
  }
  if (cleared.length > 0) {
    addLog(
      state,
      `${getPieceDisplayName(piece, ROLE_META[piece.role].label)} is no longer in love — cleared ${cleared.join(', ')}!`,
      'gain',
    );
  }
  return cleared;
}

export function clearAllJobsForPiece(state: GameState, pieceId: number) {
  for (const p of state.players) {
    for (const s of SIDES) {
      p.sideJobs[s] = p.sideJobs[s].filter((j) => j.pieceId !== pieceId);
    }
  }
}

export function forfeitJobsForPieceOnSide(
  state: GameState,
  player: Player,
  piece: Piece,
  side: Side,
): string[] {
  const list = player.sideJobs[side] || [];
  const kept = [];
  const forfeited: string[] = [];
  for (const j of list) {
    if (j.pieceId === piece.id) {
      forfeited.push(j.label);
    } else {
      kept.push(j);
    }
  }
  player.sideJobs[side] = kept;
  if (forfeited.length > 0) {
    addLog(
      state,
      `${shortPlayerName(player)} forfeited job(s) on ${side} by leaving in a cab: ${forfeited.join(', ')}.`,
      'alert',
    );
  }
  return forfeited;
}

export function deduplicateJobsForPlayer(player: Player): void {
  for (const side of SIDES) {
    const list = player.sideJobs[side];
    if (!list || list.length <= 1) continue;
    const seen = new Set<string>();
    const kept: SideJob[] = [];
    for (const j of list) {
      const key = `${j.pieceId}:${j.label}`;
      if (!seen.has(key)) {
        seen.add(key);
        kept.push(j);
      }
    }
    player.sideJobs[side] = kept;
  }
}

export function getAllActiveJobsForPlayer(player: Player) {
  const list: Array<{ side: Side; id: number; pieceId: number; label: string; val: number; interval: number; counter: number }> = [];
  for (const side of SIDES) {
    for (const job of player.sideJobs[side]) {
      list.push({ side, ...job });
    }
  }
  return list;
}

export function computeSameSidePayday(state: GameState, player: Player, piece: Piece) {
  const targetSide = piece.side;
  const anchorRole = piece.role === 'Kingpin' ? 'Kingpin' : 'Pimp';
  const rates = PAYDAY_RATES[targetSide][anchorRole];
  const crewOnSide = state.pieces.filter(
    (x) => x.ownerId === player.id && x.side === targetSide && x.id !== piece.id,
  );
  let total = 0;
  for (const c of crewOnSide) {
    const payout = rates[c.role];
    if (payout) total += payout;
  }
  return { total, crewCount: crewOnSide.length, targetSide };
}

export function eliminatePlayer(state: GameState, player: Player, reason: string) {
  if (player.eliminated) return;
  player.eliminated = true;
  if (!player.isCpu) {
    state.gameOverReason = reason;
  }
  state.pieces = state.pieces.filter((pc) => pc.ownerId !== player.id);
  for (const s of SIDES) {
    player.sideJobs[s] = [];
  }
  addLog(state, `ELIMINATED: ${player.name} — ${reason}.`, 'alert');
}

export function checkPlayerEliminationAfterPieceLoss(
  state: GameState,
  player: Player,
  lostRole: string,
  cause: string,
) {
  const remaining = playerPieces(state, player.id);
  const hasBoss = remaining.some((pc) => pc.role === 'Pimp' || pc.role === 'Kingpin');
  if (!hasBoss) {
    const label = lostRole === 'Kingpin' ? 'Kingpin' : 'Pimp';
    eliminatePlayer(state, player, `Lost last ${label} (${cause})`);
    if (!player.isCpu) checkWinner(state);
  } else if (remaining.length === 0) {
    eliminatePlayer(state, player, `Lost all crew pieces (${cause})`);
    if (!player.isCpu) checkWinner(state);
  }
}

export function applyCashDelta(
  state: GameState,
  player: Player,
  amount: number,
  reason: string,
  opts: { allowDebt?: boolean } = {},
): number {
  const prevCash = player.cash;
  const allowDebt = opts.allowDebt !== false;
  let nextCash = prevCash + amount;
  if (!allowDebt && nextCash < 0) nextCash = 0;
  player.cash = nextCash;
  const delta = nextCash - prevCash;

  if (delta > 0) {
    addLog(state, `${player.name} +$${delta} (${reason}) → $${player.cash}`, 'gain');
  } else if (delta < 0) {
    addLog(state, `${player.name} -$${Math.abs(delta)} (${reason}) → $${player.cash}`, 'loss');
  } else if (amount !== 0) {
    addLog(state, `${player.name} cash unchanged at $${player.cash} (${reason}).`, 'neutral');
  }

  if (player.cash <= GAME_CONFIG.DEBT_LIMIT && !player.eliminated) {
    eliminatePlayer(state, player, `Lost all your money (debt reached $${GAME_CONFIG.DEBT_LIMIT.toLocaleString()})`);
    if (!player.isCpu) checkWinner(state);
  }
  return delta;
}

export function checkWinner(state: GameState): boolean {
  const alreadyOver = state.phase === 'GAME_OVER';
  const human = state.players.find((p) => !p.isCpu);
  const alive = state.players.filter((p) => !p.eliminated);

  // If the human player is eliminated (broke/debt limit OR shot off the board), end the game right away!
  if (human && human.eliminated) {
    state.phase = 'GAME_OVER';
    if (alive.length > 0) {
      const richest = [...alive].sort((a, b) => b.cash - a.cash)[0];
      state.winnerId = richest?.id ?? null;
    } else {
      state.winnerId = null;
    }
    if (!alreadyOver) {
      sfx.loss();
    }
    return true;
  }

  if (alive.length === 1) {
    state.phase = 'GAME_OVER';
    state.winnerId = alive[0].id;
    if (!alreadyOver) {
      sfx.victory();
    }
    return true;
  }
  if (alive.length === 0) {
    state.phase = 'GAME_OVER';
    state.winnerId = null;
    return true;
  }
  return false;
}

export function findAdjacentEvictionCoord(
  state: GameState,
  side: Side,
  coord: Coord,
): Coord {
  const row = coord[0] as Row;
  const col = parseInt(coord[1], 10);
  const rIdx = ROWS.indexOf(row);
  const candidates: Coord[] = [];
  if (rIdx > 0) candidates.push(`${ROWS[rIdx - 1]}${col}` as Coord);
  if (rIdx < ROWS.length - 1) candidates.push(`${ROWS[rIdx + 1]}${col}` as Coord);
  if (col > 1) candidates.push(`${row}${col - 1}` as Coord);
  if (col < 4) candidates.push(`${row}${col + 1}` as Coord);

  for (const c of candidates) {
    if (piecesAt(state, side, c).length < 2) {
      return c;
    }
  }
  return candidates[0] ?? coord;
}

export function getLegalDestinations(state: GameState, piece: Piece | undefined | null): MoveDest[] {
  if (!state.drawnCard || !piece) return [];
  const card = state.drawnCard;
  const owner = state.players[piece.ownerId];
  if (!owner || owner.eliminated) return [];

  // Pieces must stay on their current side unless they land on a Cab space (or Position Bodyguard).
  if (card === piece.coord) return [];

  const occ = piecesAt(state, piece.side, card);
  if (occ.length >= 2) return [];

  return [{ side: piece.side, coord: card, moveType: 'same_quad' }];
}

export function hasAnyLegalMoveForPlayer(state: GameState, playerId: number): boolean {
  return playerPieces(state, playerId).some((pc) => getLegalDestinations(state, pc).length > 0);
}

/**
 * When a player owns a car, after drawing a coordinate card they may choose "Use Car"
 * to drive ANY of their pieces directly to that drawn coordinate on ANY side of the board
 * (max 2/2 occupancy). Driving ends the turn immediately without triggering the landing square.
 */
export function getCarDestinations(state: GameState, piece: Piece | undefined | null): MoveDest[] {
  if (!state.drawnCard || !piece) return [];
  const card = state.drawnCard;
  const owner = state.players[piece.ownerId];
  if (!owner || owner.eliminated || !owner.hasCar) return [];

  const dests: MoveDest[] = [];
  for (const side of SIDES) {
    if (side === piece.side && card === piece.coord) continue;
    if (piecesAt(state, side, card).length >= 2) continue;
    dests.push({ side, coord: card, moveType: 'car_ride' });
  }
  return dests;
}

export function hasAnyCarMoveForPlayer(state: GameState, playerId: number): boolean {
  const player = state.players[playerId];
  if (!player || player.eliminated || !player.hasCar) return false;
  return playerPieces(state, playerId).some((pc) => getCarDestinations(state, pc).length > 0);
}

export function createInitialGameFromDraft(
  slots: DraftSlot[],
  options?: { avoidMysteryDeckId?: number },
): GameState {
  const players: Player[] = [];
  const pieces: Piece[] = [];
  let nextPieceId = 1;
  const mysteryDeckId = pickRandomMysteryDeckId(options?.avoidMysteryDeckId);
  const deckEdition = getMysteryDeckEdition(mysteryDeckId);

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const themeMeta = CREW_THEME_META[slot.crewTheme];
    const cleanDisplay = slot.displayName.trim() || 'You';
    const pieceCustomName =
      !slot.isCpu && cleanDisplay.toLowerCase() !== 'you' ? cleanDisplay : undefined;
    players.push({
      id: i,
      name: `${cleanDisplay} (${slot.side})`,
      isCpu: slot.isCpu,
      homeSide: slot.side,
      crewTheme: slot.crewTheme,
      cash: GAME_CONFIG.STARTING_CASH,
      turnsTaken: 0,
      eliminated: false,
      skipNextTurn: false,
      hasCar: false,
      color: themeMeta?.color ?? PLAYER_COLORS[i % PLAYER_COLORS.length],
      sideJobs: { North: [], East: [], South: [], West: [] },
    });
    pieces.push({
      id: nextPieceId++,
      ownerId: i,
      role: 'Pimp',
      side: slot.side,
      coord: slot.startCoord,
      shots: 0,
      ...(pieceCustomName ? { customName: pieceCustomName } : {}),
      customization: createDefaultPieceCustomization(slot.crewTheme, 'Pimp'),
    });
  }

  const firstPlayerPiece = pieces[0];
  const humanIdx = Math.max(0, players.findIndex((p) => !p.isCpu));
  const humanSlot = slots[humanIdx] ?? slots[0];
  const humanPiece = pieces[humanIdx] ?? pieces[0];

  const revealed: Record<string, boolean> = {};
  if (humanSlot) {
    revealed[revealKey(humanSlot.side, 'Pimp', humanSlot.startCoord)] = true;
  }

  const state: GameState = {
    round: 1,
    turn: 1,
    deck: buildDeck(),
    discardPile: [],
    turnIndex: 0,
    phase: 'NEED_DRAW',
    drawnCard: null,
    selectedPieceId: humanPiece?.id ?? firstPlayerPiece?.id ?? null,
    lastTrail: null,
    players,
    pieces,
    nextPieceId,
    nextJobId: 1,
    nextLogId: 1,
    logs: [],
    revealed,
    modal: null,
    positioningBg: null,
    pendingMystery: null,
    pendingJobPayouts: null,
    mysteryDeckId,
    winnerId: null,
    lastOutcomeBanner: null,
  };

  const orderSummary = slots
    .map((s, idx) => `${idx + 1}. ${s.displayName} (🎲${s.roll}, ${CREW_THEME_META[s.crewTheme].shortLabel} → ${s.side} ${s.startCoord})`)
    .join(' · ');

  addLog(state, `Turn order set by dice roll: ${orderSummary}`, 'neutral');
  if (humanSlot) {
    addLog(
      state,
      `You picked the ${CREW_THEME_META[humanSlot.crewTheme].label} on ${humanSlot.side} ${humanSlot.startCoord}. First turn: ${players[0]?.name}.`,
      'neutral',
    );
  }
  addLog(
    state,
    `Mystery Deck #${deckEdition.id}: ${deckEdition.name} — ${deckEdition.tagline}`,
    'neutral',
  );
  return state;
}

export function createInitialGame(chosenSide: Side, aiCount: number): GameState {
  const clampedAi = Math.max(1, Math.min(3, aiCount));
  const remainingSides = SIDES.filter((s) => s !== chosenSide);
  for (let i = remainingSides.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [remainingSides[i], remainingSides[j]] = [remainingSides[j], remainingSides[i]];
  }
  const usedNames = new Set<string>();
  const slots: DraftSlot[] = [
    {
      isCpu: false,
      displayName: 'You',
      roll: 6,
      crewTheme: chosenSide,
      side: chosenSide,
      startCoord: START_SQUARE[chosenSide].Pimp,
    },
    ...remainingSides.slice(0, clampedAi).map((s, idx) => {
      const displayName = pickAiNameForCrew(s, undefined, usedNames);
      usedNames.add(displayName);
      return {
        isCpu: true,
        displayName,
        roll: Math.max(1, 5 - idx),
        crewTheme: s,
        side: s,
        startCoord: START_SQUARE[s].Pimp,
      };
    }),
  ];
  return createInitialGameFromDraft(slots);
}

export function drawCardIntoState(state: GameState): GameState {
  const next = cloneState(state);
  if (next.phase !== 'NEED_DRAW') return state;
  if (next.deck.length === 0) {
    next.round++;
    next.deck = buildDeck();
    next.discardPile = [];
    addLog(next, `Round ${next.round} begins — reshuffled 64-card coordinate deck.`, 'neutral');
  }
  const card = next.deck.pop()!;
  next.drawnCard = card;
  next.discardPile = [...(next.discardPile ?? []), card];
  next.phase = 'NEED_MOVE';
  const p = currentPlayer(next);
  const mine = playerPieces(next, p.id);
  const currentSel = mine.find((pc) => pc.id === next.selectedPieceId);
  if (!currentSel || getLegalDestinations(next, currentSel).length === 0) {
    const firstValid = mine.find((pc) => getLegalDestinations(next, pc).length > 0);
    if (firstValid) next.selectedPieceId = firstValid.id;
  }
  sfx.draw();
  addLog(next, `Drew coordinate [${card}]. Pick a piece and click a highlighted square.`, 'move');
  return next;
}

export function ensureValidSelection(state: GameState) {
  const p = currentPlayer(state);
  const mine = playerPieces(state, p.id);
  if (!mine.some((pc) => pc.id === state.selectedPieceId)) {
    state.selectedPieceId = mine.length > 0 ? mine[0].id : null;
  }
}

export function advanceToNextTurn(state: GameState) {
  if (checkWinner(state)) return;

  const payoutEvents: PeriodicPayoutEvent[] = [];
  const p = currentPlayer(state);
  if (!p.eliminated) {
    deduplicateJobsForPlayer(p);
    for (const side of SIDES) {
      const jobs = p.sideJobs[side];
      for (let i = jobs.length - 1; i >= 0; i--) {
        const j = jobs[i];
        j.counter--;
        if (j.counter <= 0) {
          const jobPiece = state.pieces.find((pc) => pc.id === j.pieceId);
          const role = jobPiece?.role ?? 'Pimp';
          const pieceName = jobPiece
            ? getPieceDisplayName(jobPiece, ROLE_META[jobPiece.role].label)
            : 'Crew Member';
          applyCashDelta(state, p, j.val, `Periodic job (${side}): ${j.label}`);
          if (j.val > 0) {
            payoutEvents.push({
              playerId: p.id,
              playerName: shortPlayerName(p),
              playerColor: p.color,
              isCpu: p.isCpu,
              pieceId: j.pieceId,
              pieceName,
              role,
              side,
              jobLabel: j.label,
              amount: j.val,
              newCash: p.cash,
            });
          }
          j.counter = j.interval || GAME_CONFIG.DEFAULT_JOB_INTERVAL;
        }
      }
    }
  }

  if (checkWinner(state)) return;
  state.pendingJobPayouts = payoutEvents.length > 0 ? payoutEvents : null;

  let guard = 0;
  do {
    state.turnIndex = (state.turnIndex + 1) % state.players.length;
    if (state.turnIndex === 0) state.turn++;
    guard++;
  } while (currentPlayer(state).eliminated && guard <= state.players.length + 2);

  if (checkWinner(state)) return;

  // Handle skip-turn players
  let skipGuard = 0;
  while (currentPlayer(state).skipNextTurn && skipGuard < state.players.length) {
    const sp = currentPlayer(state);
    sp.skipNextTurn = false;
    sp.turnsTaken++;
    addLog(state, `${sp.name} skips this turn (hospital / meeting / kidnap).`, 'alert');
    do {
      state.turnIndex = (state.turnIndex + 1) % state.players.length;
      if (state.turnIndex === 0) state.turn++;
    } while (currentPlayer(state).eliminated);
    skipGuard++;
  }

  // Round is only over after all 64 cards in the deck are gone
  if (state.deck.length === 0) {
    state.round++;
    state.deck = buildDeck();
    state.discardPile = [];
    addLog(state, `Round ${state.round} begins — all 64 cards drawn, deck reshuffled.`, 'neutral');
  }

  state.phase = 'NEED_DRAW';
  state.drawnCard = null;
  state.pendingMystery = null;
  ensureValidSelection(state);
}

export type OutcomeFollowup =
  | { kind: 'DONE' }
  | {
      kind: 'POSITION_BG';
      playerId: number;
      side: Side;
      bgIds: number[];
    }
  | {
      kind: 'MODAL';
      title: string;
      description: string;
      actions: Array<{
        label: string;
        variant?: ModalAction['variant'];
        apply: (draft: GameState) => void;
      }>;
    };

export function enterPostMoveOrAdvance(state: GameState, _player: Player) {
  if (checkWinner(state)) return;
  advanceToNextTurn(state);
}

export function buyPieceForPlayer(
  state: GameState,
  playerId: number,
  side: Side,
  role: 'HIT' | 'BG' | 'Pimp',
  bgCoord?: Coord,
  options?: { customName?: string; customization?: PieceCustomization },
): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  if (!player || player.eliminated) return false;
  const cost = getBuyCost(side, role);
  if (player.cash < cost) return false;
  const spawnCoord: Coord =
    role === 'HIT'
      ? START_SQUARE[side].HIT
      : role === 'Pimp'
        ? START_SQUARE[side].Pimp
        : bgCoord ?? START_SQUARE[side].Pimp;
  const existingCrewNames = playerPieces(state, playerId)
    .map((pc) => pc.customName)
    .filter((n): n is string => Boolean(n?.trim()));
  const cleanName =
    options?.customName?.trim() ||
    pickUniqueRandomCharacterName(role, player.crewTheme, existingCrewNames);
  const pieceLabel = `${cleanName} (${ROLE_META[role].label})`;
  applyCashDelta(state, player, -cost, `Bought ${pieceLabel} on ${side}`);
  const piece: Piece = {
    id: state.nextPieceId++,
    ownerId: player.id,
    role,
    side,
    coord: spawnCoord,
    shots: 0,
    customName: cleanName,
    customization: options?.customization
      ? { ...options.customization }
      : createDefaultPieceCustomization(player.crewTheme, role),
  };
  state.pieces.push(piece);
  state.selectedPieceId = piece.id;
  sfx.upgrade();
  addLog(state, `${player.name} hired ${pieceLabel} at ${side} ${spawnCoord}.`, 'gain');
  return true;
}

export function updatePieceLookForPlayer(
  state: GameState,
  playerId: number,
  pieceId: number,
  options: { customName?: string; customization?: PieceCustomization },
): boolean {
  const player = state.players[playerId];
  const piece = state.pieces.find((pc) => pc.id === pieceId && pc.ownerId === playerId);
  if (!player || player.eliminated || !piece) return false;
  const prevCustomName = piece.customName?.trim();
  const cleanName = options.customName?.trim() || undefined;
  piece.customName = cleanName;
  if (options.customization) {
    piece.customization = { ...options.customization };
  }
  const primaryBoss = state.pieces.find(
    (pc) => pc.ownerId === playerId && (pc.role === 'Pimp' || pc.role === 'Kingpin'),
  );
  const isPrimaryBoss = primaryBoss?.id === piece.id;
  if (
    !player.isCpu &&
    cleanName &&
    (/^you\b/i.test(player.name) ||
      (isPrimaryBoss && (!prevCustomName || player.name.startsWith(`${prevCustomName} (`))))
  ) {
    player.name = `${cleanName} (${player.homeSide})`;
  }
  sfx.upgrade();
  addLog(
    state,
    `${player.name} named ${getPieceDisplayName(piece, ROLE_META[piece.role].label)} (${ROLE_META[piece.role].label}).`,
    'neutral',
  );
  return true;
}

export function upgradePieceForPlayer(state: GameState, playerId: number, pieceId: number): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  const target = state.pieces.find((pc) => pc.id === pieceId && pc.ownerId === playerId);
  if (!player || player.eliminated || !target) return false;
  const upg = getUpgradeCost(target.side, target.role);
  if (!upg || player.cash < upg.cost) return false;
  const oldRole = target.role;
  const oldLabel = getPieceDisplayName(target, ROLE_META[oldRole].label);
  applyCashDelta(
    state,
    player,
    -upg.cost,
    `Upgraded ${oldLabel} → ${ROLE_META[upg.nextRole].label} (${target.side})`,
  );
  const existingJobs = SIDES.flatMap((s) =>
    (player.sideJobs[s] ?? []).filter((j) => j.pieceId === target.id).map((j) => `${s}: ${j.label}`),
  );
  target.role = upg.nextRole;
  if (existingJobs.length > 0) {
    clearAllJobsForPiece(state, target.id);
    addLog(
      state,
      `${oldLabel} lost ${existingJobs.length} job${existingJobs.length > 1 ? 's' : ''} upon upgrading (${existingJobs.join(', ')})!`,
      'neutral',
    );
  }
  sfx.upgrade();
  addLog(state, `${player.name} upgraded ${oldLabel} to ${ROLE_META[upg.nextRole].label}!`, 'gain');
  return true;
}

export function buyGunForPiece(state: GameState, playerId: number, pieceId: number): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  const piece = state.pieces.find((pc) => pc.id === pieceId && pc.ownerId === playerId);
  if (!player || player.eliminated || !piece) return false;
  if (piece.role !== 'Pimp' && piece.role !== 'Kingpin') return false;
  if (piece.hasGun) return false;
  const cost = getGunCost(piece.side);
  if (player.cash < cost) return false;

  applyCashDelta(
    state,
    player,
    -cost,
    `Bought Gun for ${ROLE_META[piece.role].label} on ${piece.side} Side`,
  );
  piece.hasGun = true;
  piece.bullets = piece.bullets ?? 0;
  sfx.upgrade();
  addLog(
    state,
    `${player.name} armed their ${ROLE_META[piece.role].label} on ${piece.side} Side with a gun ($${cost.toLocaleString()})!`,
    'gain',
  );
  return true;
}

export function buyBulletForPiece(state: GameState, playerId: number, pieceId: number): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  const piece = state.pieces.find((pc) => pc.id === pieceId && pc.ownerId === playerId);
  if (!player || player.eliminated || !piece) return false;
  if (piece.role !== 'Pimp' && piece.role !== 'Kingpin') return false;
  if (!piece.hasGun) return false;
  if (player.cash < GAME_CONFIG.BULLET_COST) return false;

  applyCashDelta(
    state,
    player,
    -GAME_CONFIG.BULLET_COST,
    `Bought Bullet for ${ROLE_META[piece.role].label} on ${piece.side} Side`,
  );
  piece.bullets = (piece.bullets ?? 0) + 1;
  sfx.upgrade();
  addLog(
    state,
    `${player.name} loaded a $${GAME_CONFIG.BULLET_COST.toLocaleString()} bullet into their ${ROLE_META[piece.role].label} on ${piece.side} Side (${piece.bullets} loaded).`,
    'gain',
  );
  return true;
}

export function getShootableTargetsForPiece(
  state: GameState,
  playerId: number,
  shooterPieceId: number,
): Piece[] {
  const shooter = state.pieces.find((pc) => pc.id === shooterPieceId && pc.ownerId === playerId);
  if (!shooter || !shooter.hasGun) return [];
  if (shooter.role !== 'Pimp' && shooter.role !== 'Kingpin') return [];
  return state.pieces.filter(
    (pc) => pc.ownerId !== playerId && pc.side === shooter.side && SHOOTABLE.has(pc.role),
  );
}

/**
 * Shoot a rival piece strictly on the SAME side as the armed Pimp/Kingpin.
 * Uses 1 loaded bullet if available, otherwise buys a $700 bullet on the spot.
 * Strictly 1 shot per turn: immediately ends the shooter's turn with NO card draw.
 */
export function buyBulletAndShootTarget(
  state: GameState,
  playerId: number,
  shooterPieceId: number,
  targetPieceId: number,
  opts: { silentSfx?: boolean } = {},
): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  const shooter = state.pieces.find((pc) => pc.id === shooterPieceId && pc.ownerId === playerId);
  const target = state.pieces.find((pc) => pc.id === targetPieceId && pc.ownerId !== playerId);
  if (!player || player.eliminated || !shooter || !target) return false;
  if ((shooter.role !== 'Pimp' && shooter.role !== 'Kingpin') || !shooter.hasGun) return false;
  if (target.side !== shooter.side || !SHOOTABLE.has(target.role)) return false;

  const hasLoadedBullet = (shooter.bullets ?? 0) > 0;
  if (!hasLoadedBullet && player.cash < GAME_CONFIG.BULLET_COST) return false;

  const targetOwner = state.players[target.ownerId];
  if (!targetOwner || targetOwner.eliminated) return false;

  const targetRoleLabel = ROLE_META[target.role].label;
  const shooterRoleLabel = ROLE_META[shooter.role].label;
  const targetName = getPieceDisplayName(target, targetRoleLabel);

  if (hasLoadedBullet) {
    shooter.bullets = (shooter.bullets ?? 1) - 1;
  } else {
    applyCashDelta(
      state,
      player,
      -GAME_CONFIG.BULLET_COST,
      `Bought bullet & shot ${targetOwner.name}'s ${targetRoleLabel} on ${shooter.side} Side`,
    );
  }

  target.shots = (target.shots || 0) + 1;
  if (!opts.silentSfx) {
    sfx.shot();
  }
  const actionVerb = hasLoadedBullet ? 'fired a loaded bullet at' : `bought a $${GAME_CONFIG.BULLET_COST} bullet & shot`;
  addLog(
    state,
    `${player.name}'s ${shooterRoleLabel} ${actionVerb} ${targetOwner.name}'s ${targetName} on ${shooter.side} Side (${target.shots}/${GAME_CONFIG.MAX_SHOTS}) — turn ended (no card draw)!`,
    'alert',
  );

  const killed = target.shots >= GAME_CONFIG.MAX_SHOTS;
  if (killed) {
    clearNegativeTraitsForPiece(state, targetOwner, target, 'shot by rival gun');
    clearAllJobsForPiece(state, target.id);
    state.pieces = state.pieces.filter((x) => x.id !== target.id);
    addLog(
      state,
      `${targetOwner.name}'s ${targetName} (${targetRoleLabel}) was killed!`,
      'alert',
    );
    checkPlayerEliminationAfterPieceLoss(state, targetOwner, target.role, 'shot off the board');
  }

  player.turnsTaken++;
  state.lastOutcomeBanner = {
    side: target.side,
    coord: target.coord,
    role: target.role,
    label: killed
      ? `🔫 Killed ${shortPlayerName(targetOwner)}'s ${targetName} on ${shooter.side} Side — turn ended`
      : `🔫 Shot ${shortPlayerName(targetOwner)}'s ${targetName} (${target.shots}/${GAME_CONFIG.MAX_SHOTS}) on ${shooter.side} Side — turn ended`,
    playerName: player.name,
    tone: 'alert',
  };

  if (!checkWinner(state)) {
    advanceToNextTurn(state);
  }
  return true;
}

export function buyCarForPlayer(
  state: GameState,
  playerId: number,
  carCustom?: CarCustomization,
): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  if (!player || player.eliminated || player.hasCar) return false;
  if (player.cash < GAME_CONFIG.CAR_BUY_COST) return false;
  const carTitle = carCustom?.carName?.trim() || 'custom Pimp Mobile';
  applyCashDelta(
    state,
    player,
    -GAME_CONFIG.CAR_BUY_COST,
    `Bought ${carTitle} ($${GAME_CONFIG.CAR_BUY_COST.toLocaleString()})`,
  );
  player.hasCar = true;
  if (carCustom) {
    player.carCustom = { ...carCustom };
  }
  sfx.upgrade();
  addLog(state, `${player.name} bought a ${carTitle} for $10,000!`, 'gain');
  return true;
}

export function updateCarCustomForPlayer(
  state: GameState,
  playerId: number,
  carCustom: CarCustomization,
): boolean {
  const player = state.players[playerId];
  if (!player || player.eliminated || !player.hasCar) return false;
  player.carCustom = { ...carCustom };
  sfx.upgrade();
  addLog(
    state,
    `${player.name} customized their ${carCustom.carName?.trim() || 'Pimp Mobile'}.`,
    'neutral',
  );
  return true;
}

export function evaluateOfferCrewModal(
  _state: GameState,
  _player: Player,
  _activePiece: Piece | undefined,
): OutcomeFollowup {
  return { kind: 'DONE' };
}

function maybeUpgradeAnyCrewForCpu(
  state: GameState,
  player: Player,
  opts: { silentShotSfx?: boolean } = {},
): string[] {
  const events: string[] = [];
  const who = shortPlayerName(player);
  const mine = playerPieces(state, player.id);
  const anchor = mine.find((pc) => pc.role === 'Kingpin' || pc.role === 'Pimp');
  if (!anchor) return events;
  const side = anchor.side;

  // Buy custom Pimp Mobile outright if flush with cash
  if (!player.hasCar && player.cash >= GAME_CONFIG.CAR_BUY_COST + 1000) {
    if (buyCarForPlayer(state, player.id)) {
      events.push(`${who} bought their custom Pimp Mobile for $10,000!`);
      return events;
    }
  }

  // Armed Pimp/Kingpin uses a loaded bullet or buys a $700 bullet & shoots 1 outsider on their side (ends turn, no draw)
  const armedBoss = mine.find(
    (pc) => (pc.role === 'Kingpin' || pc.role === 'Pimp') && pc.hasGun,
  );
  if (
    armedBoss &&
    ((armedBoss.bullets ?? 0) > 0 || player.cash >= GAME_CONFIG.BULLET_COST + 300)
  ) {
    const targets = getShootableTargetsForPiece(state, player.id, armedBoss.id);
    if (targets.length > 0) {
      const priority: Record<string, number> = { Kingpin: 4, Pimp: 3, BB: 2, BG: 1 };
      const bestTarget = [...targets].sort(
        (a, b) => (priority[b.role] ?? 0) - (priority[a.role] ?? 0) || b.shots - a.shots,
      )[0];
      const victimName = shortPlayerName(state.players[bestTarget.ownerId]);
      const hadBullet = (armedBoss.bullets ?? 0) > 0;
      if (
        buyBulletAndShootTarget(state, player.id, armedBoss.id, bestTarget.id, {
          silentSfx: opts.silentShotSfx,
        })
      ) {
        events.push(
          hadBullet
            ? `${who} clicked Shoot Outsider and fired at ${victimName}'s ${ROLE_META[bestTarget.role].label} on ${armedBoss.side} Side (1 shot — turn ended, no card draw)!`
            : `${who} bought a $700 bullet & shot ${victimName}'s ${ROLE_META[bestTarget.role].label} on ${armedBoss.side} Side (1 shot — turn ended, no card draw)!`,
        );
        return events;
      }
    }
  }

  // Arm an unarmed Pimp/Kingpin if plenty of cash
  const gunCost = getGunCost(side);
  if (!anchor.hasGun && player.cash >= gunCost + 850) {
    if (buyGunForPiece(state, player.id, anchor.id)) {
      events.push(
        `${who} bought a gun for their ${ROLE_META[anchor.role].label} on ${side} Side ($${gunCost.toLocaleString()})!`,
      );
      return events;
    }
  }

  const upg = getUpgradeCost(side, anchor.role);
  if (upg && player.cash >= upg.cost + 400) {
    const oldLabel = ROLE_META[anchor.role].label;
    applyCashDelta(state, player, -upg.cost, `Upgraded ${oldLabel} → ${ROLE_META[upg.nextRole].label}`);
    anchor.role = upg.nextRole;
    clearAllJobsForPiece(state, anchor.id);
    sfx.upgrade();
    events.push(`${who} upgraded ${oldLabel} to ${ROLE_META[upg.nextRole].label} (${side}) for $${upg.cost}!`);
    return events;
  }
  const hitCost = getBuyCost(side, 'HIT');
  const crewCount = mine.length;
  if (crewCount < 4 && player.cash >= hitCost + 250) {
    const existingNames = mine.map((pc) => pc.customName).filter((n): n is string => Boolean(n));
    const hitName = pickUniqueRandomCharacterName('HIT', player.crewTheme, existingNames);
    applyCashDelta(state, player, -hitCost, `Hired ${hitName} (H.I.T.) on ${side}`);
    state.pieces.push({
      id: state.nextPieceId++,
      ownerId: player.id,
      role: 'HIT',
      side,
      coord: START_SQUARE[side].HIT,
      shots: 0,
      customName: hitName,
      customization: createDefaultPieceCustomization(player.crewTheme, 'HIT'),
    });
    sfx.upgrade();
    events.push(`${who} bought ${hitName} (H.I.T.) on ${side} (${START_SQUARE[side].HIT}) for $${hitCost}!`);
    return events;
  }
  const hitPiece = mine.find((pc) => pc.role === 'HIT' || pc.role === 'Hoe');
  if (hitPiece) {
    const hUpg = getUpgradeCost(hitPiece.side, hitPiece.role);
    if (hUpg && player.cash >= hUpg.cost + 350) {
      const oldRole = hitPiece.role;
      const oldLabel = ROLE_META[oldRole].label;
      applyCashDelta(state, player, -hUpg.cost, `Upgraded ${oldLabel} → ${ROLE_META[hUpg.nextRole].label}`);
      hitPiece.role = hUpg.nextRole;
      clearAllJobsForPiece(state, hitPiece.id);
      sfx.upgrade();
      events.push(`${who} upgraded ${oldLabel} to ${ROLE_META[hUpg.nextRole].label} (${hitPiece.side}) for $${hUpg.cost}!`);
    }
  }
  return events;
}

export function resolveOutcomeOnSquare(
  state: GameState,
  playerId: number,
  pieceId: number,
  side: Side,
  coord: Coord,
  outcome: Outcome,
  opts: { silentSfx?: boolean } = {},
): OutcomeFollowup {
  const player = state.players[playerId];
  const piece = state.pieces.find((pc) => pc.id === pieceId);
  if (!player || !piece) return { kind: 'DONE' };

  const play = (fn: () => void) => {
    if (!opts.silentSfx) fn();
  };

  let bannerTone: 'gain' | 'loss' | 'neutral' | 'alert' = 'neutral';
  if (outcome.type === 'cash') bannerTone = outcome.val >= 0 ? 'gain' : 'loss';
  else if (outcome.type === 'job') bannerTone = outcome.val >= 0 && !/fall in love|drug habit/i.test(outcome.label) ? 'gain' : 'loss';
  else if (outcome.type === 'payday' || outcome.type === 'free_hit' || outcome.type === 'persuade_hoe' || outcome.type === 'rob_outsider_half') bannerTone = 'gain';
  else if (outcome.type === 'rob_all' || outcome.type === 'rob_half' || outcome.type === 'tax' || outcome.type === 'get_shot' || outcome.type === 'lose_turn') bannerTone = 'alert';

  state.lastOutcomeBanner = {
    side,
    coord,
    role: piece.role,
    label: outcome.label,
    playerName: player.name,
    tone: bannerTone,
  };

  addLog(state, `${player.name} (${ROLE_META[piece.role].label}) landed on ${side} ${coord}: ${outcome.label}`, bannerTone);

  if (outcome.type === 'start' || outcome.type === 'nothing') {
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'cash') {
    applyCashDelta(state, player, outcome.val, outcome.label);
    if (outcome.val > 0) play(() => sfx.gain());
    else if (outcome.val < 0) play(() => sfx.loss());
    if (checkWinner(state)) return { kind: 'DONE' };
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'rob_all') {
    if (player.cash > 0) {
      applyCashDelta(state, player, -player.cash, outcome.label, { allowDebt: false });
      play(() => sfx.loss());
    } else {
      addLog(state, `${player.name} had no cash to lose.`, 'neutral');
    }
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'rob_half') {
    if (player.cash > 0) {
      const loss = -Math.floor(player.cash / 2);
      applyCashDelta(state, player, loss, outcome.label, { allowDebt: false });
      play(() => sfx.loss());
    } else {
      addLog(state, `${player.name} had no cash to lose.`, 'neutral');
    }
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'tax') {
    if (player.cash > 0) {
      const taxAmt = -Math.round(player.cash * outcome.val);
      applyCashDelta(state, player, taxAmt, outcome.label, { allowDebt: false });
      play(() => sfx.loss());
    }
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'lose_turn') {
    player.skipNextTurn = true;
    play(() => sfx.loss());
    addLog(state, `${player.name} will lose their next turn.`, 'alert');
    return { kind: 'DONE' };
  }

  if (outcome.type === 'payday') {
    const pd = computeSameSidePayday(state, player, piece);
    if (pd.total > 0) {
      applyCashDelta(state, player, pd.total, `PAYDAY (${pd.crewCount} crew on ${pd.targetSide})`);
      play(() => sfx.gain());
    } else {
      addLog(state, `PAYDAY on ${pd.targetSide}: $0 (need other crew on same quadrant).`, 'neutral');
    }
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'job') {
    // A single piece can only hold the exact same job once (distinct mystery jobs on the same square DO stack and pay upfront!).
    const normalizedLabel = outcome.label.trim().toLowerCase();
    const existingJob = (player.sideJobs[side] ?? []).find(
      (j) => j.pieceId === piece.id && j.label.trim().toLowerCase() === normalizedLabel,
    );

    if (existingJob) {
      addLog(
        state,
        `${player.name}'s ${ROLE_META[piece.role].label} already holds ${outcome.label} on ${side} (limit 1 per piece) — already employed.`,
        'neutral',
      );
      state.lastOutcomeBanner = {
        side,
        coord,
        role: piece.role,
        label: `${outcome.label} (Already Held)`,
        playerName: player.name,
        tone: 'neutral',
      };
      return evaluateOfferCrewModal(state, player, piece);
    }

    const upfront = getSpecificJobUpfrontCash(outcome);
    if (upfront !== 0) {
      applyCashDelta(state, player, upfront, `${outcome.label} (paid upfront)`);
      if (upfront > 0) play(() => sfx.gain());
      else play(() => sfx.loss());
    }
    player.sideJobs[side].push({
      id: state.nextJobId++,
      pieceId: piece.id,
      coord,
      label: outcome.label,
      val: outcome.val,
      interval: outcome.interval || GAME_CONFIG.DEFAULT_JOB_INTERVAL,
      counter: outcome.interval || GAME_CONFIG.DEFAULT_JOB_INTERVAL,
    });
    addLog(state, `Active periodic job added on ${side}: ${outcome.label}.`, outcome.val >= 0 ? 'gain' : 'loss');
    if (checkWinner(state)) return { kind: 'DONE' };
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'cab') {
    if (player.isCpu) {
      // CPU stays on its own side for free (no taxi fare, keeps its jobs)
      addLog(state, `${shortPlayerName(player)} stayed on ${side} (no cab fare).`, 'neutral');
      return { kind: 'DONE' };
    }

    const opp = OPPOSITE_SIDE[side];
    const neighbors = NEIGHBOR_SIDES[side] ?? [];
    const jobsToLose = (player.sideJobs[side] ?? []).filter((j) => j.pieceId === piece.id);
    const jobWarning =
      jobsToLose.length > 0
        ? ` Taking a taxi will forfeit your ${side} job(s): ${jobsToLose.map((j) => j.label).join(', ')}.`
        : '';

    const takeTaxi = (d: GameState, destSide: Side, fare: number, kindLabel: string) => {
      const pc = d.pieces.find((x) => x.id === piece.id);
      const dp = d.players[player.id];
      if (!pc || !dp) return;
      forfeitJobsForPieceOnSide(d, dp, pc, side);
      pc.side = destSide;
      pc.coord = coord;
      d.lastTrail = {
        fromSide: side,
        fromCoord: coord,
        toSide: destSide,
        toCoord: coord,
        pieceId: pc.id,
      };
      applyCashDelta(d, dp, -fare, `Cab (${kindLabel}: ${side} → ${destSide} ${coord})`);
      sfx.move();
      // Taking a taxi ends your turn immediately.
      if (!checkWinner(d)) advanceToNextTurn(d);
    };

    const actions: Array<{
      label: string;
      variant?: ModalAction['variant'];
      apply: (d: GameState) => void;
    }> = [
      {
        label: `Stay on ${side} ($0 — Free)`,
        variant: 'secondary',
        apply: (d) => {
          addLog(d, `${shortPlayerName(d.players[player.id])} declined the cab and stayed on ${side} ($0).`, 'neutral');
          enterPostMoveOrAdvance(d, d.players[player.id]);
        },
      },
    ];

    for (const nSide of neighbors) {
      const occCount = piecesAt(state, nSide, coord).length;
      if (occCount < 2) {
        actions.push({
          label: `Taxi to ${nSide} ${coord} — Neighbor ($${GAME_CONFIG.CAB_SAME_COST})`,
          variant: 'primary',
          apply: (d) => takeTaxi(d, nSide, GAME_CONFIG.CAB_SAME_COST, 'neighbor'),
        });
      }
    }

    if (piecesAt(state, opp, coord).length < 2) {
      actions.push({
        label: `Taxi to ${opp} ${coord} — Opposite ($${GAME_CONFIG.CAB_OPPOSITE_COST})`,
        variant: 'primary',
        apply: (d) => takeTaxi(d, opp, GAME_CONFIG.CAB_OPPOSITE_COST, 'opposite'),
      });
    }

    return {
      kind: 'MODAL',
      title: `Cab Spot — ${side} ${coord}`,
      description: `Stay on ${side} for free ($0), or take a taxi to the same coordinate (${coord}) on another side and end your turn.${jobWarning}`,
      actions,
    };
  }

  if (outcome.type === 'get_shot') {
    piece.shots = (piece.shots || 0) + 1;
    play(() => sfx.shot());
    addLog(state, `${ROLE_META[piece.role].label} got shot! (${piece.shots}/${GAME_CONFIG.MAX_SHOTS})`, 'alert');
    if (piece.shots >= GAME_CONFIG.MAX_SHOTS) {
      clearNegativeTraitsForPiece(state, player, piece, 'piece killed');
      clearAllJobsForPiece(state, piece.id);
      state.pieces = state.pieces.filter((x) => x.id !== piece.id);
      addLog(state, `${ROLE_META[piece.role].label} was killed after ${GAME_CONFIG.MAX_SHOTS} shots!`, 'alert');
      checkPlayerEliminationAfterPieceLoss(state, player, piece.role, 'killed after 5 shots');
      if (checkWinner(state)) return { kind: 'DONE' };
      return { kind: 'DONE' };
    }
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'buy_car') {
    if (player.hasCar) {
      addLog(state, `${player.name} already owns their 1 faction vehicle — no cash charged.`, 'neutral');
      return evaluateOfferCrewModal(state, player, piece);
    }
    addLog(
      state,
      `Vehicles are strictly $${GAME_CONFIG.CAR_BUY_COST.toLocaleString()} (max 1 per faction) in the Buy Shop — no cash charged.`,
      'neutral',
    );
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'free_hit') {
    const startSq = START_SQUARE[side].HIT;
    const existingNames = playerPieces(state, player.id)
      .map((pc) => pc.customName)
      .filter((n): n is string => Boolean(n));
    const hitName = pickUniqueRandomCharacterName('HIT', player.crewTheme, existingNames);
    state.pieces.push({
      id: state.nextPieceId++,
      ownerId: player.id,
      role: 'HIT',
      side,
      coord: startSq,
      shots: 0,
      customName: hitName,
      customization: createDefaultPieceCustomization(player.crewTheme, 'HIT'),
    });
    play(() => sfx.upgrade());
    addLog(state, `${player.name} received a FREE H.I.T. (${hitName}) on ${side} ${startSq}!`, 'gain');
    return evaluateOfferCrewModal(state, player, piece);
  }

  if (outcome.type === 'shoot_outsider') {
    const hasBgOnSide = state.pieces.some(
      (x) => x.ownerId === player.id && x.role === 'BG' && x.side === side,
    );
    if (!hasBgOnSide) {
      addLog(state, `No Bodyguard on ${side} to shoot an outsider.`, 'neutral');
      return evaluateOfferCrewModal(state, player, piece);
    }

    const targets = state.pieces.filter(
      (x) => x.ownerId !== player.id && SHOOTABLE.has(x.role) && x.side === side,
    );

    if (targets.length === 0) {
      addLog(state, `No shootable outsider (BG, Kingpin, Pimp, or BB) on ${side}.`, 'neutral');
      return evaluateOfferCrewModal(state, player, piece);
    }

    const shootTarget = (d: GameState, targetId: number) => {
      const target = d.pieces.find((x) => x.id === targetId);
      if (!target) return;
      const own = d.players[target.ownerId];
      target.shots++;
      sfx.shot();
      addLog(d, `${player.name}'s Bodyguard shot ${own.name}'s ${ROLE_META[target.role].label} on ${side} (${target.shots}/${GAME_CONFIG.MAX_SHOTS})!`, 'alert');
      if (target.shots >= GAME_CONFIG.MAX_SHOTS) {
        clearNegativeTraitsForPiece(d, own, target, 'shot by Bodyguard');
        clearAllJobsForPiece(d, target.id);
        d.pieces = d.pieces.filter((x) => x.id !== target.id);
        addLog(d, `${own.name}'s ${ROLE_META[target.role].label} was killed!`, 'alert');
        checkPlayerEliminationAfterPieceLoss(d, own, target.role, 'shot off the board');
      }
      checkWinner(d);
    };

    if (player.isCpu) {
      shootTarget(state, targets[0].id);
      return { kind: 'DONE' };
    }

    return {
      kind: 'MODAL',
      title: 'Shoot Outsider',
      description: `Pick a rival Bodyguard, Kingpin, Pimp, or Bottom Bitch on ${side} to shoot (+1 shot).`,
      actions: [
        ...targets.map((t) => ({
          label: `${state.players[t.ownerId].name} · ${ROLE_META[t.role].label} (${t.coord}) · ${t.shots}/${GAME_CONFIG.MAX_SHOTS}`,
          variant: 'danger' as const,
          apply: (d: GameState) => {
            shootTarget(d, t.id);
            if (!checkWinner(d)) enterPostMoveOrAdvance(d, d.players[player.id]);
          },
        })),
        {
          label: 'Hold Fire',
          variant: 'secondary' as const,
          apply: (d: GameState) => enterPostMoveOrAdvance(d, d.players[player.id]),
        },
      ],
    };
  }

  if (outcome.type === 'rob_outsider_half') {
    const ROB_AMOUNT = 500;
    const rivalsOnSide = state.players.filter(
      (rp) =>
        rp.id !== player.id &&
        !rp.eliminated &&
        state.pieces.some((pc) => pc.ownerId === rp.id && pc.side === side),
    );
    if (rivalsOnSide.length === 0) {
      addLog(state, `No rival player on ${side} to rob $500 from.`, 'neutral');
      return evaluateOfferCrewModal(state, player, piece);
    }
    const doRob = (d: GameState, targetPlayerId: number) => {
      const rp = d.players[targetPlayerId];
      const self = d.players[player.id];
      applyCashDelta(d, rp, -ROB_AMOUNT, `Robbed by ${self.name} on ${side}`);
      applyCashDelta(d, self, ROB_AMOUNT, `Robbed $${ROB_AMOUNT} from ${rp.name} on ${side}`);
      sfx.gain();
    };
    if (player.isCpu) {
      const richest = [...rivalsOnSide].sort((a, b) => b.cash - a.cash)[0];
      doRob(state, richest.id);
      return { kind: 'DONE' };
    }
    return {
      kind: 'MODAL',
      title: 'Rob Outsider ($500)',
      description: `Take $${ROB_AMOUNT} from a rival who currently has a piece on ${side}.`,
      actions: rivalsOnSide.map((rp) => ({
        label: `${rp.name} (Cash: $${rp.cash} → take $${ROB_AMOUNT})`,
        variant: 'primary' as const,
        apply: (d: GameState) => {
          doRob(d, rp.id);
          if (!checkWinner(d)) enterPostMoveOrAdvance(d, d.players[player.id]);
        },
      })),
    };
  }

  if (outcome.type === 'kidnap_outsider') {
    const targets = state.pieces.filter((pc) => pc.ownerId !== player.id && pc.side === side);
    if (targets.length === 0) {
      addLog(state, `No outsider piece on ${side} to kidnap.`, 'neutral');
      return evaluateOfferCrewModal(state, player, piece);
    }

    const doKidnap = (d: GameState, targetPieceId: number) => {
      const target = d.pieces.find((pc) => pc.id === targetPieceId);
      if (!target) return;
      const own = d.players[target.ownerId];
      clearNegativeTraitsForPiece(d, own, target, 'kidnapped off the board');
      clearAllJobsForPiece(d, target.id);
      d.pieces = d.pieces.filter((pc) => pc.id !== target.id);
      sfx.shot();
      addLog(
        d,
        `${player.name} kidnapped ${own.name}'s ${ROLE_META[target.role].label} from ${side} ${target.coord} off the board!`,
        'alert',
      );
      checkPlayerEliminationAfterPieceLoss(d, own, target.role, 'kidnapped off the board');
      checkWinner(d);
    };

    if (player.isCpu) {
      // Prioritize highest-value enemy piece on the same side
      const rank: Record<string, number> = { Kingpin: 6, Pimp: 5, BB: 4, BG: 3, Hoe: 2, HIT: 1 };
      const bestTarget = [...targets].sort((a, b) => (rank[b.role] ?? 0) - (rank[a.role] ?? 0))[0];
      doKidnap(state, bestTarget.id);
      return { kind: 'DONE' };
    }

    return {
      kind: 'MODAL',
      title: 'Kidnap Outsider',
      description: `Choose an outsider's piece on ${side} to remove from the board.`,
      actions: targets.map((t) => ({
        label: `Remove ${state.players[t.ownerId].name}'s ${ROLE_META[t.role].label} (${t.coord})`,
        variant: 'danger' as const,
        apply: (d: GameState) => {
          doKidnap(d, t.id);
          if (!checkWinner(d)) enterPostMoveOrAdvance(d, d.players[player.id]);
        },
      })),
    };
  }

  if (outcome.type === 'pos_bg') {
    const myBgsOnSide = state.pieces.filter(
      (x) => x.ownerId === player.id && x.role === 'BG' && x.side === side,
    );
    if (myBgsOnSide.length === 0) {
      addLog(state, `No Bodyguard on ${side} to reposition.`, 'neutral');
      return evaluateOfferCrewModal(state, player, piece);
    }

    if (player.isCpu) {
      const bg = myBgsOnSide[0];
      const enemySides = SIDES.filter((s) =>
        state.pieces.some((pc) => pc.ownerId !== player.id && pc.side === s),
      );
      const targetSide = enemySides[0] ?? side;
      const targetCoord = COORDS[Math.floor(Math.random() * COORDS.length)];
      const oldSide = bg.side;
      const oldCoord = bg.coord;
      bg.side = targetSide;
      bg.coord = targetCoord;
      addLog(
        state,
        `${player.name} repositioned Bodyguard from ${oldSide} ${oldCoord} to ${targetSide} ${targetCoord}.`,
        'move',
      );
      return { kind: 'DONE' };
    }

    return {
      kind: 'POSITION_BG',
      playerId: player.id,
      side,
      bgIds: myBgsOnSide.map((b) => b.id),
    };
  }

  if (outcome.type === 'persuade_hoe') {
    if (piece.role !== 'Kingpin') {
      addLog(state, `Only a Kingpin can persuade a rival crew member.`, 'neutral');
      return evaluateOfferCrewModal(state, player, piece);
    }

    const targets = state.pieces.filter(
      (x) => x.ownerId !== player.id && x.side === side && PERSUADABLE_ROLES.has(x.role),
    );

    if (targets.length === 0) {
      addLog(state, `No rival H.I.T., Hoe, or Bottom Bitch on ${side} to persuade.`, 'neutral');
      return evaluateOfferCrewModal(state, player, piece);
    }

    const doFlip = (d: GameState, targetId: number) => {
      const target = d.pieces.find((x) => x.id === targetId);
      if (!target) return;
      const oldOwner = d.players[target.ownerId];
      clearNegativeTraitsForPiece(d, oldOwner, target, 'persuaded away');
      clearAllJobsForPiece(d, target.id);
      target.ownerId = player.id;
      sfx.upgrade();
      addLog(
        d,
        `${player.name}'s Kingpin persuaded ${oldOwner.name}'s ${ROLE_META[target.role].label} on ${side} ${target.coord} to join their crew!`,
        'gain',
      );
    };

    if (player.isCpu) {
      const rank: Record<string, number> = { BB: 3, Hoe: 2, HIT: 1 };
      const best = [...targets].sort((a, b) => (rank[b.role] ?? 0) - (rank[a.role] ?? 0))[0];
      doFlip(state, best.id);
      return { kind: 'DONE' };
    }

    return {
      kind: 'MODAL',
      title: 'Persuade Hoe',
      description: `Turn a rival's H.I.T., Hoe, or Bottom Bitch on ${side} into your own piece.`,
      actions: targets.map((t) => ({
        label: `Convert ${state.players[t.ownerId].name}'s ${ROLE_META[t.role].label} (${t.coord})`,
        variant: 'success' as const,
        apply: (d: GameState) => {
          doFlip(d, t.id);
          enterPostMoveOrAdvance(d, d.players[player.id]);
        },
      })),
    };
  }

  return evaluateOfferCrewModal(state, player, piece);
}

export function resolveLandedSquare(
  state: GameState,
  playerId: number,
  pieceId: number,
  side: Side,
  coord: Coord,
): OutcomeFollowup {
  const piece = state.pieces.find((pc) => pc.id === pieceId);
  if (!piece) return { kind: 'DONE' };
  const mystery = shuffleMysteryCardsForVisit(
    side,
    piece.role,
    coord,
    state.mysteryDeckId ?? 1,
  );
  const picked = mystery[Math.floor(Math.random() * mystery.length)];
  return resolveOutcomeOnSquare(state, playerId, pieceId, side, coord, picked);
}

/**
 * Blind AI move selection:
 * The AI NEVER sees square outcomes or previously visited cards (each square holds 4 shuffled mystery cards).
 * It rotates across pieces fairly instead of camping on any single coordinate.
 */
export function chooseBestCpuMove(state: GameState, player: Player): { piece: Piece; dest: MoveDest } | null {
  const mine = playerPieces(state, player.id);
  const options: Array<{ piece: Piece; dest: MoveDest; weight: number }> = [];

  for (const piece of mine) {
    const dests = getLegalDestinations(state, piece);
    for (const dest of dests) {
      // Base random blind weight; lightly favor higher-tier earner roles & avoiding bouncing back onto the exact last tile
      let weight = Math.random() * 100;
      if (piece.role === 'BB') weight += 16;
      else if (piece.role === 'Kingpin') weight += 14;
      else if (piece.role === 'Pimp') weight += 10;
      else if (piece.role === 'Hoe') weight += 8;
      else if (piece.role === 'BG') weight += 6;
      if (
        state.lastTrail &&
        state.lastTrail.pieceId === piece.id &&
        state.lastTrail.fromSide === dest.side &&
        state.lastTrail.fromCoord === dest.coord
      ) {
        weight -= 18;
      }
      options.push({ piece, dest, weight });
    }
  }

  if (options.length === 0) return null;
  options.sort((a, b) => b.weight - a.weight);
  return { piece: options[0].piece, dest: options[0].dest };
}

export function runCpuPreDraw(
  state: GameState,
  playerId: number,
  opts: { silentShotSfx?: boolean } = {},
): string[] {
  if (state.phase !== 'NEED_DRAW') return [];
  const player = state.players[playerId];
  if (!player || player.eliminated) return [];
  return maybeUpgradeAnyCrewForCpu(state, player, opts);
}
