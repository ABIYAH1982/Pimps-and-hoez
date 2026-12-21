import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Dices, MapPin, Play, Sparkles, X } from 'lucide-react';
import {
  COORDS,
  SIDE_ACCENT,
  SIDES,
  START_SQUARE,
  getBuyCost,
} from '../game/config';
import { Dice3D } from './Dice3D';
import { generateTenCharacterNames } from '../game/customization';
import { pickAiNameForCrew, pickInitialAiNames } from '../game/names';
import { CREW_THEMES, CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import { sfx } from '../game/sound';
import type { Coord, CrewTheme, DraftSlot, Side } from '../game/types';
import type { SavedGameMeta } from '../game/saveGame';
import type { OnlineGameSeat } from '../game/multiplayer';

interface NewGameDraftModalProps {
  initialAiCount: number;
  canClose: boolean;
  savedGameMeta?: SavedGameMeta | null;
  savedSlotCount?: number;
  onResumeSavedGame?: () => void;
  onAiCountChange: (count: number) => void;
  onCancel: () => void;
  onComplete: (slots: DraftSlot[]) => void;
  onlineSeats?: OnlineGameSeat[] | null;
}

interface RollerEntry {
  key: string;
  isCpu: boolean;
  displayName: string;
  rolls: number[];
  roll: number;
  crewTheme: CrewTheme | null;
  side: Side | null;
  startCoord: Coord | null;
  uid?: string;
  seatIndex?: number;
}

type ModalStage = 'ROLL' | 'DRAFT' | 'READY';
type HumanSubStep = 'pick_pimp' | 'pick_side' | 'place_piece';

const PIMP_DISPLAY_ORDER: CrewTheme[] = CREW_THEMES;

function buildInitialRollers(aiCount: number): RollerEntry[] {
  const clamped = Math.max(1, Math.min(7, aiCount));
  const aiNames = pickInitialAiNames(clamped);
  const list: RollerEntry[] = [
    {
      key: 'human',
      isCpu: false,
      displayName: 'You',
      rolls: [],
      roll: 0,
      crewTheme: null,
      side: null,
      startCoord: null,
    },
  ];
  for (let i = 0; i < clamped; i++) {
    list.push({
      key: `ai-${i}`,
      isCpu: true,
      displayName: aiNames[i] ?? `AI ${i + 1}`,
      rolls: [],
      roll: 0,
      crewTheme: null,
      side: null,
      startCoord: null,
    });
  }
  return list;
}

function compareRollTuples(a: RollerEntry, b: RollerEntry): number {
  const len = Math.max(a.rolls.length, b.rolls.length);
  for (let i = 0; i < len; i++) {
    const av = a.rolls[i] ?? 0;
    const bv = b.rolls[i] ?? 0;
    if (bv !== av) return bv - av;
  }
  return 0;
}

interface TieGroupInfo {
  keys: Set<string>;
  names: string[];
  startRank: number;
  endRank: number;
}

/** Find the highest-placed group of 2+ players who share the exact same roll history. */
function findFirstTieGroup(entries: RollerEntry[]): TieGroupInfo | null {
  if (entries.length === 0 || entries.some((e) => e.rolls.length === 0)) return null;
  const sorted = [...entries].sort(compareRollTuples);
  let i = 0;
  while (i < sorted.length) {
    let j = i + 1;
    while (j < sorted.length && compareRollTuples(sorted[i], sorted[j]) === 0) {
      j++;
    }
    if (j - i >= 2) {
      const tied = sorted.slice(i, j);
      return {
        keys: new Set(tied.map((t) => t.key)),
        names: tied.map((t) => t.displayName),
        startRank: i + 1,
        endRank: j,
      };
    }
    i = j;
  }
  return null;
}

/** Compute each entry's display rank (1-based; tied players share the same rank). */
function computeRanks(entries: RollerEntry[]): Map<string, number> {
  const ranks = new Map<string, number>();
  const sorted = [...entries].sort(compareRollTuples);
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && compareRollTuples(sorted[i - 1], sorted[i]) === 0) {
      ranks.set(sorted[i].key, ranks.get(sorted[i - 1].key) ?? i + 1);
    } else {
      ranks.set(sorted[i].key, i + 1);
    }
  }
  return ranks;
}

function formatPlaceRange(startRank: number, endRank: number): string {
  if (startRank === endRank) return ordinal(startRank);
  return `${ordinal(startRank)} & ${ordinal(endRank)}`;
}

function ordinal(rank: number): string {
  if (rank === 1) return '1st';
  if (rank === 2) return '2nd';
  if (rank === 3) return '3rd';
  return `${rank}th`;
}

