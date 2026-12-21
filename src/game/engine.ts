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
  canRoleUseGun,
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
import { CREW_THEMES, CREW_THEME_META } from './pieceArt';
import type {
  Coord,
  CrewTheme,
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
import { computeTurfEarningsCut, TURF_TOLL_RATES } from './turf';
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
    placingFreeHit: state.placingFreeHit ? { ...state.placingFreeHit } : null,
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

export interface TakeoverSummary {
  victimName: string;
  inheritedCash: number;
  inheritedPiecesCount: number;
}

export function eliminatePlayer(
  state: GameState,
  player: Player,
  reason: string,
  options?: { killerPlayerId?: number },
): TakeoverSummary | null {
  if (player.eliminated) return null;
  player.eliminated = true;
  if (!player.isCpu) {
    state.gameOverReason = reason;
  }

  for (const s of SIDES) {
    player.sideJobs[s] = [];
  }

  const killer =
    options?.killerPlayerId !== undefined ? state.players[options.killerPlayerId] : undefined;
  if (killer && !killer.eliminated && !killer.isCpu && killer.id !== player.id) {
    const inheritedCash = Math.max(0, player.cash);
    player.cash = 0;

    let inheritedPiecesCount = 0;
    for (const pc of state.pieces) {
      if (pc.ownerId === player.id) {
        pc.ownerId = killer.id;
        pc.customization = undefined;
        inheritedPiecesCount++;
      }
    }

    if (inheritedCash > 0) {
      applyCashDelta(
        state,
        killer,
        inheritedCash,
        `Inherited from eliminating ${player.name}`,
      );
    }

    sfx.jobHooray();
    addLog(
      state,
      `ELIMINATED: ${player.name} — ${reason}.`,
      'alert',
    );
    addLog(
      state,
      `🏴‍☠️ TAKEOVER! ${killer.name} inherited $${inheritedCash.toLocaleString()} and ${inheritedPiecesCount} remaining piece${inheritedPiecesCount === 1 ? '' : 's'} from ${player.name} (now ${killer.name}'s color)!`,
      'gain',
    );
    return {
      victimName: shortPlayerName(player),
      inheritedCash,
      inheritedPiecesCount,
    };
  }

  state.pieces = state.pieces.filter((pc) => pc.ownerId !== player.id);
  addLog(state, `ELIMINATED: ${player.name} — ${reason}.`, 'alert');
  return null;
}

export function checkPlayerEliminationAfterPieceLoss(
  state: GameState,
  player: Player,
  lostRole: string,
  cause: string,
  options?: { killerPlayerId?: number },
): TakeoverSummary | null {
  const remaining = playerPieces(state, player.id);
  const hasBoss = remaining.some((pc) => pc.role === 'Pimp' || pc.role === 'Kingpin');
  if (!hasBoss) {
    const label = lostRole === 'Kingpin' ? 'Kingpin' : 'Pimp';
    const takeover = eliminatePlayer(state, player, `Lost last ${label} (${cause})`, options);
    if (!player.isCpu) checkWinner(state);
    return takeover;
  } else if (remaining.length === 0) {
    const takeover = eliminatePlayer(state, player, `Lost all crew pieces (${cause})`, options);
    if (!player.isCpu) checkWinner(state);
    return takeover;
  }
  return null;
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

export function applyTurfEarningsCut(
  state: GameState,
  earner: Player,
  side: Side,
  earnedAmount: number,
  sourceLabel: string,
): { turfOwner: Player; cutAmount: number } | null {
  if (earnedAmount <= 0 || earner.eliminated) return null;
  const cut = computeTurfEarningsCut(side, earner.id, earnedAmount, state.pieces, state.players);
  if (!cut) return null;

  const ownerName = shortPlayerName(cut.turfOwner);
  const earnerName = shortPlayerName(earner);
  applyCashDelta(
    state,
    earner,
    -cut.cutAmount,
    `15% Turf Cut on ${side} → ${ownerName} (${sourceLabel})`,
  );
  applyCashDelta(
    state,
    cut.turfOwner,
    cut.cutAmount,
    `15% Turf Cut on ${side} from ${earnerName} (${sourceLabel})`,
  );
  addLog(
    state,
    `👑 TURF CUT: ${ownerName} took 15% ($${cut.cutAmount.toLocaleString()}) of ${earnerName}'s $${earnedAmount.toLocaleString()} earnings on ${side} (${sourceLabel}).`,
    'alert',
  );
  return { turfOwner: cut.turfOwner, cutAmount: cut.cutAmount };
}

export function applyTurfTakeoverTransfer(
  state: GameState,
  prevOwnerId: number,
  newOwnerId: number,
  side: Side,
): number {
  const prevOwner = state.players[prevOwnerId];
  const newOwner = state.players[newOwnerId];
  if (
    !prevOwner ||
    prevOwner.eliminated ||
    !newOwner ||
    newOwner.eliminated ||
    prevOwner.id === newOwner.id
  ) {
    return 0;
  }

  const amount = TURF_TOLL_RATES[side];
  const prevName = shortPlayerName(prevOwner);
  const newName = shortPlayerName(newOwner);

  applyCashDelta(state, prevOwner, -amount, `Turf Takeover Tax on ${side} → ${newName}`);
  applyCashDelta(state, newOwner, amount, `Turf Takeover Tax on ${side} from ${prevName}`);
  addLog(
    state,
    `👑 TURF TAKEOVER: ${newName} took ${side} Side from ${prevName} — ${prevName} paid $${amount.toLocaleString()}!`,
    'gain',
  );
  checkWinner(state);
  return amount;
}

export function checkWinner(state: GameState): boolean {
  const alreadyOver = state.phase === 'GAME_OVER';
  const humans = state.players.filter((p) => !p.isCpu);
  const livingHumans = humans.filter((p) => !p.eliminated);
  const alive = state.players.filter((p) => !p.eliminated);

  // If all human players are eliminated (broke/debt limit OR shot off the board), end the game right away!
  if (humans.length > 0 && livingHumans.length === 0) {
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

  if (state.players.length > 1 && alive.length === 1) {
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

/**
 * When a player books the $250 Taxi Ride before drawing a card, after drawing
 * they may ride that booked piece to the drawn coordinate on ANY open side of the board
 * (max 2/2 occupancy). Taking the taxi ends the turn immediately without triggering the square.
 */
export function getTaxiDestinations(state: GameState, piece: Piece | undefined | null): MoveDest[] {
  if (!state.drawnCard || !piece) return [];
  const card = state.drawnCard;
  const owner = state.players[piece.ownerId];
  if (!owner || owner.eliminated) return [];

  const dests: MoveDest[] = [];
  for (const side of SIDES) {
    if (side === piece.side && card === piece.coord) continue;
    if (piecesAt(state, side, card).length >= 2) continue;
    dests.push({ side, coord: card, moveType: 'taxi_ride' });
  }
  return dests;
}

export function hasAnyTaxiMoveForPiece(state: GameState, piece: Piece | undefined | null): boolean {
  return getTaxiDestinations(state, piece).length > 0;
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
    placingFreeHit: null,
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
  const clampedAi = Math.max(1, Math.min(7, aiCount));
  const shuffledSides = [...SIDES.filter((s) => s !== chosenSide)];
  for (let i = shuffledSides.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledSides[i], shuffledSides[j]] = [shuffledSides[j], shuffledSides[i]];
  }
  const sideCounts: Record<Side, number> = { North: 0, East: 0, South: 0, West: 0 };
  sideCounts[chosenSide] = 1;
  const usedCrews = new Set<CrewTheme>([chosenSide]);
  const usedNames = new Set<string>();
  const usedCoordsBySide: Record<Side, Coord[]> = {
    North: [],
    East: [],
    South: [],
    West: [],
  };
  usedCoordsBySide[chosenSide].push(START_SQUARE[chosenSide].Pimp);

  const aiSlots: DraftSlot[] = [];
  for (let idx = 0; idx < clampedAi; idx++) {
    const side =
      shuffledSides.find((s) => sideCounts[s] === 0) ??
      shuffledSides.find((s) => sideCounts[s] < 2) ??
      SIDES.find((s) => sideCounts[s] < 2) ??
      chosenSide;
    sideCounts[side]++;

    const crewTheme =
      (usedCrews.has(side)
        ? CREW_THEMES.find((t) => !usedCrews.has(t))
        : side) ?? CREW_THEMES[idx % CREW_THEMES.length];
    usedCrews.add(crewTheme);

    const std = START_SQUARE[side].Pimp;
    const occupied = usedCoordsBySide[side];
    const startCoord =
      occupied.filter((c) => c === std).length < 2
        ? std
        : (COORDS.find((c) => occupied.filter((x) => x === c).length < 2) ?? std);
    usedCoordsBySide[side].push(startCoord);

    const displayName = pickAiNameForCrew(crewTheme, undefined, usedNames);
    usedNames.add(displayName);
    aiSlots.push({
      isCpu: true,
      displayName,
      roll: Math.max(1, 5 - (idx % 5)),
      crewTheme,
      side,
      startCoord,
    });
  }

  const slots: DraftSlot[] = [
    {
      isCpu: false,
      displayName: 'You',
      roll: 6,
      crewTheme: chosenSide,
      side: chosenSide,
      startCoord: START_SQUARE[chosenSide].Pimp,
    },
    ...aiSlots,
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

  // Clear any stale payouts from the turn that just finished.
  state.pendingJobPayouts = null;

  const advancePointer = () => {
    let guard = 0;
    do {
      state.turnIndex = (state.turnIndex + 1) % state.players.length;
      if (state.turnIndex === 0) state.turn++;
      guard++;
    } while (currentPlayer(state).eliminated && guard <= state.players.length + 2);
  };

  advancePointer();
  if (checkWinner(state)) return;

  // Handle skip-turn players
  let skipGuard = 0;
  while (currentPlayer(state).skipNextTurn && skipGuard < state.players.length) {
    const sp = currentPlayer(state);
    sp.skipNextTurn = false;
    sp.turnsTaken++;
    addLog(state, `${sp.name} skips this turn (hospital / meeting / kidnap).`, 'alert');
    advancePointer();
    skipGuard++;
  }

  // Pay periodic jobs at the BEGINNING of the active player's turn (not after it ends).
  let elimGuard = 0;
  while (!checkWinner(state) && elimGuard < state.players.length) {
    const p = currentPlayer(state);
    if (p.eliminated) {
      advancePointer();
      elimGuard++;
      continue;
    }

    const payoutEvents: PeriodicPayoutEvent[] = [];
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
            const turfCut = applyTurfEarningsCut(state, p, side, j.val, j.label);
            const netPaid = j.val - (turfCut?.cutAmount ?? 0);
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
              amount: netPaid,
              newCash: p.cash,
              ...(turfCut
                ? {
                    turfCut: {
                      ownerId: turfCut.turfOwner.id,
                      ownerName: shortPlayerName(turfCut.turfOwner),
                      ownerColor: turfCut.turfOwner.color,
                      cutAmount: turfCut.cutAmount,
                    },
                  }
                : {}),
            });
          }
          j.counter = j.interval || GAME_CONFIG.DEFAULT_JOB_INTERVAL;
        }
      }
    }

    state.pendingJobPayouts = payoutEvents.length > 0 ? payoutEvents : null;

    if (checkWinner(state)) return;
    if (p.eliminated) {
      advancePointer();
      elimGuard++;
      continue;
    }
    break;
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
  state.placingFreeHit = null;
  state.activeTaxiPieceId = null;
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
      kind: 'PLACE_FREE_HIT';
      playerId: number;
      side: Side;
      pieceName: string;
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

export interface SquadArmory {
  hasGun: boolean;
  hasAk47: boolean;
  hasAnyWeapon: boolean;
  bullets: number;
}

/**
 * Returns the collective weapon & bullet inventory shared by ALL Pimps and Kingpins
 * in a player's squad (also folding in any legacy per-piece weapons from old saves).
 */
export function getSquadArmory(
  state: GameState,
  player: Player | undefined | null,
): SquadArmory {
  if (!player) {
    return { hasGun: false, hasAk47: false, hasAnyWeapon: false, bullets: 0 };
  }
  let hasGun = Boolean(player.hasGun);
  let hasAk47 = Boolean(player.hasAk47);
  let bullets = player.bullets ?? 0;
  for (const pc of state.pieces) {
    if (pc.ownerId !== player.id) continue;
    if (pc.hasGun) hasGun = true;
    if (pc.hasAk47) hasAk47 = true;
    if ((pc.bullets ?? 0) > 0) bullets += pc.bullets ?? 0;
  }
  return {
    hasGun,
    hasAk47,
    hasAnyWeapon: hasGun || hasAk47,
    bullets,
  };
}

/**
 * Migrates any legacy per-piece guns/bullets into the player's collective squad armory.
 */
export function syncLegacySquadArmory(state: GameState, player: Player | undefined | null): void {
  if (!player) return;
  let moved = false;
  let bullets = player.bullets ?? 0;
  for (const pc of state.pieces) {
    if (pc.ownerId !== player.id) continue;
    if (pc.hasGun) {
      player.hasGun = true;
      pc.hasGun = undefined;
      moved = true;
    }
    if (pc.hasAk47) {
      player.hasAk47 = true;
      pc.hasAk47 = undefined;
      moved = true;
    }
    if ((pc.bullets ?? 0) > 0) {
      bullets += pc.bullets ?? 0;
      pc.bullets = undefined;
      moved = true;
    }
  }
  if (moved) {
    player.bullets = bullets;
  }
}

export function buyGunForPlayer(state: GameState, playerId: number): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  if (!player || player.eliminated) return false;
  syncLegacySquadArmory(state, player);
  if (player.hasGun) return false;
  const cost = getGunCost('North');
  if (player.cash < cost) return false;

  applyCashDelta(
    state,
    player,
    -cost,
    'Bought Squad Gun (shared by Pimps, BGs, BBs & Kingpins)',
  );
  player.hasGun = true;
  player.bullets = player.bullets ?? 0;
  sfx.upgrade();
  addLog(
    state,
    `${player.name} bought a Squad Gun ($${cost.toLocaleString()}) — shared by Pimps, BGs, BBs & Kingpins (H.I.T.s & Hoes cannot use guns)!`,
    'gain',
  );
  return true;
}

