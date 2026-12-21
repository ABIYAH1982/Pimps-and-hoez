import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { COORDS, SIDES, START_SQUARE } from './config';
import { createInitialGameFromDraft, syncLegacySquadArmory } from './engine';
import { getMysteryDeckEdition } from './mysteryOutcomes';
import { pickInitialAiNames } from './names';
import { CREW_THEMES } from './pieceArt';
import type { Coord, CrewTheme, DraftSlot, GameState, Side } from './types';

export type OnlineRoomStatus = 'lobby' | 'active' | 'finished';

export interface OnlineGameSeat {
  seatIndex: number;
  uid: string;
  displayName: string;
  isCpu: boolean;
  ready: boolean;
  crewTheme?: CrewTheme;
  side?: Side;
  startCoord?: Coord;
  roll?: number;
  playerId?: number;
}

export interface OnlineGameEvent {
  seq: number;
  actorUid: string;
  actorName: string;
  message: string;
  nextTurnUid: string;
  nextTurnName: string;
  round?: number;
  turn?: number;
  atMs: number;
}

export interface OnlineGameRoom {
  roomId: string;
  name: string;
  hostUid: string;
  hostName: string;
  status: OnlineRoomStatus;
  maxPlayers: number;
  fillWithAi: boolean;
  participantUids: string[];
  seats: OnlineGameSeat[];
  turnUid: string;
  turnPlayerId?: number | null;
  round?: number;
  turn?: number;
  stateSeq: number;
  gameState?: GameState | null;
  lastEvent?: OnlineGameEvent | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
  }
  return code;
}

export function normalizeRoomCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
}

export function getInviteRoomFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('room') || params.get('game') || params.get('join');
  if (!raw) return null;
  const cleaned = normalizeRoomCode(raw);
  return cleaned.length >= 4 ? cleaned : null;
}

export function clearInviteRoomFromUrl(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (url.searchParams.has('room') || url.searchParams.has('game') || url.searchParams.has('join')) {
    url.searchParams.delete('room');
    url.searchParams.delete('game');
    url.searchParams.delete('join');
    window.history.replaceState({}, '', url.toString());
  }
}

export function buildInviteUrl(roomId: string): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('room', roomId);
  return url.toString();
}

/**
 * Strip non-serializable UI callbacks (modal.actions[].onClick), undefined values,
 * and oversized log histories so Firestore accepts native Maps/Arrays cleanly.
 */
function stripUndefinedDeep<T>(value: T): T {
  if (value === null || value === undefined) return null as unknown as T;
  if (typeof value === 'function') return null as unknown as T;
  if (typeof value === 'number') {
    return (Number.isFinite(value) ? value : 0) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined || typeof v === 'function') continue;
      out[k] = stripUndefinedDeep(v);
    }
    return out as T;
  }
  return value;
}

export function sanitizeGameForFirestore(game: GameState): GameState {
  const clone: GameState = JSON.parse(JSON.stringify(game));

  // Clear local function-containing modal & recover transient animation phases cleanly
  if (clone.modal) {
    clone.modal = null;
    if (clone.phase === 'AWAITING_CHOICE' && !clone.pendingMystery) {
      clone.phase = 'POST_MOVE';
    }
  }
  if (clone.phase === 'ANIMATING') {
    clone.phase = clone.drawnCard ? 'NEED_MOVE' : 'NEED_DRAW';
  }
  // Keep log history compact so document size remains tiny across long 5-hour+ games
  if (Array.isArray(clone.logs) && clone.logs.length > 35) {
    clone.logs = clone.logs.slice(0, 35);
  }
  // Never leave pendingJobPayouts stale across remote sync if cleared
  return stripUndefinedDeep(clone);
}

