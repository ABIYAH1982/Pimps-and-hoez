import { useEffect, useState } from 'react';
import { Dices, Flame, Sparkles, Swords, Trophy, XCircle } from 'lucide-react';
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
  const [isTie, setIsTie] = useState(false);
  const [dialogue] = useState(() =>
    getNextShowdownDialogue(data.challenger.role, data.defender.role),
  );
  const [evictionLine] = useState(() => getNextEvictionLine());

  const cMeta = CREW_THEME_META[data.challenger.theme];
  const dMeta = CREW_THEME_META[data.defender.theme];

  const cArt = getPieceArtwork(data.challenger.theme, data.challenger.role);
  const dArt = getPieceArtwork(data.defender.theme, data.defender.role);

  const humanInvolved = !data.challenger.isCpu || !data.defender.isCpu;

  useEffect(() => {
    sfx.showdownClash();
    // If both are CPU, automatically roll after a brief face-off
    if (!humanInvolved) {
      const timer = window.setTimeout(() => {
        handleRoll();
      }, 2100);
      return () => window.clearTimeout(timer);
    }
  }, [humanInvolved]);

  const handleRoll = () => {
    if (phase === 'ROLLING') return;
    setPhase('ROLLING');
    setIsTie(false);
    sfx.diceRoll();

    let rollCount = 0;
    const interval = window.setInterval(() => {
      setChallengerRoll(Math.floor(Math.random() * 6) + 1);
      setDefenderRoll(Math.floor(Math.random() * 6) + 1);
      rollCount++;

      if (rollCount >= 9) {
        window.clearInterval(interval);
        const finalC = Math.floor(Math.random() * 6) + 1;
        let finalD = Math.floor(Math.random() * 6) + 1;

        // Break rare ties to ensure a clean, exciting winner
        if (finalC === finalD) {
          finalD = finalC === 6 ? 5 : finalC + 1;
        }

        setChallengerRoll(finalC);
        setDefenderRoll(finalD);

        const winId = finalC > finalD ? data.challenger.playerId : data.defender.playerId;
        setWinnerId(winId);
        setPhase('RESOLVED');

        window.setTimeout(() => {
          sfx.gain();
        }, 150);
      }
    }, 95);
  };

  const isChallengerWinner = winnerId === data.challenger.playerId;
  const loser = isChallengerWinner ? data.defender : data.challenger;
  const winner = isChallengerWinner ? data.challenger : data.defender;
  const isEviction = loser.cash <= 0;

  const handleFinish = () => {
    if (winnerId === null) return;
    onResolve({
      winnerId,
      loserId: loser.playerId,
      stakes: data.stakes,
      isEviction,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-3 sm:p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="showdown-title"
    >
      <div className="celebrate-card relative flex max-h-[95vh] w-full max-w-[760px] flex-col overflow-hidden rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-[#1b150c] via-[#10121a] to-[#07080d] p-4 text-center shadow-[0_30px_90px_rgba(0,0,0,0.95)] sm:p-6">
        {/* Spotlight glow behind */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-amber-500/25 blur-3xl"
        />

        {/* Top Header Badge */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/80 bg-amber-500/20 px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-amber-300 shadow-[0_0_14px_rgba(245,185,66,0.4)]">
            <Swords className="h-4 w-4 text-amber-400" />
            <span>Boss Street Showdown</span>
            <Flame className="h-4 w-4 text-rose-400" />
          </div>

          <h2
            id="showdown-title"
            className="mt-1 font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl"
          >
            {data.side} {data.coord} Standoff
          </h2>

          <div className="mt-1 flex items-center gap-2 text-xs font-bold text-amber-200">
            <span>Stakes: ${data.stakes.toLocaleString()}</span>
            {data.isKingpinBonus && (
              <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                👑 2X KINGPIN STAKES
              </span>
            )}
          </div>
        </div>

        {/* Duel Stage: Challenger (Left) vs Defender (Right) */}
        <div className="relative z-10 my-4 grid grid-cols-2 gap-3 sm:gap-6">
          {/* Challenger (Moving Boss) */}
          <div className="flex flex-col items-center">
            {/* Speech bubble */}
            <div className="relative mb-2 max-w-[260px] rounded-2xl border border-amber-400/50 bg-[#1e2334] p-2 text-left text-[11px] font-bold text-white shadow-lg sm:text-xs">
              <span className="text-amber-400 font-extrabold">{data.challenger.name}: </span>
              &ldquo;{dialogue.challengerLine}&rdquo;
              <div className="absolute -bottom-1.5 left-8 h-3 w-3 rotate-45 border-b border-r border-amber-400/50 bg-[#1e2334]" />
            </div>

            {/* Character Artwork */}
            <div
              className={`relative flex h-[140px] items-end justify-center sm:h-[180px] transition-transform ${
                phase === 'RESOLVED' && isChallengerWinner ? 'scale-105' : ''
              } ${phase === 'RESOLVED' && !isChallengerWinner ? 'opacity-50 grayscale' : ''}`}
            >
              {cArt ? (
                <img
                  src={cArt}
                  alt={data.challenger.name}
                  className="h-[135px] w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)] sm:h-[175px]"
                />
              ) : (
                <div className="text-5xl">🎩</div>
              )}
            </div>

            {/* Name / Role */}
            <div className="mt-2 text-center">
              <div className="font-display text-sm font-extrabold" style={{ color: cMeta.textColor }}>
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
            <div className="relative mb-2 max-w-[260px] rounded-2xl border border-amber-400/50 bg-[#1e2334] p-2 text-left text-[11px] font-bold text-white shadow-lg sm:text-xs">
              <span className="text-amber-400 font-extrabold">{data.defender.name}: </span>
              &ldquo;{dialogue.defenderLine}&rdquo;
              <div className="absolute -bottom-1.5 right-8 h-3 w-3 rotate-45 border-b border-r border-amber-400/50 bg-[#1e2334]" />
            </div>

            {/* Character Artwork */}
            <div
              className={`relative flex h-[140px] items-end justify-center sm:h-[180px] transition-transform ${
                phase === 'RESOLVED' && !isChallengerWinner ? 'scale-105' : ''
              } ${phase === 'RESOLVED' && isChallengerWinner ? 'opacity-50 grayscale' : ''}`}
            >
              {dArt ? (
                <img
                  src={dArt}
                  alt={data.defender.name}
                  className="h-[135px] w-auto -scale-x-100 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)] sm:h-[175px]"
                />
              ) : (
                <div className="text-5xl">👑</div>
              )}
            </div>

            {/* Name / Role */}
            <div className="mt-2 text-center">
              <div className="font-display text-sm font-extrabold" style={{ color: dMeta.textColor }}>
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
        <div className="relative z-10 my-2 rounded-2xl border border-amber-400/40 bg-black/60 p-3 sm:p-4">
          <div className="flex items-center justify-around">
            {/* Challenger Die */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold uppercase text-[#94a3b8]">
                {data.challenger.name}
              </span>
              <div
                className={`my-1 text-5xl sm:text-6xl ${
                  phase === 'ROLLING' ? 'animate-bounce text-amber-400' : 'text-white'
                }`}
              >
                {DIE_FACES[challengerRoll - 1] ?? '⚅'}
              </div>
              <span className="font-mono text-sm font-black text-amber-300">
                Roll: {challengerRoll}
              </span>
            </div>

            <div className="flex flex-col items-center px-2">
              <span className="font-display text-lg font-black text-amber-400">VS</span>
              {phase === 'ROLLING' && (
                <span className="animate-pulse font-mono text-[11px] text-amber-200">
                  Rolling…
                </span>
              )}
            </div>

            {/* Defender Die */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold uppercase text-[#94a3b8]">
                {data.defender.name}
              </span>
              <div
                className={`my-1 text-5xl sm:text-6xl ${
                  phase === 'ROLLING' ? 'animate-bounce text-amber-400' : 'text-white'
                }`}
              >
                {DIE_FACES[defenderRoll - 1] ?? '⚅'}
              </div>
              <span className="font-mono text-sm font-black text-amber-300">
                Roll: {defenderRoll}
              </span>
            </div>
          </div>

          {/* Outcome Result Banner */}
          {phase === 'RESOLVED' && winner && (
            <div className="mt-3 rounded-xl border border-emerald-400/80 bg-emerald-950/80 p-3 shadow-lg">
              <div className="flex items-center justify-center gap-2 text-base font-black text-emerald-300 sm:text-lg">
                <Trophy className="h-5 w-5 text-amber-400" />
                <span>
                  {winner.name} Wins ${data.stakes.toLocaleString()}!
                </span>
                <Sparkles className="h-5 w-5 text-amber-400" />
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

        {/* Action Button */}
        <div className="relative z-10 mt-3 flex justify-center">
          {phase === 'INTRO' && (
            <button
              type="button"
              onClick={handleRoll}
              className="flex min-h-[50px] w-full max-w-[280px] items-center justify-center gap-2 rounded-2xl bg-[#f5b942] px-6 text-sm font-black uppercase tracking-wide text-[#11131a] shadow-[0_8px_24px_rgba(245,185,66,0.4)] transition-transform hover:brightness-110 active:scale-95"
            >
              <Dices className="h-5 w-5" />
              <span>Roll Dice to Settle It!</span>
            </button>
          )}

          {phase === 'ROLLING' && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/50 bg-black/40 px-6 py-3 font-mono text-xs font-bold text-amber-200">
              <Dices className="h-4 w-4 animate-spin text-amber-400" />
              <span>Rolling high-stakes dice…</span>
            </div>
          )}

          {phase === 'RESOLVED' && (
            <button
              type="button"
              onClick={handleFinish}
              className="flex min-h-[50px] w-full max-w-[280px] items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-6 text-sm font-black uppercase tracking-wide text-[#09170e] shadow-[0_8px_24px_rgba(52,211,153,0.4)] transition-transform hover:brightness-110 active:scale-95"
            >
              <span>Continue</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