export function buyAk47ForPlayer(state: GameState, playerId: number): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  if (!player || player.eliminated) return false;
  syncLegacySquadArmory(state, player);
  if (player.hasAk47) return false;
  const cost = GAME_CONFIG.AK47_COST;
  if (player.cash < cost) return false;

  applyCashDelta(
    state,
    player,
    -cost,
    'Bought Squad AK-47 (shared by Pimps, BGs, BBs & Kingpins)',
  );
  player.hasAk47 = true;
  player.bullets = player.bullets ?? 0;
  sfx.upgrade();
  addLog(
    state,
    `${player.name} bought a Squad AK-47 ($${cost.toLocaleString()}) — shared by Pimps, BGs, BBs & Kingpins (up to ${GAME_CONFIG.AK47_MAX_TARGETS} different targets per turn; H.I.T.s & Hoes cannot use guns)!`,
    'gain',
  );
  return true;
}

export function buyBulletForPlayer(state: GameState, playerId: number): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  if (!player || player.eliminated) return false;
  syncLegacySquadArmory(state, player);
  if (!player.hasGun && !player.hasAk47) return false;
  if (player.cash < GAME_CONFIG.BULLET_COST) return false;

  applyCashDelta(
    state,
    player,
    -GAME_CONFIG.BULLET_COST,
    'Bought Bullet for Squad Armory',
  );
  player.bullets = (player.bullets ?? 0) + 1;
  sfx.upgrade();
  addLog(
    state,
    `${player.name} loaded a $${GAME_CONFIG.BULLET_COST.toLocaleString()} bullet into their Squad Armory (${player.bullets} collective bullet${player.bullets === 1 ? '' : 's'}).`,
    'gain',
  );
  return true;
}