export function hydrateGameFromFirestore(raw: GameState): GameState {
  const clone: GameState = JSON.parse(JSON.stringify(raw));
  clone.modal = null;
  if (clone.phase === 'ANIMATING') {
    clone.phase = clone.drawnCard ? 'NEED_MOVE' : 'NEED_DRAW';
  }
  for (const pl of clone.players) {
    syncLegacySquadArmory(clone, pl);
    if (pl.sideJobs) {
      for (const s of ['North', 'East', 'South', 'West'] as const) {
        const list = pl.sideJobs[s];
        if (Array.isArray(list) && list.length > 1) {
          const seen = new Set<string>();
          pl.sideJobs[s] = list.filter((j) => {
            const k = `${j.pieceId}:${j.label}`;
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
          });
        }
      }
    }
  }
  if (
    typeof clone.mysteryDeckId !== 'number' ||
    !Number.isFinite(clone.mysteryDeckId) ||
    clone.mysteryDeckId < 1 ||
    clone.mysteryDeckId > 10
  ) {
    clone.mysteryDeckId = 1;
  }
  return clone;
}

function getSafeUserDisplayName(user: User, customName?: string): string {
  const raw = (customName || user.displayName || user.email?.split('@')[0] || 'Player').trim();
  return raw.slice(0, 28) || 'Player';
}

