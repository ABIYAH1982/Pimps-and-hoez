import type { GameState } from './types';

export const LEGACY_SAVE_GAME_KEY = 'pimps_and_hoes_savegame_v1';
export const SAVE_SLOT_NUMBERS = [1, 2, 3] as const;
export type SaveSlotNumber = (typeof SAVE_SLOT_NUMBERS)[number];

function slotStorageKey(slot: SaveSlotNumber): string {
  return `pimps_and_hoes_save_slot_${slot}_v1`;
}

export interface SavedGameMeta {
  slot: SaveSlotNumber;
  slotName: string;
  savedAt: number;
  round: number;
  turn: number;
  activePlayerName: string;
  activePlayerColor: string;
  activePlayerSide: string;
  deckCount: number;
  playerCount: number;
  humanPlayerName: string;
  dateStr: string;
  isAutoSave?: boolean;
}

export interface SaveGamePayload {
  version: number;
  slot: SaveSlotNumber;
  savedAt: number;
  game: GameState;
  aiCount: number;
  meta: SavedGameMeta;
}

export type SaveSlotsMetaMap = Record<SaveSlotNumber, SavedGameMeta | null>;

export function extractSaveMeta(
  game: GameState,
  slot: SaveSlotNumber,
  customSlotName?: string,
): SavedGameMeta {
  const active = game.players[game.turnIndex] ?? game.players[0];
  const human = game.players.find((p) => !p.isCpu) ?? game.players[0];
  const now = new Date();
  const dateStr = now.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const humanShort = (human?.name ?? 'You').replace(/\s*\([^)]*\)\s*$/, '').trim() || 'You';
  const defaultName =
    humanShort.toLowerCase() !== 'you'
      ? `${humanShort} · Rd ${game.round}`
      : `Slot ${slot} · Rd ${game.round}`;
  const slotName = (customSlotName ?? '').trim() || defaultName;

  return {
    slot,
    slotName,
    savedAt: now.getTime(),
    round: game.round,
    turn: game.turn,
    activePlayerName: active?.name ?? 'Player',
    activePlayerColor: active?.color ?? '#f5b942',
    activePlayerSide: active?.homeSide ?? 'East',
    deckCount: game.deck?.length ?? 0,
    playerCount: game.players.length,
    humanPlayerName: human?.name ?? 'You',
    dateStr,
  };
}

export function sanitizeGameForSave(game: GameState): GameState {
  // Deep clone to ensure clean serialization and avoid mutating live state
  const clone: GameState = JSON.parse(JSON.stringify(game));

  // If saved mid-animation, recover to an interactive phase so the player is never frozen
  if (clone.phase === 'ANIMATING') {
    clone.phase = clone.drawnCard ? 'NEED_MOVE' : 'NEED_DRAW';
  }

  // Pending modal contains click handlers that cannot be JSON serialized;
  // clear modal and recover phase safely.
  if (clone.modal) {
    clone.modal = null;
    if (clone.phase === 'AWAITING_CHOICE') {
      clone.phase = 'POST_MOVE';
    }
  }

  if (clone.phase === 'PLACING_FREE_HIT' && !clone.placingFreeHit) {
    clone.phase = 'POST_MOVE';
  }

  return clone;
}