export function buyGunForPiece(state: GameState, playerId: number, _pieceId: number): boolean {
  return buyGunForPlayer(state, playerId);
}

export function buyAk47ForPiece(state: GameState, playerId: number, _pieceId: number): boolean {
  return buyAk47ForPlayer(state, playerId);
}

export function buyBulletForPiece(state: GameState, playerId: number, _pieceId: number): boolean {
  return buyBulletForPlayer(state, playerId);
}

export function getShootableTargetsForPiece(
  state: GameState,
  playerId: number,
  shooterPieceId: number,
): Piece[] {
  const player = state.players[playerId];
  const shooter = state.pieces.find((pc) => pc.id === shooterPieceId && pc.ownerId === playerId);
  if (!shooter || !getSquadArmory(state, player).hasAnyWeapon) return [];
  if (!canRoleUseGun(shooter.role)) return [];
  return state.pieces.filter(
    (pc) => pc.ownerId !== playerId && pc.side === shooter.side && SHOOTABLE.has(pc.role),
  );
}

/**
 * Shoot a rival piece strictly on the SAME side as ANY Pimp, BG, BB, or Kingpin when the squad owns a weapon.
 * H.I.T.s and Hoes cannot use a gun.
 * Uses 1 collective squad bullet if available, otherwise buys a $700 bullet on the spot.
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
  syncLegacySquadArmory(state, player);
  if (!canRoleUseGun(shooter.role) || (!player.hasGun && !player.hasAk47)) {
    return false;
  }
  if (target.side !== shooter.side || !SHOOTABLE.has(target.role)) return false;

  const hasLoadedBullet = (player.bullets ?? 0) > 0;
  if (!hasLoadedBullet && player.cash < GAME_CONFIG.BULLET_COST) return false;

  const targetOwner = state.players[target.ownerId];
  if (!targetOwner || targetOwner.eliminated) return false;

  const targetRoleLabel = ROLE_META[target.role].label;
  const shooterRoleLabel = ROLE_META[shooter.role].label;
  const targetName = getPieceDisplayName(target, targetRoleLabel);

  if (hasLoadedBullet) {
    player.bullets = (player.bullets ?? 1) - 1;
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
  let takeover: TakeoverSummary | null = null;
  if (killed) {
    clearNegativeTraitsForPiece(state, targetOwner, target, 'shot by rival gun');
    clearAllJobsForPiece(state, target.id);
    state.pieces = state.pieces.filter((x) => x.id !== target.id);
    addLog(
      state,
      `${targetOwner.name}'s ${targetName} (${targetRoleLabel}) was killed!`,
      'alert',
    );
    takeover = checkPlayerEliminationAfterPieceLoss(
      state,
      targetOwner,
      target.role,
      'shot off the board',
      { killerPlayerId: player.id },
    );
  }

  player.turnsTaken++;
  const takeoverText = takeover
    ? ` · 🏴‍☠️ Inherited $${takeover.inheritedCash.toLocaleString()} + ${takeover.inheritedPiecesCount} piece${takeover.inheritedPiecesCount === 1 ? '' : 's'}!`
    : '';
  state.lastOutcomeBanner = {
    side: target.side,
    coord: target.coord,
    role: target.role,
    label: killed
      ? `🔫 Killed ${shortPlayerName(targetOwner)}'s ${targetName} on ${shooter.side} Side${takeoverText} — turn ended`
      : `🔫 Shot ${shortPlayerName(targetOwner)}'s ${targetName} (${target.shots}/${GAME_CONFIG.MAX_SHOTS}) on ${shooter.side} Side — turn ended`,
    playerName: player.name,
    tone: takeover ? 'gain' : 'alert',
  };

  if (!checkWinner(state)) {
    advanceToNextTurn(state);
  }
  return true;
}

/**
 * Shoot 1 to 3 DISTINCT rival pieces strictly on the SAME side using an AK-47 (or 1 target with a standard gun).
 * Enforces that the same target CANNOT be shot more than once during the same turn.
 * Uses loaded bullets first, then buys $700 bullets on the spot for any remaining shots.
 * Immediately ends the shooter's turn with NO card draw.
 */
