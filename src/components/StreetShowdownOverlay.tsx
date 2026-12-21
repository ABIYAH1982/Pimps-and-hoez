import { useCallback, useEffect, useRef, useState } from 'react';
import { Dices, Flame, Sparkles, Swords, Trophy, X, XCircle } from 'lucide-react';
import { CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import { getNextEvictionLine, getNextShowdownDialogue } from '../game/showdownLines';
import { sfx } from '../game/sound';
import type { Coord, CrewTheme, Outcome, Role, Side } from '../game/types';

export interface StreetShowdownData {
  side: Side;
  coord: Coord;
  challenger: {
    playerId: number;
    pieceId: number;
    role: Role;
    name: string;
    theme: CrewTheme;
    isCpu: boolean;
    cash: number;
  };
  defender: {
    playerId: number;
    pieceId: number;
    role: Role;
    name: string;
    theme: CrewTheme;
    isCpu: boolean;
    cash: number;
  };
  stakes: number;
  isKingpinBonus: boolean;
  pendingMysteryOutcome?: Outcome;
}

interface StreetShowdownOverlayProps {
  data: StreetShowdownData;
  onResolve: (result: {
    winnerId: number;
    loserId: number;
    stakes: number;
    isEviction: boolean;
  }) => void;
}

const DIE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

export function StreetShowdownOverlay({ data, onResolve }: StreetShowdownOverlayProps) {
  const [phase, setPhase] = useState<'INTRO' | 'ROLLING' | 'RESOLVED'>('INTRO');
  const [challengerRoll, setChallengerRoll] = useState<number>(6);
  const [defenderRoll, setDefenderRoll] = useState<number>(6);
  const [winnerId, setWinnerId] = useState<number | null>(null);
  const [dialogue] = useState(() =>
    getNextShowdownDialogue(data.challenger.role, data.defender.role),
  );
  const [evictionLine] = useState(() => getNextEvictionLine());

  const rollIntervalRef = useRef<number | null>(null);
  const soundTimerRef = useRef<number | null>(null);
  const resolvedRef = useRef<boolean>(false);
  const rollingRef = useRef<boolean>(false);
  const onResolveRef = useRef(onResolve);
  onResolveRef.current = onResolve;

  const cMeta = CREW_THEME_META[data.challenger.theme];
  const dMeta = CREW_THEME_META[data.defender.theme];

  const cArt = getPieceArtwork(data.challenger.theme, data.challenger.role);
  const dArt = getPieceArtwork(data.defender.theme, data.defender.role);

  const humanInvolved = !data.challenger.isCpu || !data.defender.isCpu;

  const clearTimers = useCallback(() => {
    if (rollIntervalRef.current !== null) {
      window.clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = null;
    }
    if (soundTimerRef.current !== null) {
      window.clearTimeout(soundTimerRef.current);
      soundTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const finishRollImmediately = useCallback(() => {
    clearTimers();
    const finalC = Math.floor(Math.random() * 6) + 1;
    let finalD = Math.floor(Math.random() * 6) + 1;
    if (finalC === finalD) {
      finalD = finalC === 6 ? 5 : finalC + 1;
    }
    setChallengerRoll(finalC);
    setDefenderRoll(finalD);
    const winId = finalC > finalD ? data.challenger.playerId : data.defender.playerId;
    setWinnerId(winId);
    rollingRef.current = false;
    setPhase('RESOLVED');
    soundTimerRef.current = window.setTimeout(() => {
      sfx.gain();
    }, 150);
    return winId;
  }, [clearTimers, data.challenger.playerId, data.defender.playerId]);

  const handleRoll = useCallback(() => {
    if (rollingRef.current || winnerId !== null) return;
    rollingRef.current = true;
    setPhase('ROLLING');
    sfx.diceRoll();

    let rollCount = 0;
    clearTimers();
    rollIntervalRef.current = window.setInterval(() => {
      setChallengerRoll(Math.floor(Math.random() * 6) + 1);
      setDefenderRoll(Math.floor(Math.random() * 6) + 1);
      rollCount++;

      if (rollCount >= 9) {
        finishRollImmediately();
      }
    }, 95);
  }, [clearTimers, finishRollImmediately, winnerId]);

  const handleRollRef = useRef(handleRoll);
  handleRollRef.current = handleRoll;

  useEffect(() => {
    sfx.showdownClash();
    // If both are CPU, automatically roll after a brief face-off
    if (!humanInvolved) {
      const timer = window.setTimeout(() => {
        handleRollRef.current();
      }, 1600);
      return () => window.clearTimeout(timer);
    }
  }, [humanInvolved]);

  const isChallengerWinner = winnerId === data.challenger.playerId;
  const loser = isChallengerWinner ? data.defender : data.challenger;
  const winner = isChallengerWinner ? data.challenger : data.defender;
  const isEviction = loser.cash <= 0;

  const handleFinish = useCallback(() => {
    if (resolvedRef.current) return;
    let finalWinId = winnerId;
    if (finalWinId === null) {
      finalWinId = finishRollImmediately();
    }
    resolvedRef.current = true;
    clearTimers();
    const finalIsChallengerWinner = finalWinId === data.challenger.playerId;
    const finalLoser = finalIsChallengerWinner ? data.defender : data.challenger;
    onResolveRef.current({
      winnerId: finalWinId,
      loserId: finalLoser.playerId,
      stakes: data.stakes,
      isEviction: finalLoser.cash <= 0,
    });
  }, [clearTimers, data.challenger, data.defender, data.stakes, finishRollImmediately, winnerId]);

  return (
    <div
      className="fixed inset-0 z-[105] flex items-center justify-center bg-black/90 p-2.5 sm:p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="showdown-title"
    >
      <div className="celebrate-card relative flex max-h-[92dvh] w-full max-w-[740px] flex-col overflow-hidden rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-[#1b150c] via-[#10121a] to-[#07080d] text-center shadow-[0_30px_90px_rgba(0,0,0,0.95)]">
        {/* Spotlight glow behind */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-amber-500/25 blur-3xl"
        />

        {/* Pinned Top Header */}
        <div className="relative z-10 flex shrink-0 flex-col items-center border-b border-amber-400/25 px-12 pb-2.5 pt-3.5 sm:pt-5">
          <button
            type="button"
            onClick={handleFinish}
            aria-label={phase === 'RESOLVED' ? 'Close showdown and continue' : 'Quick-resolve showdown and exit'}
            title={phase === 'RESOLVED' ? 'Continue' : 'Resolve & Close'}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/45 bg-black/50 text-amber-200 transition hover:border-amber-300 hover:bg-amber-500/20 active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/80 bg-amber-500/20 px-3 py-0.5 text-[10px] font-black uppercase tracking-[0.18em] text-amber-300 shadow-[0_0_14px_rgba(245,185,66,0.4)] sm:text-[11px]">
            <Swords className="h-3.5 w-3.5 text-amber-400" />
            <span>Boss Street Showdown</span>
            <Flame className="h-3.5 w-3.5 text-rose-400" />
          </div>

          <h2
            id="showdown-title"
            className="mt-1 font-display text-xl font-black uppercase tracking-tight text-white sm:text-3xl"
          >
            {data.side} {data.coord} Standoff
          </h2>

          <div className="mt-0.5 flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-amber-200">
            <span>Stakes: ${data.stakes.toLocaleString()}</span>
            {data.isKingpinBonus && (
              <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                👑 2X KINGPIN STAKES
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Middle Arena so buttons are never clipped */}
        <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-6 sm:py-4">
          {/* Duel Stage: Challenger (Left) vs Defender (Right) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-6">
            {/* Challenger (Moving Boss) */}
            <div className="flex flex-col items-center">
              {/* Speech bubble */}
              <div className="relative mb-1.5 max-w-[260px] rounded-2xl border border-amber-400/50 bg-[#1e2334] p-2 text-left text-[10.5px] font-bold leading-snug text-white shadow-lg sm:text-xs">
                <span className="font-extrabold text-amber-400">{data.challenger.name}: </span>
                &ldquo;{dialogue.challengerLine}&rdquo;
                <div className="absolute -bottom-1.5 left-6 h-3 w-3 rotate-45 border-b border-r border-amber-400/50 bg-[#1e2334]" />
              </div>

              {/* Character Artwork */}
              <div
                className={`relative flex h-[96px] items-end justify-center transition-transform sm:h-[160px] ${
                  phase === 'RESOLVED' && isChallengerWinner ? 'scale-105' : ''
                } ${phase === 'RESOLVED' && !isChallengerWinner ? 'opacity-50 grayscale' : ''}`}
              >
                {cArt ? (
                  <img
                    src={cArt}
                    alt={data.challenger.name}
                    className="h-[92px] w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)] sm:h-[154px]"
                  />
                ) : (
                  <div className="text-4xl sm:text-5xl">🎩</div>
                )}
              </div>

              {/* Name / Role */}
              <div className="mt-1.5 text-center">
                <div className="font-display text-xs font-extrabold sm:text-sm" style={{ color: cMeta.textColor }}>
                  {data.challenger.name}
                </div>
                <div className="text-[10px] text-[#98a0b8]">
                  {data.challenger.role} · Challenger
                </div>
                <div className="mt-0.5 font-mono text-xs font-bold text-emerald-300">
                  ${data.challenger.cash.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Defender (Sitting Boss) */}
            <div className="flex flex-col items-center">
              {/* Speech bubble */}
              <div className="relative mb-1.5 max-w-[260px] rounded-2xl border border-amber-400/50 bg-[#1e2334] p-2 text-left text-[10.5px] font-bold leading-snug text-white shadow-lg sm:text-xs">
                <span className="font-extrabold text-amber-400">{data.defender.name}: </span>
                &ldquo;{dialogue.defenderLine}&rdquo;
                <div className="absolute -bottom-1.5 right-6 h-3 w-3 rotate-45 border-b border-r border-amber-400/50 bg-[#1e2334]" />
              </div>

              {/* Character Artwork */}
              <div
                className={`relative flex h-[96px] items-end justify-center transition-transform sm:h-[160px] ${
                  phase === 'RESOLVED' && !isChallengerWinner ? 'scale-105' : ''
                } ${phase === 'RESOLVED' && isChallengerWinner ? 'opacity-50 grayscale' : ''}`}
              >
                {dArt ? (
                  <img
                    src={dArt}
                    alt={data.defender.name}
                    className="h-[92px] w-auto -scale-x-100 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)] sm:h-[154px]"
                  />
                ) : (
                  <div className="text-4xl sm:text-5xl">👑</div>
                )}
              </div>

              {/* Name / Role */}
              <div className="mt-1.5 text-center">
                <div className="font-display text-xs font-extrabold sm:text-sm" style={{ color: dMeta.textColor }}>
                  {data.defender.name}
                </div>
                <div className="text-[10px] text-[#98a0b8]">
                  {data.defender.role} · Corner Boss
                </div>
                <div className="mt-0.5 font-mono text-xs font-bold text-emerald-300">
                  ${data.defender.cash.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Center Dice Arena */}
          <div className="mt-3 rounded-2xl border border-amber-400/40 bg-black/60 p-3 sm:p-4">
            <div className="flex items-center justify-around">
              {/* Challenger Die */}
              <div className="flex flex-col items-center">
                <span className="max-w-[110px] truncate text-[10px] font-bold uppercase text-[#94a3b8]">
                  {data.challenger.name}
                </span>
                <div
                  className={`my-0.5 text-4xl sm:my-1 sm:text-6xl ${
                    phase === 'ROLLING' ? 'animate-bounce text-amber-400' : 'text-white'
                  }`}
                >
                  {DIE_FACES[challengerRoll - 1] ?? '⚅'}
                </div>
                <span className="font-mono text-xs font-black text-amber-300 sm:text-sm">
                  Roll: {challengerRoll}
                </span>
              </div>

              <div className="flex flex-col items-center px-2">
                <span className="font-display text-base font-black text-amber-400 sm:text-lg">VS</span>
                {phase === 'ROLLING' && (
                  <span className="animate-pulse font-mono text-[10px] text-amber-200 sm:text-[11px]">
                    Rolling…
                  </span>
                )}
              </div>

              {/* Defender Die */}
              <div className="flex flex-col items-center">
                <span className="max-w-[110px] truncate text-[10px] font-bold uppercase text-[#94a3b8]">
                  {data.defender.name}
                </span>
                <div
                  className={`my-0.5 text-4xl sm:my-1 sm:text-6xl ${
                    phase === 'ROLLING' ? 'animate-bounce text-amber-400' : 'text-white'
                  }`}
                >
                  {DIE_FACES[defenderRoll - 1] ?? '⚅'}
                </div>
                <span className="font-mono text-xs font-black text-amber-300 sm:text-sm">
                  Roll: {defenderRoll}
                </span>
              </div>
            </div>

            {/* Outcome Result Banner */}
            {phase === 'RESOLVED' && winner && (
              <div className="mt-2.5 rounded-xl border border-emerald-400/80 bg-emerald-950/80 p-2.5 shadow-lg sm:p-3">
                <div className="flex items-center justify-center gap-1.5 text-sm font-black text-emerald-300 sm:text-lg">
                  <Trophy className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
                  <span>
                    {winner.name} Wins ${data.stakes.toLocaleString()}!
                  </span>
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
                </div>

                {isEviction ? (
                  <div className="mt-2 rounded-lg border border-rose-500/70 bg-rose-950/70 p-2 text-xs font-bold text-rose-200">
                    <div className="flex items-center justify-center gap-1.5 text-rose-300">
                      <XCircle className="h-4 w-4" />
                      <span>CORNER EVICTION!</span>
                    </div>
                    <p className="mt-0.5 text-[11px]">
                      {loser.name} has no cash to pay! Shoved off the block &amp; loses next turn.
                    </p>
                    <p className="mt-1 italic text-white/90">
                      &ldquo;{evictionLine}&rdquo;
                    </p>
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-[#cbd5e1]">
                    {loser.name} paid ${data.stakes.toLocaleString()} cash to {winner.name}.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Pinned Action Footer — always visible and clickable */}
        <div className="relative z-10 flex shrink-0 justify-center border-t border-amber-400/25 bg-[#0c0e15]/95 px-4 py-3">
          {phase === 'INTRO' && (
            <button
              type="button"
              onClick={handleRoll}
              className="flex min-h-[48px] w-full max-w-[300px] items-center justify-center gap-2 rounded-2xl bg-[#f5b942] px-6 text-sm font-black uppercase tracking-wide text-[#11131a] shadow-[0_8px_24px_rgba(245,185,66,0.4)] transition-transform hover:brightness-110 active:scale-95"
            >
              <Dices className="h-5 w-5" />
              <span>Roll Dice to Settle It!</span>
            </button>
          )}

          {phase === 'ROLLING' && (
            <button
              type="button"
              onClick={finishRollImmediately}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-amber-400/60 bg-black/50 px-6 py-2.5 font-mono text-xs font-bold text-amber-200 transition hover:bg-amber-500/20"
            >
              <Dices className="h-4 w-4 animate-spin text-amber-400" />
              <span>Rolling dice… (Tap to finish)</span>
            </button>
          )}

          {phase === 'RESOLVED' && (
            <button
              type="button"
              onClick={handleFinish}
              className="flex min-h-[48px] w-full max-w-[300px] items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-6 text-sm font-black uppercase tracking-wide text-[#09170e] shadow-[0_8px_24px_rgba(52,211,153,0.4)] transition-transform hover:brightness-110 active:scale-95"
            >
              <span>Continue</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