export async function createOnlineRoom(params: {
  user: User;
  roomName: string;
  maxPlayers: number;
  fillWithAi: boolean;
  hostDisplayName?: string;
}): Promise<OnlineGameRoom> {
  const { user, roomName, maxPlayers, fillWithAi, hostDisplayName } = params;
  const clampedMax = Math.max(1, Math.min(8, Math.round(maxPlayers)));
  const effectiveMax = clampedMax;
  const cleanRoomName = roomName.trim().slice(0, 55) || `${getSafeUserDisplayName(user)}'s Game`;
  const hostName = getSafeUserDisplayName(user, hostDisplayName).slice(0, 55);

  let roomId = generateRoomCode();
  for (let attempt = 0; attempt < 4; attempt++) {
    const checkSnap = await getDoc(doc(db, 'games', roomId));
    if (!checkSnap.exists()) break;
    roomId = generateRoomCode();
  }

  const initialSeats: OnlineGameSeat[] = [
    {
      seatIndex: 0,
      uid: user.uid,
      displayName: hostName,
      isCpu: false,
      ready: true,
    },
  ];

  const payload = {
    roomId,
    name: cleanRoomName,
    hostUid: user.uid,
    hostName,
    status: 'lobby' as const,
    maxPlayers: effectiveMax,
    fillWithAi,
    participantUids: [user.uid],
    seats: initialSeats,
    turnUid: user.uid,
    turnPlayerId: null,
    round: 0,
    turn: 0,
    stateSeq: 0,
    gameState: null,
    lastEvent: {
      seq: 0,
      actorUid: user.uid,
      actorName: hostName,
      message: `${hostName} created "${cleanRoomName}"`,
      nextTurnUid: user.uid,
      nextTurnName: hostName,
      atMs: Date.now(),
    },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const path = `games/${roomId}`;
  try {
    await setDoc(doc(db, 'games', roomId), payload);
    return {
      ...payload,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOnlineRoomOnce(roomId: string): Promise<OnlineGameRoom | null> {
  const cleanId = normalizeRoomCode(roomId);
  if (cleanId.length < 4) return null;
  const path = `games/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'games', cleanId));
    if (!snap.exists()) return null;
    return snap.data() as OnlineGameRoom;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function pickNextFreeCrew(seats: OnlineGameSeat[]): CrewTheme {
  const taken = new Set(seats.map((s) => s.crewTheme).filter(Boolean));
  return CREW_THEMES.find((t) => !taken.has(t)) ?? CREW_THEMES[seats.length % CREW_THEMES.length];
}

function pickNextOpenSide(seats: OnlineGameSeat[]): Side {
  const counts = new Map<Side, number>();
  for (const s of SIDES) counts.set(s, 0);
  for (const seat of seats) {
    if (seat.side) counts.set(seat.side, (counts.get(seat.side) ?? 0) + 1);
  }
  return (
    SIDES.find((s) => (counts.get(s) ?? 0) === 0) ??
    SIDES.find((s) => (counts.get(s) ?? 0) < 2) ??
    'North'
  );
}

export async function joinOnlineRoom(
  roomId: string,
  user: User,
  preferredName?: string,
): Promise<OnlineGameRoom> {
  const cleanId = normalizeRoomCode(roomId);
  const path = `games/${cleanId}`;
  const roomRef = doc(db, 'games', cleanId);
  const joinerName = getSafeUserDisplayName(user, preferredName).slice(0, 55);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        throw new Error(`No online game found with code "${cleanId}".`);
      }
      const room = snap.data() as OnlineGameRoom;
      if (room.participantUids.includes(user.uid)) {
        return room;
      }
      if (room.status !== 'lobby') {
        throw new Error(`"${room.name}" has already started.`);
      }
      if (room.participantUids.length >= room.maxPlayers) {
        throw new Error(`"${room.name}" is already full (${room.maxPlayers}/${room.maxPlayers} players).`);
      }

      const nextSeat: OnlineGameSeat = {
        seatIndex: room.seats.length,
        uid: user.uid,
        displayName: joinerName,
        isCpu: false,
        ready: true,
      };
      const updatedSeats = [...room.seats, nextSeat];
      const updatedUids = [...room.participantUids, user.uid];
      const ev: OnlineGameEvent = {
        seq: (room.lastEvent?.seq ?? 0) + 1,
        actorUid: user.uid,
        actorName: joinerName,
        message: `${joinerName} joined the game!`,
        nextTurnUid: room.hostUid,
        nextTurnName: room.hostName,
        atMs: Date.now(),
      };

      tx.update(roomRef, {
        participantUids: updatedUids,
        seats: stripUndefinedDeep(updatedSeats),
        lastEvent: ev,
        updatedAt: serverTimestamp(),
      });

      return {
        ...room,
        participantUids: updatedUids,
        seats: updatedSeats,
        lastEvent: ev,
      };
    });
  } catch (error) {
    if (error instanceof Error && (
      error.message.includes('No online game found') ||
      error.message.includes('already started') ||
      error.message.includes('already full')
    )) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function leaveOnlineRoom(roomId: string, user: User): Promise<void> {
  const path = `games/${roomId}`;
  const roomRef = doc(db, 'games', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as OnlineGameRoom;
      if (room.status !== 'lobby' || room.hostUid === user.uid) return;
      const nextUids = room.participantUids.filter((id) => id !== user.uid);
      const leaving = room.seats.find((s) => s.uid === user.uid);
      const nextSeats = room.seats
        .filter((s) => s.uid !== user.uid)
        .map((s, idx) => ({ ...s, seatIndex: idx }));
      tx.update(roomRef, {
        participantUids: nextUids,
        seats: stripUndefinedDeep(nextSeats),
        lastEvent: {
          seq: (room.lastEvent?.seq ?? 0) + 1,
          actorUid: user.uid,
          actorName: leaving?.displayName ?? 'Player',
          message: `${leaving?.displayName ?? 'Player'} left the lobby.`,
          nextTurnUid: room.hostUid,
          nextTurnName: room.hostName,
          atMs: Date.now(),
        },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateMyLobbySeat(
  roomId: string,
  user: User,
  patch: Partial<Pick<OnlineGameSeat, 'displayName' | 'crewTheme' | 'side' | 'startCoord' | 'ready'>>,
): Promise<void> {
  const path = `games/${roomId}`;
  const roomRef = doc(db, 'games', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as OnlineGameRoom;
      if (room.status !== 'lobby') return;

      // Prevent stealing a crew taken by another seat
      if (
        patch.crewTheme &&
        room.seats.some((s) => s.uid !== user.uid && s.crewTheme === patch.crewTheme)
      ) {
        throw new Error('Another player already claimed that crew.');
      }

      // Enforce max 2 players per side
      if (patch.side) {
        const countOnSide = room.seats.filter(
          (s) => s.uid !== user.uid && s.side === patch.side,
        ).length;
        if (countOnSide >= 2) {
          throw new Error(`${patch.side} Side already has 2 players.`);
        }
      }

      const nextSeats = room.seats.map((s) => {
        if (s.uid !== user.uid) return s;
        const nextSide = patch.side ?? s.side ?? 'East';
        const nextName =
          patch.displayName !== undefined
            ? patch.displayName.trim().slice(0, 28) || s.displayName
            : s.displayName;
        return {
          ...s,
          ...patch,
          displayName: nextName,
          side: nextSide,
          startCoord:
            patch.startCoord ??
            (patch.side ? START_SQUARE[patch.side].Pimp : s.startCoord ?? START_SQUARE[nextSide].Pimp),
        };
      });

      tx.update(roomRef, {
        seats: stripUndefinedDeep(nextSeats),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('already claimed') || error.message.includes('already has 2 players'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function hostUpdateLobbyConfig(
  roomId: string,
  patch: { maxPlayers?: number; fillWithAi?: boolean; name?: string },
): Promise<void> {
  const path = `games/${roomId}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (typeof patch.maxPlayers === 'number') {
      clean.maxPlayers = Math.max(1, Math.min(8, Math.round(patch.maxPlayers)));
    }
    if (typeof patch.fillWithAi === 'boolean') {
      clean.fillWithAi = patch.fillWithAi;
    }
    if (typeof patch.name === 'string') {
      clean.name = patch.name.trim().slice(0, 55) || 'Pimps & Hoes Match';
    }
    await updateDoc(doc(db, 'games', roomId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function hostStartOnlineMatch(
  room: OnlineGameRoom,
  hostUser: User,
): Promise<OnlineGameRoom> {
  const path = `games/${room.roomId}`;
  if (room.hostUid !== hostUser.uid) {
    throw new Error('Only the host can start the match.');
  }
  const humanSeats = room.seats.filter((s) => !s.isCpu);
  const totalSlots = room.fillWithAi
    ? Math.max(humanSeats.length, Math.min(8, room.maxPlayers))
    : humanSeats.length;

  if (totalSlots < 1) {
    throw new Error('At least 1 player is required to start.');
  }

  // Assign random dice rolls (unique tie-broken) to order turns fairly
  const usedRolls = new Set<number>();
  const uniqueRoll = () => {
    let r = Math.floor(Math.random() * 6) + 1;
    let safety = 0;
    while (usedRolls.has(r) && safety < 20) {
      r = Math.floor(Math.random() * 6) + 1;
      safety++;
    }
    usedRolls.add(r);
    return r;
  };

  const combinedSeats: OnlineGameSeat[] = humanSeats.map((s) => ({
    ...s,
    roll: uniqueRoll(),
  }));

  if (room.fillWithAi && combinedSeats.length < totalSlots) {
    const aiNeeded = totalSlots - combinedSeats.length;
    const aiNames = pickInitialAiNames(aiNeeded);
    for (let i = 0; i < aiNeeded; i++) {
      const crew = pickNextFreeCrew(combinedSeats);
      const side = pickNextOpenSide(combinedSeats);
      const occupants = combinedSeats.filter((s) => s.side === side);
      const std = START_SQUARE[side].Pimp;
      const startCoord =
        occupants.filter((o) => o.startCoord === std).length < 2
          ? std
          : (COORDS.find((c) => occupants.filter((o) => o.startCoord === c).length < 2) ?? std);
      combinedSeats.push({
        seatIndex: combinedSeats.length,
        uid: room.hostUid,
        displayName: aiNames[i] ?? `AI ${i + 1}`,
        isCpu: true,
        ready: true,
        crewTheme: crew,
        side,
        startCoord,
        roll: Math.floor(Math.random() * 6) + 1,
      });
    }
  }

  // Sort highest roll first so turn order is randomized cleanly
  combinedSeats.sort((a, b) => (b.roll ?? 1) - (a.roll ?? 1));

  // Normalize crew themes & sides cleanly
  const usedCrews = new Set<CrewTheme>();
  const sideCounts: Record<Side, number> = { North: 0, East: 0, South: 0, West: 0 };
  const finalSeats: OnlineGameSeat[] = combinedSeats.map((s, idx) => {
    let crew: CrewTheme = s.crewTheme && !usedCrews.has(s.crewTheme)
      ? s.crewTheme
      : (CREW_THEMES.find((t) => !usedCrews.has(t)) ?? CREW_THEMES[idx % CREW_THEMES.length]);
    usedCrews.add(crew);

    let side: Side = s.side && sideCounts[s.side] < 2
      ? s.side
      : (SIDES.find((sd) => sideCounts[sd] < 2) ?? 'North');
    sideCounts[side]++;

    const startCoord = s.startCoord ?? START_SQUARE[side].Pimp;
    return {
      ...s,
      seatIndex: idx,
      playerId: idx,
      crewTheme: crew,
      side,
      startCoord,
      roll: s.roll ?? 1,
    };
  });

  const draftSlots: DraftSlot[] = finalSeats.map((s) => ({
    isCpu: s.isCpu,
    displayName: s.displayName,
    roll: s.roll ?? 1,
    crewTheme: s.crewTheme ?? 'East',
    side: s.side ?? 'East',
    startCoord: s.startCoord ?? START_SQUARE[s.side ?? 'East'].Pimp,
  }));

  const newGame = createInitialGameFromDraft(draftSlots);
  const deckEdition = getMysteryDeckEdition(newGame.mysteryDeckId);
  const sanitizedGame = sanitizeGameForFirestore(newGame);
  const firstSeat = finalSeats[newGame.turnIndex] ?? finalSeats[0];
  const firstTurnUid = firstSeat.isCpu ? room.hostUid : firstSeat.uid;
  const nextSeq = room.stateSeq + 1;
  const ev: OnlineGameEvent = {
    seq: (room.lastEvent?.seq ?? 0) + 1,
    actorUid: hostUser.uid,
    actorName: room.hostName,
    message: `Match started (Mystery Deck #${deckEdition.id})! ${firstSeat.displayName} goes first.`,
    nextTurnUid: firstTurnUid,
    nextTurnName: firstSeat.displayName,
    round: newGame.round,
    turn: newGame.turn,
    atMs: Date.now(),
  };

  try {
    await updateDoc(doc(db, 'games', room.roomId), {
      status: 'active',
      seats: stripUndefinedDeep(finalSeats),
      turnUid: firstTurnUid,
      turnPlayerId: newGame.turnIndex,
      round: newGame.round,
      turn: newGame.turn,
      stateSeq: nextSeq,
      gameState: sanitizedGame,
      lastEvent: ev,
      updatedAt: serverTimestamp(),
    });
    return {
      ...room,
      status: 'active',
      seats: finalSeats,
      turnUid: firstTurnUid,
      turnPlayerId: newGame.turnIndex,
      round: newGame.round,
      turn: newGame.turn,
      stateSeq: nextSeq,
      gameState: sanitizedGame,
      lastEvent: ev,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function getTurnUidForGame(room: OnlineGameRoom, game: GameState): string {
  const active = game.players[game.turnIndex];
  if (!active) return room.hostUid;
  if (active.isCpu) return room.hostUid;
  const matchedSeat =
    room.seats.find((s) => s.playerId === active.id) ?? room.seats[active.id];
  return matchedSeat?.uid || room.hostUid;
}

export async function syncOnlineGameState(params: {
  room: OnlineGameRoom;
  nextGame: GameState;
  actorUser: User;
  eventMessage: string;
}): Promise<OnlineGameRoom> {
  const { room, nextGame, actorUser, eventMessage } = params;
  const path = `games/${room.roomId}`;
  const sanitized = sanitizeGameForFirestore(nextGame);
  const nextTurnPlayer = sanitized.players[sanitized.turnIndex];
  const nextTurnUid = getTurnUidForGame(room, sanitized);
  const nextTurnName = nextTurnPlayer?.name ?? 'Player';
  const nextSeq = room.stateSeq + 1;
  const nextStatus: OnlineRoomStatus =
    sanitized.phase === 'GAME_OVER' ? 'finished' : 'active';
  const actorSeat = room.seats.find((s) => s.uid === actorUser.uid && !s.isCpu);
  const actorName =
    actorSeat?.displayName ?? getSafeUserDisplayName(actorUser);

  const ev: OnlineGameEvent = {
    seq: (room.lastEvent?.seq ?? 0) + 1,
    actorUid: actorUser.uid,
    actorName: actorName.slice(0, 55),
    message: eventMessage.slice(0, 220) || `${actorName} updated the board.`,
    nextTurnUid,
    nextTurnName: nextTurnName.slice(0, 55),
    round: sanitized.round,
    turn: sanitized.turn,
    atMs: Date.now(),
  };

  try {
    await updateDoc(doc(db, 'games', room.roomId), {
      status: nextStatus,
      turnUid: nextTurnUid,
      turnPlayerId: sanitized.turnIndex,
      round: sanitized.round,
      turn: sanitized.turn,
      stateSeq: nextSeq,
      gameState: sanitized,
      lastEvent: ev,
      updatedAt: serverTimestamp(),
    });
    return {
      ...room,
      status: nextStatus,
      turnUid: nextTurnUid,
      turnPlayerId: sanitized.turnIndex,
      round: sanitized.round,
      turn: sanitized.turn,
      stateSeq: nextSeq,
      gameState: sanitized,
      lastEvent: ev,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOnlineRoom(roomId: string): Promise<void> {
  const path = `games/${roomId}`;
  try {
    await deleteDoc(doc(db, 'games', roomId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToOnlineRoom(
  roomId: string,
  onRoom: (room: OnlineGameRoom | null) => void,
  onError?: (err: Error) => void,
): () => void {
  const path = `games/${roomId}`;
  return onSnapshot(
    doc(db, 'games', roomId),
    (snap) => {
      onRoom(snap.exists() ? (snap.data() as OnlineGameRoom) : null);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export function subscribeToMyOnlineRooms(
  uid: string,
  onRooms: (rooms: OnlineGameRoom[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const path = 'games';
  const q = query(
    collection(db, 'games'),
    where('participantUids', 'array-contains', uid),
    limit(25),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as OnlineGameRoom);
      list.sort((a, b) => {
        const at = a.lastEvent?.atMs ?? 0;
        const bt = b.lastEvent?.atMs ?? 0;
        return bt - at;
      });
      onRooms(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function hostStartOnlineMatchWithDraft(
  room: OnlineGameRoom,
  hostUser: User,
  slots: DraftSlot[],
): Promise<OnlineGameRoom> {
  const path = `games/${room.roomId}`;
  if (room.hostUid !== hostUser.uid) {
    throw new Error('Only the host can start the match.');
  }
  const finalSeats: OnlineGameSeat[] = slots.map((slot, idx) => {
    const matched =
      room.seats.find(
        (s) =>
          (slot.seatIndex !== undefined && s.seatIndex === slot.seatIndex) &&
          (slot.uid !== undefined ? s.uid === slot.uid : true),
      ) ??
      room.seats.find((s) => !slot.isCpu && slot.uid !== undefined && s.uid === slot.uid);
    return {
      seatIndex: idx,
      uid: slot.isCpu ? room.hostUid : (matched?.uid ?? slot.uid ?? room.hostUid),
      displayName: slot.displayName,
      isCpu: slot.isCpu,
      ready: true,
      crewTheme: slot.crewTheme,
      side: slot.side,
      startCoord: slot.startCoord,
      roll: slot.roll,
      playerId: idx,
    };
  });

  const newGame = createInitialGameFromDraft(slots);
  const deckEdition = getMysteryDeckEdition(newGame.mysteryDeckId);
  const sanitizedGame = sanitizeGameForFirestore(newGame);
  const firstPlayer = newGame.players[newGame.turnIndex] ?? newGame.players[0];
  const firstSeat = finalSeats.find((s) => s.playerId === firstPlayer.id) ?? finalSeats[0];
  const firstTurnUid = firstSeat?.isCpu ? room.hostUid : (firstSeat?.uid ?? room.hostUid);
  const nextSeq = room.stateSeq + 1;
  const ev: OnlineGameEvent = {
    seq: (room.lastEvent?.seq ?? 0) + 1,
    actorUid: hostUser.uid,
    actorName: room.hostName,
    message: `Match started (Mystery Deck #${deckEdition.id})! ${firstPlayer.name} goes first.`,
    nextTurnUid: firstTurnUid,
    nextTurnName: firstPlayer.name,
    round: newGame.round,
    turn: newGame.turn,
    atMs: Date.now(),
  };

  try {
    await updateDoc(doc(db, 'games', room.roomId), {
      status: 'active',
      seats: stripUndefinedDeep(finalSeats),
      turnUid: firstTurnUid,
      turnPlayerId: newGame.turnIndex,
      round: newGame.round,
      turn: newGame.turn,
      stateSeq: nextSeq,
      gameState: sanitizedGame,
      lastEvent: ev,
      updatedAt: serverTimestamp(),
    });
    return {
      ...room,
      status: 'active',
      seats: finalSeats,
      turnUid: firstTurnUid,
      turnPlayerId: newGame.turnIndex,
      round: newGame.round,
      turn: newGame.turn,
      stateSeq: nextSeq,
      gameState: sanitizedGame,
      lastEvent: ev,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