export function buyBulletAndShootTargets(
  state: GameState,
  playerId: number,
  shooterPieceId: number,
  targetPieceIds: number[],
  opts: { silentSfx?: boolean } = {},
): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  const shooter = state.pieces.find((pc) => pc.id === shooterPieceId && pc.ownerId === playerId);
  if (!player || player.eliminated || !shooter) return false;
  syncLegacySquadArmory(state, player);
  if (!canRoleUseGun(shooter.role) || (!player.hasGun && !player.hasAk47)) {
    return false;
  }

  const uniqueIds = Array.from(new Set(targetPieceIds));
  if (uniqueIds.length === 0) return false;
  const maxTargets = player.hasAk47 ? GAME_CONFIG.AK47_MAX_TARGETS : 1;
  if (uniqueIds.length > maxTargets) return false;

  const targets: Piece[] = [];
  for (const tid of uniqueIds) {
    const t = state.pieces.find((pc) => pc.id === tid && pc.ownerId !== playerId);
    if (!t || t.side !== shooter.side || !SHOOTABLE.has(t.role)) return false;
    const owner = state.players[t.ownerId];
    if (!owner || owner.eliminated) return false;
    targets.push(t);
  }

  const loadedBullets = player.bullets ?? 0;
  const bulletsToBuy = Math.max(0, targets.length - loadedBullets);
  const cashNeeded = bulletsToBuy * GAME_CONFIG.BULLET_COST;
  if (player.cash < cashNeeded) return false;

  const shooterRoleLabel = ROLE_META[shooter.role].label;
  let bulletsRemaining = loadedBullets;
  const killedNames: string[] = [];
  const hitNames: string[] = [];
  const takeovers: TakeoverSummary[] = [];

  for (const target of targets) {
    const liveTarget = state.pieces.find((pc) => pc.id === target.id);
    if (!liveTarget) continue;
    const targetOwner = state.players[liveTarget.ownerId];
    if (!targetOwner || targetOwner.eliminated) continue;

    const targetRoleLabel = ROLE_META[liveTarget.role].label;
    const targetName = getPieceDisplayName(liveTarget, targetRoleLabel);

    if (bulletsRemaining > 0) {
      bulletsRemaining -= 1;
      player.bullets = bulletsRemaining;
    } else {
      applyCashDelta(
        state,
        player,
        -GAME_CONFIG.BULLET_COST,
        `Bought bullet & shot ${targetOwner.name}'s ${targetRoleLabel} on ${shooter.side} Side`,
      );
    }

    liveTarget.shots = (liveTarget.shots || 0) + 1;
    if (!opts.silentSfx) {
      sfx.shot();
    }

    const killed = liveTarget.shots >= GAME_CONFIG.MAX_SHOTS;
    if (killed) {
      killedNames.push(`${shortPlayerName(targetOwner)}'s ${targetName}`);
      clearNegativeTraitsForPiece(state, targetOwner, liveTarget, 'shot by rival AK-47');
      clearAllJobsForPiece(state, liveTarget.id);
      state.pieces = state.pieces.filter((x) => x.id !== liveTarget.id);
      addLog(
        state,
        `${player.name}'s ${player.hasAk47 ? 'AK-47' : shooterRoleLabel} KILLED ${targetOwner.name}'s ${targetName} (${targetRoleLabel}) on ${shooter.side} Side!`,
        'alert',
      );
      const t = checkPlayerEliminationAfterPieceLoss(
        state,
        targetOwner,
        liveTarget.role,
        'shot off the board',
        { killerPlayerId: player.id },
      );
      if (t) takeovers.push(t);
    } else {
      hitNames.push(`${shortPlayerName(targetOwner)}'s ${targetName} (${liveTarget.shots}/${GAME_CONFIG.MAX_SHOTS})`);
      addLog(
        state,
        `${player.name}'s ${player.hasAk47 ? 'AK-47' : shooterRoleLabel} shot ${targetOwner.name}'s ${targetName} on ${shooter.side} Side (${liveTarget.shots}/${GAME_CONFIG.MAX_SHOTS})!`,
        'alert',
      );
    }
  }

  addLog(
    state,
    `${player.name}'s ${player.hasAk47 ? 'AK-47 burst' : 'shot'} hit ${targets.length} rival${targets.length === 1 ? '' : 's'} on ${shooter.side} Side — turn ended (no card draw)!`,
    'alert',
  );

  player.turnsTaken++;
  const summaryParts: string[] = [];
  if (killedNames.length > 0) summaryParts.push(`Killed ${killedNames.join(', ')}`);
  if (hitNames.length > 0) summaryParts.push(`Hit ${hitNames.join(', ')}`);
  if (takeovers.length > 0) {
    const totalCash = takeovers.reduce((s, t) => s + t.inheritedCash, 0);
    const totalPcs = takeovers.reduce((s, t) => s + t.inheritedPiecesCount, 0);
    summaryParts.push(
      `🏴‍☠️ Inherited $${totalCash.toLocaleString()} + ${totalPcs} piece${totalPcs === 1 ? '' : 's'}!`,
    );
  }
  const lastTarget = targets[targets.length - 1];
  state.lastOutcomeBanner = {
    side: lastTarget.side,
    coord: lastTarget.coord,
    role: lastTarget.role,
    label: `🔥 ${player.hasAk47 ? 'AK-47 Burst' : 'Shot'}: ${summaryParts.join(' · ')} — turn ended`,
    playerName: player.name,
    tone: takeovers.length > 0 ? 'gain' : 'alert',
  };

  if (!checkWinner(state)) {
    advanceToNextTurn(state);
  }
  return true;
}