function repairLoadedPayload(rawPayload: unknown, slot: SaveSlotNumber): SaveGamePayload | null {
  if (!rawPayload || typeof rawPayload !== 'object') return null;
  const parsed = rawPayload as Partial<SaveGamePayload>;
  if (
    !parsed.game ||
    !Array.isArray(parsed.game.players) ||
    !Array.isArray(parsed.game.pieces)
  ) {
    return null;
  }

  // Deduplicate any jobs in saved state so legacy saves with duplicates are repaired
  for (const p of parsed.game.players) {
    if (p.sideJobs) {
      for (const s of ['North', 'East', 'South', 'West'] as const) {
        const list = p.sideJobs[s];
        if (Array.isArray(list) && list.length > 1) {
          const seen = new Set<string>();
          p.sideJobs[s] = list.filter((j) => {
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
    typeof parsed.game.mysteryDeckId !== 'number' ||
    !Number.isFinite(parsed.game.mysteryDeckId) ||
    parsed.game.mysteryDeckId < 1 ||
    parsed.game.mysteryDeckId > 10
  ) {
    parsed.game.mysteryDeckId = 1;
  }

  const aiCount =
    typeof parsed.aiCount === 'number'
      ? parsed.aiCount
      : Math.max(1, parsed.game.players.filter((p) => p.isCpu).length);

  const meta: SavedGameMeta = parsed.meta
    ? {
        ...parsed.meta,
        slot,
        slotName: parsed.meta.slotName?.trim() || `Slot ${slot}`,
      }
    : extractSaveMeta(parsed.game, slot, `Slot ${slot}`);

  return {
    version: parsed.version ?? 2,
    slot,
    savedAt: parsed.savedAt ?? meta.savedAt ?? Date.now(),
    game: sanitizeGameForSave(parsed.game),
    aiCount,
    meta,
  };
}

export const AUTO_SAVE_STORAGE_KEY = 'pimps_and_hoes_autosave_slot_v1';
const AUTO_SAVE_SLOT_NUM_KEY = 'pimps_and_hoes_autosave_slot_num_v1';

function readRawSlot(slot: SaveSlotNumber): SaveGamePayload | null {
  try {
    const raw = localStorage.getItem(slotStorageKey(slot));
    if (!raw) return null;
    return repairLoadedPayload(JSON.parse(raw), slot);
  } catch {
    return null;
  }
}

function getAutoSaveSlotNumber(): SaveSlotNumber | null {
  try {
    const raw = localStorage.getItem(AUTO_SAVE_SLOT_NUM_KEY);
    if (raw === '1' || raw === '2' || raw === '3') {
      return Number(raw) as SaveSlotNumber;
    }
  } catch {
    // ignore
  }
  // Fallback: detect any slot currently flagged as auto-save
  for (const slot of SAVE_SLOT_NUMBERS) {
    const existing = readRawSlot(slot);
    if (existing?.meta?.isAutoSave) return slot;
  }
  return null;
}

function setAutoSaveSlotNumber(slot: SaveSlotNumber | null): void {
  try {
    if (slot === null) localStorage.removeItem(AUTO_SAVE_SLOT_NUM_KEY);
    else localStorage.setItem(AUTO_SAVE_SLOT_NUM_KEY, String(slot));
  } catch {
    // ignore
  }
}

function pickAutoSaveTargetSlot(): SaveSlotNumber | null {
  const designated = getAutoSaveSlotNumber();
  if (designated !== null) {
    const existing = readRawSlot(designated);
    if (!existing || existing.meta?.isAutoSave) {
      return designated;
    }
  }
  for (const slot of SAVE_SLOT_NUMBERS) {
    if (!localStorage.getItem(slotStorageKey(slot))) {
      return slot;
    }
  }
  return null;
}

/** One-time safe migration of old single-slot save and legacy separate auto-save into Slots 1-3. */
function migrateLegacySaveIfNeeded(): void {
  try {
    const legacyRaw = localStorage.getItem(LEGACY_SAVE_GAME_KEY);
    if (legacyRaw) {
      const slot1Key = slotStorageKey(1);
      if (!localStorage.getItem(slot1Key)) {
        const parsed = JSON.parse(legacyRaw);
        const repaired = repairLoadedPayload(parsed, 1);
        if (repaired) {
          repaired.meta.slotName = repaired.meta.slotName || 'Saved Game 1';
          repaired.meta.isAutoSave = false;
          localStorage.setItem(slot1Key, JSON.stringify(repaired));
        }
      }
      localStorage.removeItem(LEGACY_SAVE_GAME_KEY);
    }

    const legacyAutoRaw = localStorage.getItem(AUTO_SAVE_STORAGE_KEY);
    if (legacyAutoRaw) {
      const targetSlot = pickAutoSaveTargetSlot();
      if (targetSlot !== null) {
        const parsed = JSON.parse(legacyAutoRaw);
        const repaired = repairLoadedPayload(parsed, targetSlot);
        if (repaired) {
          repaired.slot = targetSlot;
          repaired.meta.slot = targetSlot;
          repaired.meta.isAutoSave = true;
          repaired.meta.slotName = repaired.meta.slotName || `Auto-Save · Rd ${repaired.game.round}`;
          localStorage.setItem(slotStorageKey(targetSlot), JSON.stringify(repaired));
          setAutoSaveSlotNumber(targetSlot);
          localStorage.removeItem(AUTO_SAVE_STORAGE_KEY);
        }
      }
    }
  } catch {
    // ignore migration errors
  }
}

export function saveGameToSlot(
  slot: SaveSlotNumber,
  game: GameState,
  aiCount: number,
  slotName?: string,
): SavedGameMeta | null {
  try {
    migrateLegacySaveIfNeeded();
    const sanitized = sanitizeGameForSave(game);
    const meta = extractSaveMeta(game, slot, slotName);
    meta.isAutoSave = false;
    const payload: SaveGamePayload = {
      version: 2,
      slot,
      savedAt: meta.savedAt,
      game: sanitized,
      aiCount,
      meta,
    };
    localStorage.setItem(slotStorageKey(slot), JSON.stringify(payload));
    if (getAutoSaveSlotNumber() === slot) {
      setAutoSaveSlotNumber(null);
    }
    return meta;
  } catch (err) {
    console.error(`Failed to save game to slot ${slot}`, err);
    return null;
  }
}

export function loadGameFromSlot(slot: SaveSlotNumber): SaveGamePayload | null {
  try {
    migrateLegacySaveIfNeeded();
    return readRawSlot(slot);
  } catch (err) {
    console.error(`Failed to load game from slot ${slot}`, err);
    return null;
  }
}

export function saveAutoSaveGame(
  game: GameState,
  aiCount: number,
): SavedGameMeta | null {
  try {
    migrateLegacySaveIfNeeded();
    const sanitized = sanitizeGameForSave(game);
    const targetSlot = pickAutoSaveTargetSlot();
    const slotForMeta: SaveSlotNumber = targetSlot ?? 1;
    const meta = extractSaveMeta(game, slotForMeta, `Auto-Save · Rd ${game.round}`);
    meta.isAutoSave = true;
    const payload: SaveGamePayload = {
      version: 2,
      slot: slotForMeta,
      savedAt: meta.savedAt,
      game: sanitized,
      aiCount,
      meta,
    };
    if (targetSlot !== null) {
      localStorage.setItem(slotStorageKey(targetSlot), JSON.stringify(payload));
      setAutoSaveSlotNumber(targetSlot);
      localStorage.removeItem(AUTO_SAVE_STORAGE_KEY);
    } else {
      // All 3 slots hold manual saves; keep fallback auto-save without overwriting manual data
      localStorage.setItem(AUTO_SAVE_STORAGE_KEY, JSON.stringify(payload));
    }
    return meta;
  } catch (err) {
    console.error('Failed to auto-save game', err);
    return null;
  }
}

export function loadAutoSaveGame(): SaveGamePayload | null {
  try {
    migrateLegacySaveIfNeeded();
    const slot = getAutoSaveSlotNumber();
    if (slot !== null) {
      const fromSlot = readRawSlot(slot);
      if (fromSlot?.meta?.isAutoSave) return fromSlot;
    }
    const raw = localStorage.getItem(AUTO_SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const repaired = repairLoadedPayload(parsed, 1);
    if (repaired) repaired.meta.isAutoSave = true;
    return repaired;
  } catch (err) {
    console.error('Failed to load auto-save game', err);
    return null;
  }
}

export function getAutoSaveMeta(): SavedGameMeta | null {
  try {
    const p = loadAutoSaveGame();
    return p ? p.meta : null;
  } catch {
    return null;
  }
}

export function loadLatestSavedGame(): SaveGamePayload | null {
  migrateLegacySaveIfNeeded();
  let best: SaveGamePayload | null = loadAutoSaveGame();
  for (const slot of SAVE_SLOT_NUMBERS) {
    const p = loadGameFromSlot(slot);
    if (p && (!best || p.savedAt > best.savedAt)) {
      best = p;
    }
  }
  return best;
}

export function deleteSaveSlot(slot: SaveSlotNumber): void {
  try {
    localStorage.removeItem(slotStorageKey(slot));
    if (getAutoSaveSlotNumber() === slot) {
      setAutoSaveSlotNumber(null);
    }
  } catch {
    // ignore
  }
}

export function getAllSavedSlotMetas(): SaveSlotsMetaMap {
  migrateLegacySaveIfNeeded();
  const result: SaveSlotsMetaMap = { 1: null, 2: null, 3: null };
  for (const slot of SAVE_SLOT_NUMBERS) {
    try {
      const raw = localStorage.getItem(slotStorageKey(slot));
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const repaired = repairLoadedPayload(parsed, slot);
      if (repaired) {
        result[slot] = repaired.meta;
      }
    } catch {
      result[slot] = null;
    }
  }
  return result;
}

export function getLatestSavedSlotMeta(metas: SaveSlotsMetaMap): SavedGameMeta | null {
  let best: SavedGameMeta | null = getAutoSaveMeta();
  for (const slot of SAVE_SLOT_NUMBERS) {
    const m = metas[slot];
    if (m && (!best || m.savedAt > best.savedAt)) {
      best = m;
    }
  }
  return best;
}

export function countSavedSlots(metas: SaveSlotsMetaMap): number {
  return SAVE_SLOT_NUMBERS.reduce((acc, s) => acc + (metas[s] ? 1 : 0), 0);
}