function randDie(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export function NewGameDraftModal({
  initialAiCount,
  canClose,
  savedGameMeta,
  savedSlotCount = 0,
  onResumeSavedGame,
  onAiCountChange,
  onCancel,
  onComplete,
  onlineSeats,
}: NewGameDraftModalProps) {
  const [aiCount, setAiCount] = useState(initialAiCount);
  const [stage, setStage] = useState<ModalStage>('ROLL');
  const [entries, setEntries] = useState<RollerEntry[]>(() => {
    if (onlineSeats && onlineSeats.length > 0) {
      return onlineSeats.map((seat) => ({
        key: `${seat.uid}-${seat.seatIndex}`,
        isCpu: seat.isCpu,
        displayName: seat.displayName,
        rolls: [],
        roll: 0,
        crewTheme: null,
        side: null,
        startCoord: null,
        uid: seat.uid,
        seatIndex: seat.seatIndex,
      }));
    }
    return buildInitialRollers(initialAiCount);
  });
  const [isRolling, setIsRolling] = useState(false);
  const [rollingKeys, setRollingKeys] = useState<Set<string>>(() => new Set());
  const [hasRolled, setHasRolled] = useState(false);

  const [draftCursor, setDraftCursor] = useState(0);
  const [humanSubStep, setHumanSubStep] = useState<HumanSubStep>('pick_pimp');
  const [namingPimpTheme, setNamingPimpTheme] = useState<CrewTheme | null>(null);
  const [pimpNameInput, setPimpNameInput] = useState('');
  const [pimpNameSuggestions, setPimpNameSuggestions] = useState<string[]>([]);
  const [pendingPimp, setPendingPimp] = useState<CrewTheme | null>(null);
  const [pendingSide, setPendingSide] = useState<Side | null>(null);
  const [pendingCoord, setPendingCoord] = useState<Coord | null>(null);
  const [aiStatusText, setAiStatusText] = useState<string | null>(null);
  const [kbViewport, setKbViewport] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };
  useEffect(() => clearAllTimers, []);

  // Track mobile virtual keyboard height via visualViewport so Name Your Pimp stays centered above the keyboard
  useEffect(() => {
    if (!namingPimpTheme || typeof window === 'undefined' || !window.visualViewport) {
      setKbViewport(null);
      return;
    }
    const vv = window.visualViewport;
    const sync = () => {
      setKbViewport({
        top: Math.max(0, Math.round(vv.offsetTop)),
        left: Math.max(0, Math.round(vv.offsetLeft)),
        width: Math.round(vv.width),
        height: Math.round(vv.height),
      });
    };
    sync();
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
    };
  }, [namingPimpTheme]);

  const activeTieGroup = useMemo(
    () => (hasRolled ? findFirstTieGroup(entries) : null),
    [entries, hasRolled],
  );
  const tieMessage = useMemo(() => {
    if (!hasRolled || isRolling || !activeTieGroup) return null;
    const rangeLabel = formatPlaceRange(activeTieGroup.startRank, activeTieGroup.endRank);
    return `Tie for ${rangeLabel}: only ${activeTieGroup.names.join(' & ')} reroll against each other!`;
  }, [hasRolled, isRolling, activeTieGroup]);
  const entryRanks = useMemo(
    () => (hasRolled ? computeRanks(entries) : new Map<string, number>()),
    [entries, hasRolled],
  );
  const orderResolved = hasRolled && !activeTieGroup;

  const handleChangeAiCount = (next: number) => {
    if (hasRolled || isRolling) return;
    clearAllTimers();
    setAiCount(next);
    onAiCountChange(next);
    setEntries(buildInitialRollers(next));
    setIsRolling(false);
    setRollingKeys(new Set());
    setHasRolled(false);
    setStage('ROLL');
  };

  /** Roll either all players (initial roll) OR strictly the tied players in a tie-breaker. */
  const performRoll = (targetKeys: Set<string>, isTieBreaker: boolean) => {
    if (isRolling || targetKeys.size === 0) return;
    clearAllTimers();
    setIsRolling(true);
    setRollingKeys(targetKeys);
    sfx.diceRoll();

    let ticks = 0;
    const tumble = () => {
      ticks++;
      setEntries((prev) =>
        prev.map((e) => (targetKeys.has(e.key) ? { ...e, roll: randDie() } : e)),
      );
      if (ticks < 6) {
        timersRef.current.push(window.setTimeout(tumble, 95));
      } else {
        finalizeRoll();
      }
    };

    const finalizeRoll = () => {
      setEntries((prev) => {
        const updated = prev.map((e) => {
          if (!targetKeys.has(e.key)) return e;
          const finalDie = randDie();
          return {
            ...e,
            roll: finalDie,
            rolls: isTieBreaker ? [...e.rolls, finalDie] : [finalDie],
          };
        });
        updated.sort(compareRollTuples);
        return updated;
      });
      setIsRolling(false);
      setRollingKeys(new Set());
      setHasRolled(true);
    };

    tumble();
  };

  const handleInitialRoll = () => {
    if (hasRolled) return;
    performRoll(new Set(entries.map((e) => e.key)), false);
  };

  const handleTieBreakRoll = () => {
    if (!activeTieGroup) return;
    performRoll(new Set(activeTieGroup.keys), true);
  };

  const startDraftPhase = () => {
    setDraftCursor(0);
    setHumanSubStep('pick_pimp');
    setPendingPimp(null);
    setPendingSide(null);
    setPendingCoord(null);
    setAiStatusText(null);
    setStage('DRAFT');
  };

  const currentDrafter = stage === 'DRAFT' ? entries[draftCursor] ?? null : null;

  const takenPimps = useMemo(() => {
    const map = new Map<CrewTheme, string>();
    for (const e of entries) {
      if (e.crewTheme) map.set(e.crewTheme, e.displayName);
    }
    return map;
  }, [entries]);

  const sideOccupants = useMemo(() => {
    const map = new Map<Side, RollerEntry[]>();
    for (const s of SIDES) map.set(s, []);
    for (const e of entries) {
      if (e.side) {
        map.get(e.side)?.push(e);
      }
    }
    return map;
  }, [entries]);

  // Auto-draft for AI turns in rolled dice order
  useEffect(() => {
    if (stage !== 'DRAFT') return;
    if (!currentDrafter) {
      if (draftCursor >= entries.length && entries.length > 0) {
        setStage('READY');
      }
      return;
    }
    if (!currentDrafter.isCpu) return;

    // Phase B: AI just picked -> pause briefly to show pick, then advance
    if (currentDrafter.crewTheme && currentDrafter.side && currentDrafter.startCoord) {
      const tAdvance = window.setTimeout(() => {
        setAiStatusText(null);
        if (draftCursor + 1 >= entries.length) {
          setStage('READY');
        } else {
          setDraftCursor((c) => c + 1);
        }
      }, 900);
      return () => window.clearTimeout(tAdvance);
    }

    // Phase A: AI chooses a random remaining Pimp and any side with fewer than 2 players
    const freePimps = PIMP_DISPLAY_ORDER.filter((t) => !takenPimps.has(t));
    const openSides = SIDES.filter((s) => (sideOccupants.get(s)?.length ?? 0) < 2);
    const pickPimp = freePimps[Math.floor(Math.random() * freePimps.length)] ?? freePimps[0];
    const pickSide = openSides[Math.floor(Math.random() * openSides.length)] ?? openSides[0];
    if (!pickPimp || !pickSide) {
      setStage('READY');
      return;
    }
    const occupantsOnSide = sideOccupants.get(pickSide) ?? [];
    const stdCoord = START_SQUARE[pickSide].Pimp;
    const stdCount = occupantsOnSide.filter((o) => o.startCoord === stdCoord).length;
    const pickCoord =
      stdCount < 2
        ? stdCoord
        : (COORDS.find((c) => occupantsOnSide.filter((o) => o.startCoord === c).length < 2) ?? stdCoord);
    const pimpLabel = CREW_THEME_META[pickPimp]?.label ?? pickPimp;
    const usedOtherNames = new Set(
      entries.filter((_, i) => i !== draftCursor).map((e) => e.displayName),
    );
    const assignedName = pickAiNameForCrew(pickPimp, currentDrafter.displayName, usedOtherNames);

    setAiStatusText(`${currentDrafter.displayName} is picking a Pimp & side…`);

    const tPick = window.setTimeout(() => {
      sfx.move();
      const nameChangedNote =
        assignedName !== currentDrafter.displayName ? ` (${assignedName})` : '';
      setAiStatusText(
        `${currentDrafter.displayName} grabbed ${pimpLabel}${nameChangedNote} on ${pickSide} ${pickCoord}!`,
      );
      setEntries((prev) =>
        prev.map((e, idx) =>
          idx === draftCursor
            ? {
                ...e,
                displayName: assignedName,
                crewTheme: pickPimp,
                side: pickSide,
                startCoord: pickCoord,
              }
            : e,
        ),
      );
    }, 620);

    return () => {
      window.clearTimeout(tPick);
    };
  }, [stage, currentDrafter, draftCursor, entries, takenPimps, sideOccupants]);

  const handleSelectPimp = (theme: CrewTheme) => {
    if (takenPimps.has(theme)) return;
    sfx.draw();
    const suggestions = generateTenCharacterNames('Pimp', theme);
    const existingHumanName = currentDrafter?.displayName;
    setNamingPimpTheme(theme);
    setPimpNameSuggestions(suggestions);
    setPimpNameInput(existingHumanName && existingHumanName !== 'You' ? existingHumanName : '');
  };

  const handleRollPimpPopupName = () => {
    if (!namingPimpTheme) return;
    sfx.draw();
    const fresh = generateTenCharacterNames('Pimp', namingPimpTheme);
    setPimpNameSuggestions(fresh);
    setPimpNameInput(fresh[0] ?? 'Big Boss');
  };

  const handleConfirmPimpName = (chosenName?: string) => {
    if (!namingPimpTheme) return;
    const raw = (chosenName !== undefined ? chosenName : pimpNameInput).trim();
    const finalName = raw || currentDrafter?.displayName || 'You';
    sfx.upgrade();
    const targetKey = currentDrafter?.key;
    setEntries((prev) =>
      prev.map((e) => (e.key === targetKey ? { ...e, displayName: finalName } : e)),
    );
    setPendingPimp(namingPimpTheme);
    setNamingPimpTheme(null);
    setHumanSubStep('pick_side');
  };

  const handleSelectSide = (side: Side) => {
    const occupants = sideOccupants.get(side) ?? [];
    if (occupants.length >= 2) return;
    sfx.draw();
    setPendingSide(side);
    const stdCoord = START_SQUARE[side].Pimp;
    const stdCount = occupants.filter((o) => o.startCoord === stdCoord).length;
    const defaultCoord =
      stdCount < 2
        ? stdCoord
        : (COORDS.find((c) => occupants.filter((o) => o.startCoord === c).length < 2) ?? stdCoord);
    setPendingCoord(defaultCoord);
    setHumanSubStep('place_piece');
  };

  const handleConfirmHumanPlacement = () => {
    if (!currentDrafter || currentDrafter.isCpu || !pendingPimp || !pendingSide || !pendingCoord) {
      return;
    }
    sfx.upgrade();
    setEntries((prev) =>
      prev.map((e, idx) =>
        idx === draftCursor
          ? { ...e, crewTheme: pendingPimp, side: pendingSide, startCoord: pendingCoord }
          : e,
      ),
    );
    setPendingPimp(null);
    setPendingSide(null);
    setPendingCoord(null);
    setHumanSubStep('pick_pimp');

    if (draftCursor + 1 >= entries.length) {
      setStage('READY');
    } else {
      setDraftCursor((c) => c + 1);
    }
  };

  const handleFinishAndStart = () => {
    const slots: DraftSlot[] = entries.map((e) => ({
      isCpu: e.isCpu,
      displayName: e.displayName,
      roll: e.roll,
      crewTheme: e.crewTheme ?? 'East',
      side: e.side ?? 'East',
      startCoord: e.startCoord ?? START_SQUARE[e.side ?? 'East'].Pimp,
      ...(e.uid !== undefined ? { uid: e.uid } : {}),
      ...(e.seatIndex !== undefined ? { seatIndex: e.seatIndex } : {}),
    }));
    sfx.gain();
    onComplete(slots);
  };

  const pendingPimpMeta = pendingPimp ? CREW_THEME_META[pendingPimp] : null;
  const pendingPimpArt = pendingPimp ? getPieceArtwork(pendingPimp, 'Pimp') : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-2.5"
      role="dialog"
      aria-modal="true"
      aria-label="New Game Dice Roll and Pimp Draft"
    >
      <div className="flex max-h-[94vh] w-full max-w-[680px] flex-col overflow-hidden rounded-[16px] border border-[#f5b942]/60 bg-[#141722] shadow-2xl">
        {/* Header */}
        <div className="shrink-0 border-b border-[#2f3447] bg-[#191d2b] px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#f5b942]">
                <Dices className="h-3.5 w-3.5" />
                {stage === 'ROLL'
                  ? 'Step 1 of 3 · Turn Order'
                  : stage === 'DRAFT'
                    ? 'Step 2 of 3 · Pimp & Side Draft'
                    : 'Step 3 of 3 · Ready to Roll'}
              </div>
              <h2 className="font-display text-lg font-extrabold leading-tight text-white">
                {stage === 'ROLL'
                  ? 'Roll Dice to Go First'
                  : stage === 'DRAFT'
                    ? currentDrafter?.isCpu
                      ? `${currentDrafter.displayName} Is Drafting…`
                      : humanSubStep === 'pick_pimp'
                        ? 'Pick Your Pimp'
                        : humanSubStep === 'pick_side'
                          ? 'Pick Your Side of Town'
                          : `Place Your ${pendingPimpMeta?.label ?? 'Pimp'} on ${pendingSide}`
                    : 'Draft Locked In — Let’s Play!'}
              </h2>
            </div>
            {canClose && (
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close setup"
                className="shrink-0 rounded-[8px] border border-[#2f3447] bg-[#1f2330] p-1.5 text-[#f3f5fa] hover:border-[#f5b942]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Draft Order Bar when in DRAFT stage */}
          {stage === 'DRAFT' && (
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {entries.map((e, idx) => {
                const active = idx === draftCursor;
                const done = Boolean(e.crewTheme && e.side);
                const art = e.crewTheme ? getPieceArtwork(e.crewTheme, 'Pimp') : null;
                const meta = e.crewTheme ? CREW_THEME_META[e.crewTheme] : null;
                return (
                  <div
                    key={e.key}
                    className={`flex items-center gap-1.5 rounded-[8px] border px-2 py-1 text-[10.5px] ${
                      active
                        ? 'border-[#f5b942] bg-[#f5b942]/18 text-white'
                        : done
                          ? 'border-[#2ecc71]/55 bg-[#11151f] text-[#e2e8f0]'
                          : 'border-[#2f3447] bg-[#11151f] text-[#8e97b2]'
                    }`}
                  >
                    <span className="font-mono font-black text-[#f5b942]">{ordinal(idx + 1)}</span>
                    {art ? (
                      <img src={art} alt="" className="h-7 w-auto shrink-0 object-contain" />
                    ) : (
                      <span className="font-mono text-[10px] opacity-75">🎲{e.roll}</span>
                    )}
                    <div className="min-w-0 leading-tight">
                      <div className="truncate font-extrabold">{e.displayName}</div>
                      <div className="truncate text-[9.5px]" style={{ color: meta?.textColor }}>
                        {done ? `${meta?.shortLabel} · ${e.side} ${e.startCoord}` : active ? 'Picking…' : 'Waiting'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {/* ==================== STAGE 1: ROLL DICE ==================== */}
          {stage === 'ROLL' && (
            <div className="space-y-3">
              {!hasRolled && !(onlineSeats && onlineSeats.length > 0) && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#2f3447] bg-[#10131c] px-3 py-2">
                  <span className="text-xs font-bold text-[#d3d9eb]">Players in Game (Up to 8):</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <button
                        key={n}
                        type="button"
                        disabled={isRolling}
                        onClick={() => handleChangeAiCount(n)}
                        className={`min-h-[38px] rounded-[7px] border px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                          aiCount === n
                            ? 'border-[#f5b942] bg-[#f5b942]/20 text-[#fde047]'
                            : 'border-[#2f3447] bg-[#1b2030] text-[#98a0b8] hover:text-white'
                        }`}
                      >
                        {n} AI{n > 1 ? 's' : ''} ({n + 1}P)
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[12px] leading-snug text-[#98a0b8]">
                {!hasRolled ? (
                  <>
                    Everyone rolls once. Highest roll picks <strong className="text-white">first</strong> — if two players tie for a spot, <strong className="text-white">only those tied players</strong> reroll against each other.
                  </>
                ) : activeTieGroup ? (
                  <>
                    Non-tied players keep their spot. Only <strong className="text-[#fde047]">{activeTieGroup.names.join(' & ')}</strong> roll off for{' '}
                    <strong className="text-white">{formatPlaceRange(activeTieGroup.startRank, activeTieGroup.endRank)}</strong>.
                  </>
                ) : (
                  <>
                    Turn order is final! Next, each player picks in order from <strong className="text-white">1st</strong> to <strong className="text-white">{ordinal(entries.length)}</strong>.
                  </>
                )}
              </p>

              {/* Player dice rows */}
              <div className="space-y-2">
                {entries.map((e, idx) => {
                  const rank = entryRanks.get(e.key) ?? idx + 1;
                  const isInActiveTie = Boolean(activeTieGroup?.keys.has(e.key));
                  const isTiedAny =
                    hasRolled &&
                    entries.filter((other) => other.key !== e.key && compareRollTuples(other, e) === 0).length > 0;
                  const isLocked = hasRolled && !isTiedAny;
                  const isThisRolling = rollingKeys.has(e.key);

                  return (
                    <div
                      key={e.key}
                      className={`flex items-center justify-between gap-3 rounded-[12px] border px-3 py-2.5 transition-colors ${
                        isInActiveTie
                          ? 'border-[#f5b942] bg-[#2c2212]'
                          : orderResolved && idx === 0
                            ? 'border-[#f5b942] bg-[#262115]'
                            : isLocked
                              ? 'border-[#2ecc71]/45 bg-[#121e1a]'
                              : !e.isCpu
                                ? 'border-[#38bdf8]/55 bg-[#122030]'
                                : 'border-[#2f3447] bg-[#191d2b]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {hasRolled ? (
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-black ${
                              isInActiveTie
                                ? 'bg-[#f5b942] text-[#111]'
                                : rank === 1 && !isTiedAny
                                  ? 'bg-[#f5b942] text-[#111]'
                                  : isLocked
                                    ? 'bg-[#2ecc71]/25 text-[#69f0ae]'
                                    : 'bg-[#2a3044] text-[#e2e8f0]'
                            }`}
                          >
                            {isTiedAny ? 'TIE' : ordinal(rank)}
                          </span>
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#252b3d] text-sm">
                            {e.isCpu ? '🤖' : '🫵'}
                          </span>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-white">
                            <span>{e.displayName}</span>
                            {!e.isCpu && (
                              <span className="rounded bg-[#38bdf8]/20 px-1.5 py-0.5 font-mono text-[9.5px] font-black text-[#7dd3fc]">
                                PLAYER
                              </span>
                            )}
                            {isInActiveTie && (
                              <span className="rounded bg-[#f5b942]/25 px-1.5 py-0.5 font-mono text-[9.5px] font-black uppercase text-[#fde047]">
                                Roll-Off
                              </span>
                            )}
                            {isLocked && (
                              <span className="rounded bg-[#2ecc71]/20 px-1.5 py-0.5 font-mono text-[9.5px] font-black uppercase text-[#69f0ae]">
                                Locked {ordinal(rank)}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#98a0b8]">
                            {!hasRolled
                              ? 'Ready to roll…'
                              : isInActiveTie && activeTieGroup
                                ? `Tied for ${formatPlaceRange(activeTieGroup.startRank, activeTieGroup.endRank)} — must reroll`
                                : isTiedAny
                                  ? 'Waiting for higher tie-breaker to finish'
                                  : e.rolls.length > 1
                                    ? `Roll history: ${e.rolls.join(' → ')}`
                                    : rank === 1
                                      ? 'Highest roll — goes & picks 1st!'
                                      : `Locked in ${ordinal(rank)} place`}
                          </div>
                        </div>
                      </div>

                      <Dice3D
                        value={e.roll || 1}
                        rolling={isThisRolling}
                        highlight={isInActiveTie || (orderResolved && idx === 0)}
                      />
                    </div>
                  );
                })}
              </div>

              {tieMessage && (
                <div className="rounded-[8px] border border-[#f5b942]/55 bg-[#f5b942]/15 px-3 py-2 text-center text-[11.5px] font-extrabold text-[#fde047]">
                  {tieMessage}
                </div>
              )}
            </div>
          )}

          {/* ==================== STAGE 2: DRAFT ==================== */}
          {stage === 'DRAFT' && currentDrafter && currentDrafter.isCpu && (
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#f5b942]/60 bg-[#1a1f2f]">
                {currentDrafter.crewTheme ? (
                  <img
                    src={getPieceArtwork(currentDrafter.crewTheme, 'Pimp') ?? ''}
                    alt=""
                    className="h-16 w-auto object-contain"
                  />
                ) : (
                  <Dices className="h-9 w-9 animate-bounce text-[#f5b942]" />
                )}
              </div>
              <div className="text-base font-extrabold text-white">
                {aiStatusText ?? `${currentDrafter.displayName} is choosing…`}
              </div>
              <div className="text-xs text-[#98a0b8]">
                Picking from the remaining unclaimed Pimps &amp; sides of town.
              </div>
            </div>
          )}

          {stage === 'DRAFT' && currentDrafter && !currentDrafter.isCpu && (
            <div className="space-y-3">
              {/* Sub-step 1: Pick any of the 10 unclaimed Pimps */}
              {humanSubStep === 'pick_pimp' && (
                <>
                  <p className="text-[12px] text-[#98a0b8]">
                    Pick any of the 10 available Pimps — you&apos;ll choose which side of town to put them on next.
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {PIMP_DISPLAY_ORDER.map((themeKey) => {
                      const meta = CREW_THEME_META[themeKey];
                      const art = getPieceArtwork(themeKey, 'Pimp');
                      const takenBy = takenPimps.get(themeKey);
                      const isTaken = Boolean(takenBy);
                      return (
                        <button
                          key={themeKey}
                          type="button"
                          disabled={isTaken}
                          onClick={() => handleSelectPimp(themeKey)}
                          className={`group relative flex flex-col items-center overflow-hidden rounded-[12px] border-2 px-2 pb-2 pt-1.5 text-center transition-transform ${
                            isTaken
                              ? 'cursor-not-allowed border-[#2f3447] bg-[#11141e] opacity-45 grayscale'
                              : 'bg-[#1a1f2e] hover:scale-[1.02] active:scale-[0.98]'
                          }`}
                          style={
                            !isTaken
                              ? {
                                  borderColor: meta.borderHex,
                                  backgroundImage: `linear-gradient(180deg, ${meta.bgTint} 0%, #161a26 70%)`,
                                }
                              : undefined
                          }
                        >
                          {meta.isFemale && (
                            <span
                              className="absolute right-1.5 top-1.5 z-10 rounded px-1 py-0.5 font-mono text-[8px] font-black uppercase tracking-wide text-[#111]"
                              style={{ backgroundColor: meta.color }}
                            >
                              Queens
                            </span>
                          )}
                          <div className="piece-3d-stage flex h-[138px] w-full flex-col items-center justify-end sm:h-[154px]">
                            {art && (
                              <>
                                <img
                                  src={art}
                                  alt={meta.label}
                                  className="piece-3d-img relative z-10 h-[124px] w-auto select-none object-contain transition-transform duration-200 group-hover:scale-105 sm:h-[138px]"
                                />
                                <div className="-mt-2 flex w-16 flex-col items-center" aria-hidden="true">
                                  <span
                                    className="piece-3d-pedestal-top block h-[9px] w-full rounded-full"
                                    style={{
                                      background: `radial-gradient(ellipse at 35% 30%, #ffffffaa 0%, ${meta.borderHex} 60%, #0f172a 100%)`,
                                      boxShadow: `0 0 12px ${meta.borderHex}aa`,
                                    }}
                                  />
                                  <span className="piece-3d-pedestal-rim -mt-[4px] block h-[6px] w-[96%] rounded-full" />
                                </div>
                              </>
                            )}
                          </div>
                          <div
                            className="mt-1 text-[13px] font-extrabold leading-tight"
                            style={{ color: isTaken ? '#94a3b8' : meta.textColor }}
                          >
                            {meta.label}
                          </div>
                          <div className="text-[9.5px] font-semibold leading-tight text-[#98a0b8]">
                            {meta.crewName}
                          </div>
                          {isTaken && (
                            <span className="absolute inset-x-1.5 top-1/2 -translate-y-1/2 rounded-md border border-[#f87171]/60 bg-black/85 px-1.5 py-1 font-mono text-[9.5px] font-black uppercase text-[#fca5a5]">
                              Taken by {takenBy}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Sub-step 2: Pick any unclaimed Side */}
              {humanSubStep === 'pick_side' && pendingPimpMeta && (
                <>
                  <div
                    className="flex items-center gap-3 rounded-[10px] border px-3 py-2"
                    style={{
                      borderColor: pendingPimpMeta.borderHex,
                      backgroundColor: pendingPimpMeta.bgTint,
                    }}
                  >
                    {pendingPimpArt && (
                      <img src={pendingPimpArt} alt="" className="h-14 w-auto object-contain" />
                    )}
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#cbd5e1]">
                        Your Pick
                      </div>
                      <div className="text-sm font-extrabold text-white">
                        {pendingPimpMeta.label}{' '}
                        <span className="text-[11px] font-semibold text-[#cbd5e1]">
                          ({pendingPimpMeta.crewName})
                        </span>
                      </div>
                      <div className="text-[11px] text-[#e2e8f0]">
                        Up to 2 players can start on the same side — pick any open side:
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {SIDES.map((side) => {
                      const acc = SIDE_ACCENT[side];
                      const occupants = sideOccupants.get(side) ?? [];
                      const isFull = occupants.length >= 2;
                      return (
                        <button
                          key={side}
                          type="button"
                          disabled={isFull}
                          onClick={() => handleSelectSide(side)}
                          className={`relative rounded-[12px] border-2 p-3 text-left transition-transform ${
                            isFull
                              ? 'cursor-not-allowed border-[#2f3447] bg-[#11141e] opacity-45'
                              : `${acc.ring} ${acc.tint} hover:border-[#f5b942] active:scale-[0.98]`
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className={`text-sm font-black uppercase ${isFull ? 'text-[#94a3b8]' : acc.text}`}>
                              {side}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 font-mono text-[10px] font-black ${
                                isFull ? 'text-[#fca5a5]' : occupants.length === 1 ? 'text-[#fde047]' : acc.text
                              }`}
                            >
                              {occupants.length}/2
                              <MapPin className={`h-3.5 w-3.5 ${isFull ? 'text-[#64748b]' : acc.text}`} />
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] font-bold text-white">{acc.tag}</div>
                          <div className="mt-1.5 font-mono text-[10px] leading-snug text-[#cbd5e1]">
                            HIT ${getBuyCost(side, 'HIT')} · BG ${getBuyCost(side, 'BG')} · Pimp ${getBuyCost(side, 'Pimp')}
                          </div>
                          <div className="mt-1 font-mono text-[10px] text-[#98a0b8]">
                            Default start: {START_SQUARE[side].Pimp}
                          </div>
                          {occupants.length === 1 && (
                            <span className="mt-1.5 inline-block rounded bg-[#f5b942]/20 px-1.5 py-0.5 font-mono text-[9.5px] font-black uppercase text-[#fde047]">
                              {occupants[0].displayName} here · 1 spot left
                            </span>
                          )}
                          {isFull && (
                            <span className="mt-1.5 inline-block rounded bg-black/75 px-1.5 py-0.5 font-mono text-[9.5px] font-black uppercase text-[#fca5a5]">
                              Full ({occupants.map((o) => o.displayName).join(' & ')})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Sub-step 3: Place your Pimp piece on any square of the chosen side */}
              {humanSubStep === 'place_piece' && pendingPimpMeta && pendingSide && (
                <>
                  <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[#2f3447] bg-[#10131c] px-3 py-2">
                    <div className="flex items-center gap-2.5">
                      {pendingPimpArt && (
                        <img src={pendingPimpArt} alt="" className="h-12 w-auto object-contain" />
                      )}
                      <div>
                        <div className="text-xs font-extrabold text-white">
                          {pendingPimpMeta.label} on <span className="text-[#f5b942]">{pendingSide} Side</span>
                        </div>
                        <div className="text-[11px] text-[#98a0b8]">
                          Tap any square with room (max 2 per spot; {START_SQUARE[pendingSide].Pimp} is standard).
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 rounded-[12px] border border-[#2f3447] bg-[#0f121b] p-2.5">
                    {COORDS.map((coord) => {
                      const existingHere = (sideOccupants.get(pendingSide) ?? []).filter(
                        (o) => o.startCoord === coord,
                      );
                      const isSqFull = existingHere.length >= 2;
                      const isSel = pendingCoord === coord;
                      const isStd = START_SQUARE[pendingSide].Pimp === coord;
                      const totalHere = existingHere.length + (isSel ? 1 : 0);
                      return (
                        <button
                          key={coord}
                          type="button"
                          disabled={isSqFull}
                          onClick={() => {
                            if (isSqFull) return;
                            sfx.move();
                            setPendingCoord(coord);
                          }}
                          className={`relative flex min-h-[70px] flex-col items-center justify-center rounded-[9px] border-2 p-1 transition-transform ${
                            isSqFull
                              ? 'cursor-not-allowed border-[#2f3447] bg-[#11141e] opacity-45'
                              : isSel
                                ? 'border-[#f5b942] bg-[#2a2417] shadow-[0_0_0_1px_#f5b942] active:scale-[0.96]'
                                : isStd
                                  ? 'border-[#38bdf8]/55 bg-[#162234] hover:border-[#f5b942] active:scale-[0.96]'
                                  : 'border-[#2b3042] bg-[#1b2030] hover:border-[#4b5370] active:scale-[0.96]'
                          }`}
                        >
                          <span className="absolute left-1.5 top-1 font-mono text-[10px] font-black text-[#cbd5e1]">
                            {coord}
                          </span>
                          <span className="absolute right-1.5 top-1 font-mono text-[8.5px] font-bold text-[#98a0b8]">
                            {totalHere}/2
                          </span>
                          {isStd && !isSel && existingHere.length === 0 && (
                            <span className="mt-2 rounded bg-[#38bdf8]/20 px-1 py-0.5 font-mono text-[8.5px] font-black text-[#7dd3fc]">
                              START
                            </span>
                          )}
                          {(existingHere.length > 0 || (isSel && pendingPimpArt)) && (
                            <div className="mt-2 flex items-end justify-center gap-0.5">
                              {existingHere.map((o) => {
                                const oArt = o.crewTheme ? getPieceArtwork(o.crewTheme, 'Pimp') : null;
                                return oArt ? (
                                  <img
                                    key={o.key}
                                    src={oArt}
                                    alt={o.displayName}
                                    title={`${o.displayName} already here`}
                                    className="h-[42px] w-auto object-contain opacity-90"
                                  />
                                ) : null;
                              })}
                              {isSel && pendingPimpArt && (
                                <img
                                  src={pendingPimpArt}
                                  alt="Your Pimp"
                                  className={`${existingHere.length > 0 ? 'h-[42px]' : 'h-[46px]'} w-auto object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)]`}
                                />
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ==================== STAGE 3: READY ==================== */}
          {stage === 'READY' && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 rounded-[10px] border border-[#2ecc71]/45 bg-[#2ecc71]/12 px-3 py-2 text-xs font-bold text-[#69f0ae]">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Turn order is locked by dice roll. Every crew is placed and ready!</span>
              </div>

              <div className="space-y-2">
                {entries.map((e, idx) => {
                  const meta = CREW_THEME_META[e.crewTheme ?? 'East'];
                  const art = getPieceArtwork(e.crewTheme ?? 'East', 'Pimp');
                  return (
                    <div
                      key={e.key}
                      className="flex items-center justify-between gap-3 rounded-[12px] border px-3 py-2"
                      style={{
                        borderColor: idx === 0 ? '#f5b942' : meta.borderHex,
                        backgroundColor: meta.bgTint,
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-black ${
                            idx === 0 ? 'bg-[#f5b942] text-[#111]' : 'bg-[#191d2b] text-white'
                          }`}
                        >
                          {ordinal(idx + 1)}
                        </span>
                        {art && (
                          <img
                            src={art}
                            alt={meta.label}
                            className="h-14 w-auto shrink-0 object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
                          />
                        )}
                        <div>
                          <div className="text-sm font-extrabold text-white">
                            {e.displayName}
                            <span className="ml-1.5 font-mono text-[11px] font-bold text-[#f5b942]">
                              🎲 {e.roll}
                            </span>
                          </div>
                          <div className="text-[11.5px] font-bold" style={{ color: meta.textColor }}>
                            {meta.label}
                          </div>
                          <div className="font-mono text-[10.5px] text-[#cbd5e1]">
                            Starts on {e.side} · {e.startCoord}
                          </div>
                        </div>
                      </div>
                      {idx === 0 && (
                        <span className="shrink-0 rounded bg-[#f5b942] px-2 py-0.5 font-mono text-[9.5px] font-black uppercase text-[#111]">
                          First
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 border-t border-[#2f3447] bg-[#191d2b] px-4 py-3">
          {stage === 'ROLL' && (
            <div className="flex flex-col gap-2">
              {!hasRolled ? (
                <button
                  type="button"
                  disabled={isRolling}
                  onClick={handleInitialRoll}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#f5b942] px-4 py-2.5 text-sm font-extrabold text-[#111] transition-transform hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
                >
                  <Dices className="h-4 w-4" />
                  {isRolling ? 'Rolling Dice…' : 'Roll Dice for Turn Order'}
                </button>
              ) : activeTieGroup ? (
                <button
                  type="button"
                  disabled={isRolling}
                  onClick={handleTieBreakRoll}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#f5b942] px-4 py-2.5 text-sm font-extrabold text-[#111] transition-transform hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
                >
                  <Dices className="h-4 w-4" />
                  {isRolling
                    ? `Rolling Tie-Breaker (${activeTieGroup.names.join(' vs ')})…`
                    : `Roll Tie-Breaker (${activeTieGroup.names.join(' vs ')})`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startDraftPhase}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#f5b942] px-4 py-2.5 text-sm font-extrabold text-[#111] transition-transform hover:brightness-110 active:scale-[0.98]"
                >
                  Start Pimp Draft →
                </button>
              )}

              {!hasRolled && savedGameMeta && onResumeSavedGame && (
                <button
                  type="button"
                  disabled={isRolling}
                  onClick={onResumeSavedGame}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#f5b942]/45 bg-[#121622] px-3 py-2 text-xs font-extrabold text-[#fde047] transition-colors hover:border-[#f5b942] hover:bg-[#1e2436] disabled:opacity-50"
                >
                  <span>📂</span>
                  <span>
                    {savedSlotCount > 1
                      ? `Load Saved Game (${savedSlotCount} Slots)`
                      : `Load Saved Game (${savedGameMeta.slotName} · Rd ${savedGameMeta.round})`}
                  </span>
                </button>
              )}
            </div>
          )}

          {stage === 'DRAFT' && currentDrafter && !currentDrafter.isCpu && (
            <div className="flex gap-2">
              {humanSubStep !== 'pick_pimp' && (
                <button
                  type="button"
                  onClick={() => {
                    if (humanSubStep === 'place_piece') setHumanSubStep('pick_side');
                    else {
                      setPendingSide(null);
                      setHumanSubStep('pick_pimp');
                    }
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-[10px] border border-[#2f3447] bg-[#1f2330] px-3 py-2.5 text-xs font-extrabold text-[#f3f5fa] hover:border-[#f5b942]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
              )}
              {humanSubStep === 'place_piece' ? (
                <button
                  type="button"
                  disabled={!pendingCoord}
                  onClick={handleConfirmHumanPlacement}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#2ecc71] px-4 py-2.5 text-sm font-extrabold text-[#111] transition-transform hover:brightness-110 active:scale-[0.98]"
                >
                  Place Pimp at {pendingSide} {pendingCoord}
                </button>
              ) : (
                <div className="flex flex-1 items-center justify-center text-xs font-bold text-[#98a0b8]">
                  {humanSubStep === 'pick_pimp'
                    ? 'Tap one of the Pimps above to name & claim your crew.'
                    : 'Tap a side of town above to start there.'}
                </div>
              )}
            </div>
          )}

          {stage === 'DRAFT' && currentDrafter?.isCpu && (
            <div className="text-center text-xs font-bold text-[#98a0b8]">
              Waiting for {currentDrafter.displayName} to finish picking…
            </div>
          )}

          {stage === 'READY' && (
            <button
              type="button"
              onClick={handleFinishAndStart}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#f5b942] px-4 py-2.5 text-sm font-extrabold text-[#111] transition-transform hover:brightness-110 active:scale-[0.98]"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Game!
            </button>
          )}
        </div>
      </div>

      {/* Name Your Pimp Popup Bubble when user clicks a Pimp in Step 2 */}
      {namingPimpTheme && (() => {
        const meta = CREW_THEME_META[namingPimpTheme];
        const art = getPieceArtwork(namingPimpTheme, 'Pimp');
        const isKeyboardTight = kbViewport !== null && kbViewport.height < 520;
        const overlayStyle = kbViewport
          ? {
              top: `${kbViewport.top}px`,
              left: `${kbViewport.left}px`,
              width: `${kbViewport.width}px`,
              height: `${kbViewport.height}px`,
              right: 'auto',
            }
          : undefined;
        return (
          <div
            className="fixed inset-x-0 top-0 z-[60] flex h-dvh items-center justify-center bg-black/85 p-3 backdrop-blur-xs"
            style={overlayStyle}
            role="dialog"
            aria-modal="true"
            aria-label="Name Your Pimp"
          >
            <div
              className="celebrate-card relative flex max-h-full w-full max-w-[440px] flex-col overflow-hidden rounded-[20px] border-2 bg-[#141722] shadow-[0_24px_60px_rgba(0,0,0,0.92)]"
              style={{ borderColor: meta.borderHex }}
            >
              {/* Header */}
              <div
                className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2f3447] px-4 py-2.5"
                style={{ backgroundColor: meta.bgTint }}
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-black uppercase tracking-widest text-[#fde047]">
                    👑 Before You Hit the Block
                  </div>
                  <h3 className="font-display text-lg font-black leading-tight text-white">
                    Name Your Pimp
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setNamingPimpTheme(null)}
                  aria-label="Pick a different Pimp"
                  className="flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-[10px] border border-[#2f3447] bg-[#191d2b] text-[#f3f5fa] hover:border-[#f5b942]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-3.5">
                {/* Original Pimp Preview (compacts nicely when phone keyboard opens) */}
                <div
                  className={`flex items-center gap-3 rounded-[14px] border ${
                    isKeyboardTight ? 'p-2' : 'p-3'
                  }`}
                  style={{
                    borderColor: `${meta.borderHex}88`,
                    backgroundImage: `linear-gradient(135deg, ${meta.bgTint} 0%, #10131d 100%)`,
                  }}
                >
                  <div className="flex shrink-0 flex-col items-center">
                    {art && (
                      <img
                        src={art}
                        alt={meta.label}
                        className={`piece-3d-img w-auto select-none object-contain transition-all ${
                          isKeyboardTight ? 'h-[54px]' : 'h-[82px]'
                        }`}
                      />
                    )}
                    <span
                      className="-mt-1 block h-[6px] w-10 rounded-full"
                      style={{
                        background: `radial-gradient(ellipse at 35% 30%, #ffffffaa 0%, ${meta.borderHex} 60%, #0f172a 100%)`,
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[11px] font-extrabold uppercase tracking-wide"
                      style={{ color: meta.textColor }}
                    >
                      {meta.crewName}
                    </div>
                    <div className="truncate text-base font-black text-white">
                      {pimpNameInput.trim() || meta.label}
                    </div>
                    {!isKeyboardTight && (
                      <div className="mt-0.5 text-[11px] text-[#98a0b8]">
                        Type your own street name or tap one of the 10 names below.
                      </div>
                    )}
                  </div>
                </div>

                {/* Custom Input (16px font prevents mobile auto-zoom) + Random */}
                <div className="flex gap-2">
                  <input
                    ref={nameInputRef}
                    type="text"
                    enterKeyHint="done"
                    maxLength={24}
                    value={pimpNameInput}
                    onChange={(e) => setPimpNameInput(e.target.value)}
                    onFocus={() => {
                      window.setTimeout(() => {
                        nameInputRef.current?.scrollIntoView({
                          block: 'center',
                          behavior: 'smooth',
                        });
                      }, 120);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.currentTarget.blur();
                        handleConfirmPimpName();
                      }
                    }}
                    placeholder={`Type name (e.g. ${pimpNameSuggestions[0] ?? 'Slick Rick'})`}
                    className="min-h-[46px] min-w-0 flex-1 rounded-[10px] border border-[#2f3447] bg-[#10131c] px-3 text-base font-bold text-white placeholder-[#64748b] focus:border-[#f5b942] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleRollPimpPopupName}
                    className="inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-[10px] border border-[#38bdf8]/60 bg-[#132535] px-3 text-xs font-extrabold text-[#7dd3fc] hover:bg-[#1a344b]"
                  >
                    <Dices className="h-4 w-4" />
                    <span>Random</span>
                  </button>
                </div>

                {/* 10 Generated Names */}
                <div>
                  <div className="mb-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#98a0b8]">
                    Or Pick from 10 Crew Names
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {pimpNameSuggestions.map((name) => {
                      const active = pimpNameInput.trim().toLowerCase() === name.toLowerCase();
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            sfx.draw();
                            setPimpNameInput(name);
                          }}
                          className={`min-h-[40px] truncate rounded-[9px] border px-2.5 py-1.5 text-left text-[11.5px] font-extrabold transition-colors ${
                            active
                              ? 'border-[#f5b942] bg-[#f5b942]/20 text-[#fde047]'
                              : 'border-[#2f3447] bg-[#191d2b] text-[#d3d9eb] hover:border-[#f5b942]/60 hover:text-white'
                          }`}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Popup Footer (pinned above keyboard) */}
              <div className="flex shrink-0 gap-2 border-t border-[#2f3447] bg-[#191d2b] px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => handleConfirmPimpName('You')}
                  className="min-h-[44px] rounded-[10px] border border-[#2f3447] bg-[#1f2330] px-3 text-xs font-extrabold text-[#cbd5e1] hover:border-[#f5b942]"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmPimpName()}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#f5b942] px-4 text-sm font-black text-[#111] transition-transform hover:brightness-110 active:scale-[0.98]"
                >
                  <span>Lock In Name &amp; Pick Side →</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