export function getDriveByTargetsOnSide(
  state: GameState,
  playerId: number,
  targetSide: Side,
): Piece[] {
  const isOnTargetSide = state.pieces.some(
    (pc) => pc.ownerId === playerId && pc.side === targetSide,
  );
  if (isOnTargetSide) return [];
  return state.pieces.filter((pc) => {
    if (pc.ownerId === playerId || pc.side !== targetSide || !SHOOTABLE.has(pc.role)) return false;
    const owner = state.players[pc.ownerId];
    return Boolean(owner && !owner.eliminated);
  });
}

export function getDriveByEligibleSides(state: GameState, playerId: number): Side[] {
  return SIDES.filter(
    (s) => getDriveByTargetsOnSide(state, playerId, s).length >= GAME_CONFIG.AK47_MAX_TARGETS,
  );
}

export function getDriveByAvailability(state: GameState, playerId: number) {
  const player = state.players[playerId];
  const armory = getSquadArmory(state, player);
  const bosses = player
    ? state.pieces.filter((pc) => pc.ownerId === playerId && canRoleUseGun(pc.role))
    : [];
  const otherSides = SIDES.filter(
    (s) => !state.pieces.some((pc) => pc.ownerId === playerId && pc.side === s),
  );
  const eligibleSides = otherSides.filter(
    (s) => getDriveByTargetsOnSide(state, playerId, s).length >= GAME_CONFIG.AK47_MAX_TARGETS,
  );
  const neededBullets = GAME_CONFIG.AK47_MAX_TARGETS;

  let reason: string | null = null;
  if (state.phase !== 'NEED_DRAW') {
    reason = 'Before Draw Only';
  } else if (!player || player.eliminated) {
    reason = 'Unavailable';
  } else if (bosses.length === 0) {
    reason = 'Need Pimp, BG, BB, or Kingpin';
  } else if (!armory.hasAk47) {
    reason = 'Need Squad AK-47 ($6,000)';
  } else if (armory.bullets < neededBullets) {
    reason = `Need ${neededBullets}+ Bullets (${armory.bullets}/${neededBullets})`;
  } else if (player.cash < GAME_CONFIG.DRIVE_BY_COST) {
    reason = `Need $${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()}`;
  } else if (otherSides.length === 0) {
    reason = 'You Have Pieces on Every Side';
  } else if (eligibleSides.length === 0) {
    reason = `Need ${neededBullets} Shootable Enemies on Another Side`;
  }

  return {
    canDriveBy: reason === null,
    reason,
    armory,
    bosses,
    otherSides,
    eligibleSides,
  };
}

/**
 * Drive-By system:
 * - Only available BEFORE drawing a card (`NEED_DRAW`).
 * - Requires owning the Squad AK-47, having at least 3 collective bullets in inventory, AND paying $1,500.
 * - Must target a side where the player currently has NO pieces AND there are at least 3 shootable enemies.
 * - Must pick exactly 3 DIFFERENT shootable enemies (cannot shoot the same target twice).
 * - Deducts $1,500 + 3 shared bullets and immediately ends the turn (no card draw).
 */
export function executeDriveByForPlayer(
  state: GameState,
  playerId: number,
  shooterPieceId: number,
  targetSide: Side,
  targetPieceIds: number[],
  opts: { silentSfx?: boolean } = {},
): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  const shooter = state.pieces.find((pc) => pc.id === shooterPieceId && pc.ownerId === playerId);
  if (!player || player.eliminated || !shooter) return false;
  syncLegacySquadArmory(state, player);
  if (!canRoleUseGun(shooter.role) || !player.hasAk47) {
    return false;
  }

  const requiredBullets = GAME_CONFIG.AK47_MAX_TARGETS;
  if ((player.bullets ?? 0) < requiredBullets) return false;
  if (player.cash < GAME_CONFIG.DRIVE_BY_COST) return false;

  // Must be another side you are NOT currently on
  const isOnTargetSide = state.pieces.some(
    (pc) => pc.ownerId === playerId && pc.side === targetSide,
  );
  if (isOnTargetSide) return false;

  const uniqueIds = Array.from(new Set(targetPieceIds));
  if (uniqueIds.length !== requiredBullets) return false;

  const targets: Piece[] = [];
  for (const tid of uniqueIds) {
    const t = state.pieces.find((pc) => pc.id === tid && pc.ownerId !== playerId);
    if (!t || t.side !== targetSide || !SHOOTABLE.has(t.role)) return false;
    const owner = state.players[t.ownerId];
    if (!owner || owner.eliminated) return false;
    targets.push(t);
  }

  applyCashDelta(
    state,
    player,
    -GAME_CONFIG.DRIVE_BY_COST,
    `AK-47 Drive-By on ${targetSide} Side ($${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()})`,
  );
  player.bullets = (player.bullets ?? requiredBullets) - requiredBullets;
  const shooterRoleLabel = ROLE_META[shooter.role].label;
  const shooterDisplay = getPieceDisplayName(shooter, shooterRoleLabel);
  const killedNames: string[] = [];
  const hitNames: string[] = [];
  const takeovers: TakeoverSummary[] = [];

  for (const target of targets) {
    const liveTarget = state.pieces.find((pc) => pc.id === target.id);
    if (!liveTarget) continue;
    const targetOwner = state.players[liveTarget.ownerId];
    if (!targetOwner || targetOwner.eliminated) continue;

    const targetRoleLabel = ROLE_META[liveTarget.role].label;
    const targetName = getPieceDisplayName(liveTarget, targetRoleLabel);

    liveTarget.shots = (liveTarget.shots || 0) + 1;
    if (!opts.silentSfx) {
      sfx.shot();
    }

    const killed = liveTarget.shots >= GAME_CONFIG.MAX_SHOTS;
    if (killed) {
      killedNames.push(`${shortPlayerName(targetOwner)}'s ${targetName}`);
      clearNegativeTraitsForPiece(state, targetOwner, liveTarget, 'shot in AK-47 drive-by');
      clearAllJobsForPiece(state, liveTarget.id);
      state.pieces = state.pieces.filter((x) => x.id !== liveTarget.id);
      addLog(
        state,
        `🚗🔥 ${player.name}'s ${shooterDisplay} did a DRIVE-BY on ${targetSide} Side and KILLED ${targetOwner.name}'s ${targetName} (${targetRoleLabel})!`,
        'alert',
      );
      const t = checkPlayerEliminationAfterPieceLoss(
        state,
        targetOwner,
        liveTarget.role,
        'shot off the board',
        { killerPlayerId: player.id },
      );
      if (t) takeovers.push(t);
    } else {
      hitNames.push(`${shortPlayerName(targetOwner)}'s ${targetName} (${liveTarget.shots}/${GAME_CONFIG.MAX_SHOTS})`);
      addLog(
        state,
        `🚗🔥 ${player.name}'s ${shooterDisplay} shot ${targetOwner.name}'s ${targetName} in a DRIVE-BY on ${targetSide} Side (${liveTarget.shots}/${GAME_CONFIG.MAX_SHOTS})!`,
        'alert',
      );
    }
  }

  addLog(
    state,
    `🚗💨 ${player.name}'s ${shooterDisplay} skirted off back to ${shooter.side} ${shooter.coord} laughing after blasting 3 rivals on ${targetSide} Side — turn ended!`,
    'alert',
  );

  player.turnsTaken++;
  const summaryParts: string[] = [];
  if (killedNames.length > 0) summaryParts.push(`Killed ${killedNames.join(', ')}`);
  if (hitNames.length > 0) summaryParts.push(`Hit ${hitNames.join(', ')}`);
  if (takeovers.length > 0) {
    const totalCash = takeovers.reduce((s, t) => s + t.inheritedCash, 0);
    const totalPcs = takeovers.reduce((s, t) => s + t.inheritedPiecesCount, 0);
    summaryParts.push(
      `🏴‍☠️ Inherited $${totalCash.toLocaleString()} + ${totalPcs} piece${totalPcs === 1 ? '' : 's'}!`,
    );
  }
  state.lastOutcomeBanner = {
    side: targetSide,
    coord: targets[targets.length - 1].coord,
    role: targets[targets.length - 1].role,
    label: `🚗🔥 AK-47 Drive-By on ${targetSide}: ${summaryParts.join(' · ')} — skirted home laughing!`,
    playerName: player.name,
    tone: takeovers.length > 0 ? 'gain' : 'alert',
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
  addLog(
    state,
    `${player.name} bought a ${carTitle} for $${GAME_CONFIG.CAR_BUY_COST.toLocaleString()}!`,
    'gain',
  );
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

export function bookTaxiRideForPlayer(
  state: GameState,
  playerId: number,
  pieceId: number,
): boolean {
  if (state.phase !== 'NEED_DRAW') return false;
  const player = state.players[playerId];
  const piece = state.pieces.find((pc) => pc.id === pieceId && pc.ownerId === playerId);
  if (!player || player.eliminated || !piece) return false;

  const cost = GAME_CONFIG.TAXI_RIDE_COST;
  // Already paid for this turn — let the player switch which piece gets in the taxi for free.
  if (state.activeTaxiPieceId !== null && state.activeTaxiPieceId !== undefined) {
    state.activeTaxiPieceId = piece.id;
    state.selectedPieceId = piece.id;
    const pieceName = getPieceDisplayName(piece, ROLE_META[piece.role].label);
    sfx.carBoard();
    addLog(
      state,
      `${shortPlayerName(player)} switched their booked taxi rider to ${pieceName} (${piece.side} ${piece.coord}).`,
      'neutral',
    );
    return true;
  }

  if (player.cash < cost) return false;
  const pieceName = getPieceDisplayName(piece, ROLE_META[piece.role].label);
  applyCashDelta(
    state,
    player,
    -cost,
    `Taxi Ride booked for ${pieceName} ($${cost})`,
  );
  state.activeTaxiPieceId = piece.id;
  state.selectedPieceId = piece.id;
  sfx.carBoard();
  addLog(
    state,
    `${shortPlayerName(player)} paid $${cost} to put ${pieceName} in a taxi — draw a card to pick any side!`,
    'move',
  );
  return true;
}

export function cancelTaxiRideForPlayer(
  state: GameState,
  playerId: number,
  reason = 'Cancelled pre-draw taxi ride',
): boolean {
  if (state.activeTaxiPieceId === null || state.activeTaxiPieceId === undefined) return false;
  const player = state.players[playerId];
  if (!player || player.eliminated) return false;
  const cost = GAME_CONFIG.TAXI_RIDE_COST;
  applyCashDelta(state, player, cost, `${reason} (+$${cost} refund)`);
  state.activeTaxiPieceId = null;
  addLog(state, `${shortPlayerName(player)} stepped out of the taxi ($${cost} refunded).`, 'neutral');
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
      events.push(
        `${who} bought their custom Pimp Mobile for $${GAME_CONFIG.CAR_BUY_COST.toLocaleString()}!`,
      );
      return events;
    }
  }

  // Any Pimp, BG, BB, or Kingpin on a side can fire using the squad's collective gun/AK-47 (H.I.T.s & Hoes cannot)
  const armory = getSquadArmory(state, player);
  if (armory.hasAnyWeapon) {
    const bosses = mine.filter((pc) => canRoleUseGun(pc.role));
    const armedBoss = bosses.find(
      (pc) => getShootableTargetsForPiece(state, player.id, pc.id).length > 0,
    );
    if (armedBoss) {
      const targets = getShootableTargetsForPiece(state, player.id, armedBoss.id);
      const priority: Record<string, number> = { Kingpin: 4, Pimp: 3, BB: 2, BG: 1 };
      const ranked = [...targets].sort(
        (a, b) => (priority[b.role] ?? 0) - (priority[a.role] ?? 0) || b.shots - a.shots,
      );
      if (armory.hasAk47) {
        const loaded = armory.bullets;
        const maxAffordableByCash = Math.floor(Math.max(0, player.cash - 200) / GAME_CONFIG.BULLET_COST);
        const maxCanFire = Math.min(
          GAME_CONFIG.AK47_MAX_TARGETS,
          ranked.length,
          loaded + maxAffordableByCash,
        );
        if (maxCanFire > 0) {
          const pickedTargets = ranked.slice(0, maxCanFire);
          if (
            buyBulletAndShootTargets(
              state,
              player.id,
              armedBoss.id,
              pickedTargets.map((t) => t.id),
              { silentSfx: opts.silentShotSfx },
            )
          ) {
            const names = pickedTargets
              .map((t) => `${shortPlayerName(state.players[t.ownerId])}'s ${ROLE_META[t.role].label}`)
              .join(', ');
            events.push(
              `${who} unloaded an AK-47 burst from ${ROLE_META[armedBoss.role].label} at ${pickedTargets.length} rival${pickedTargets.length === 1 ? '' : 's'} on ${armedBoss.side} Side (${names}) — turn ended!`,
            );
            return events;
          }
        }
      } else if (armory.bullets > 0 || player.cash >= GAME_CONFIG.BULLET_COST + 300) {
        const bestTarget = ranked[0];
        const victimName = shortPlayerName(state.players[bestTarget.ownerId]);
        const hadBullet = armory.bullets > 0;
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
  }

  // Buy collective Squad AK-47 ($6,000) or Squad Gun ($3,000) if flush with cash
  if (!armory.hasAk47 && player.cash >= GAME_CONFIG.AK47_COST + 1200) {
    if (buyAk47ForPlayer(state, player.id)) {
      events.push(
        `${who} bought a Squad AK-47 ($${GAME_CONFIG.AK47_COST.toLocaleString()}) — shared by Pimps, BGs, BBs & Kingpins!`,
      );
      return events;
    }
  }
  const gunCost = getGunCost(side);
  if (!armory.hasGun && !armory.hasAk47 && player.cash >= gunCost + 850) {
    if (buyGunForPlayer(state, player.id)) {
      events.push(
        `${who} bought a Squad Gun ($${gunCost.toLocaleString()}) — shared by Pimps, BGs, BBs & Kingpins!`,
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
    if (outcome.val > 0) {
      const turfCut = applyTurfEarningsCut(state, player, side, outcome.val, outcome.label);
      if (turfCut && state.lastOutcomeBanner) {
        state.lastOutcomeBanner.turfCutNote = `👑 15% Turf Cut: -$${turfCut.cutAmount.toLocaleString()} to ${shortPlayerName(turfCut.turfOwner)}`;
      }
      play(() => sfx.gain());
    } else if (outcome.val < 0) {
      play(() => sfx.loss());
    }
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
      const turfCut = applyTurfEarningsCut(state, player, pd.targetSide, pd.total, 'PAYDAY');
      if (turfCut && state.lastOutcomeBanner) {
        state.lastOutcomeBanner.turfCutNote = `👑 15% Turf Cut: -$${turfCut.cutAmount.toLocaleString()} to ${shortPlayerName(turfCut.turfOwner)}`;
      }
      play(() => sfx.gain());
    } else {
      addLog(state, `PAYDAY on ${pd.targetSide}: $0 (need other crew on same quadrant).`, 'neutral');
    }
    if (checkWinner(state)) return { kind: 'DONE' };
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
      if (upfront > 0) {
        const turfCut = applyTurfEarningsCut(state, player, side, upfront, outcome.label);
        if (turfCut && state.lastOutcomeBanner) {
          state.lastOutcomeBanner.turfCutNote = `👑 15% Turf Cut: -$${turfCut.cutAmount.toLocaleString()} to ${shortPlayerName(turfCut.turfOwner)}`;
        }
        play(() => sfx.gain());
      } else {
        play(() => sfx.loss());
      }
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
    // Legacy cab cards have been retired in favor of the pre-turn $250 Taxi Ride system.
    addLog(state, `${shortPlayerName(player)} checked the corner on ${side} ${coord} — quiet block.`, 'neutral');
    return { kind: 'DONE' };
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
    const existingNames = playerPieces(state, player.id)
      .map((pc) => pc.customName)
      .filter((n): n is string => Boolean(n));
    const hitName = pickUniqueRandomCharacterName('HIT', player.crewTheme, existingNames);

    if (!player.isCpu) {
      play(() => sfx.upgrade());
      addLog(
        state,
        `${player.name} received a FREE H.I.T. (${hitName}) — pick any open square on ${side} Side!`,
        'gain',
      );
      return {
        kind: 'PLACE_FREE_HIT',
        playerId: player.id,
        side,
        pieceName: hitName,
      };
    }

    // CPU automatically picks an open square (< 2 pieces) to avoid 3-piece stacking.
    const startSq = START_SQUARE[side].HIT;
    let targetSide: Side = side;
    let targetCoord: Coord | null = null;

    if (piecesAt(state, side, startSq).length < 2) {
      targetCoord = startSq;
    } else {
      targetCoord =
        COORDS.find((c) => piecesAt(state, side, c).length === 0) ??
        COORDS.find((c) => piecesAt(state, side, c).length < 2) ??
        null;
    }

    if (!targetCoord) {
      for (const otherSide of SIDES) {
        if (otherSide === side) continue;
        const openCoord =
          COORDS.find((c) => piecesAt(state, otherSide, c).length === 0) ??
          COORDS.find((c) => piecesAt(state, otherSide, c).length < 2) ??
          null;
        if (openCoord) {
          targetSide = otherSide;
          targetCoord = openCoord;
          break;
        }
      }
    }

    if (!targetCoord) {
      addLog(
        state,
        `${player.name} earned a FREE H.I.T. (${hitName}), but every square on the board is full (2/2)!`,
        'neutral',
      );
      return evaluateOfferCrewModal(state, player, piece);
    }

    state.pieces.push({
      id: state.nextPieceId++,
      ownerId: player.id,
      role: 'HIT',
      side: targetSide,
      coord: targetCoord,
      shots: 0,
      customName: hitName,
      customization: createDefaultPieceCustomization(player.crewTheme, 'HIT'),
    });
    play(() => sfx.upgrade());
    addLog(
      state,
      `${player.name} received a FREE H.I.T. (${hitName}) and placed her on ${targetSide} ${targetCoord}!`,
      'gain',
    );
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
        const takeover = checkPlayerEliminationAfterPieceLoss(
          d,
          own,
          target.role,
          'shot off the board',
          { killerPlayerId: player.id },
        );
        if (takeover) {
          d.lastOutcomeBanner = {
            side,
            coord: target.coord,
            role: target.role,
            label: `🏴‍☠️ Eliminated ${takeover.victimName}! Inherited $${takeover.inheritedCash.toLocaleString()} + ${takeover.inheritedPiecesCount} piece${takeover.inheritedPiecesCount === 1 ? '' : 's'}!`,
            playerName: d.players[player.id].name,
            tone: 'gain',
          };
        }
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
      const turfCut = applyTurfEarningsCut(d, self, side, ROB_AMOUNT, `Robbed ${rp.name}`);
      if (turfCut && d.lastOutcomeBanner) {
        d.lastOutcomeBanner.turfCutNote = `👑 15% Turf Cut: -$${turfCut.cutAmount.toLocaleString()} to ${shortPlayerName(turfCut.turfOwner)}`;
      }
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
        `${player.name} repositioned Bodyguard from ${oldSide} ${oldCoord} to ${targetSide} ${targetCoord} (turn ended — no square effect).`,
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
