import { FolderOpen, RotateCcw, Skull, Trophy } from 'lucide-react';
import { getPieceArtwork } from '../game/pieceArt';
import type { GameState } from '../game/types';

interface GameOverModalProps {
  game: GameState;
  savedSlotCount: number;
  onNewGame: () => void;
  onLoadGame: () => void;
}

function formatMoney(n: number): string {
  return n < 0 ? `-$${Math.abs(n).toLocaleString()}` : `$${n.toLocaleString()}`;
}

export function GameOverModal({
  game,
  savedSlotCount,
  onNewGame,
  onLoadGame,
}: GameOverModalProps) {
  const humanPlayer = game.players.find((p) => !p.isCpu) ?? null;
  const winner = game.winnerId !== null ? game.players[game.winnerId] ?? null : null;
  const humanWon = Boolean(winner && !winner.isCpu && !humanPlayer?.eliminated);
  const showcasePlayer = humanWon ? winner : humanPlayer ?? winner;
  const art = showcasePlayer
    ? getPieceArtwork(showcasePlayer.crewTheme ?? showcasePlayer.homeSide, 'Pimp')
    : null;

  const reasonText = humanWon
    ? `You outlasted every rival crew and took over the board!`
    : game.gameOverReason
      ? game.gameOverReason
      : humanPlayer?.eliminated
        ? humanPlayer.cash <= -1000
          ? 'You lost all your money and hit the debt limit (-$1,000).'
          : 'Your Boss got shot off the board.'
        : 'All players were eliminated.';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-over-title"
    >
      <div
        className={`celebrate-card relative w-full max-w-[440px] overflow-hidden rounded-3xl border-2 p-6 text-center shadow-[0_28px_90px_rgba(0,0,0,0.95)] ${
          humanWon
            ? 'border-[#f5b942] bg-gradient-to-b from-[#2b2009] via-[#151318] to-[#0a0b10]'
            : 'border-rose-500/80 bg-gradient-to-b from-[#2c0e15] via-[#140e14] to-[#09090d]'
        }`}
      >
        {/* Ambient radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full blur-3xl opacity-45"
          style={{ backgroundColor: humanWon ? '#f5b942' : '#ef4444' }}
        />

        <div className="relative z-10 flex flex-col items-center">
          {/* Status Icon Badge */}
          <div
            className={`mb-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em] ${
              humanWon
                ? 'border-[#f5b942]/60 bg-[#f5b942]/15 text-[#fde047]'
                : 'border-rose-500/60 bg-rose-500/15 text-rose-300'
            }`}
          >
            {humanWon ? (
              <>
                <Trophy className="h-3.5 w-3.5" />
                <span>Champion</span>
              </>
            ) : (
              <>
                <Skull className="h-3.5 w-3.5" />
                <span>Eliminated</span>
              </>
            )}
          </div>

          {/* Main Title */}
          <h2
            id="game-over-title"
            className={`font-display text-4xl font-black uppercase tracking-tight sm:text-5xl ${
              humanWon
                ? 'text-[#fde047] drop-shadow-[0_4px_20px_rgba(245,185,66,0.55)]'
                : 'text-rose-400 drop-shadow-[0_4px_22px_rgba(239,68,68,0.6)]'
            }`}
          >
            {humanWon ? 'You Win!' : 'Game Over'}
          </h2>

          {/* Character Art */}
          {art && (
            <div className="relative my-3 flex h-[142px] items-end justify-center">
              <img
                src={art}
                alt={showcasePlayer?.name ?? 'Boss'}
                className={`h-[138px] w-auto select-none object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.9)] ${
                  humanWon ? '' : 'opacity-70 grayscale-[65%] -rotate-6'
                }`}
              />
              {!humanWon && (
                <span
                  aria-hidden="true"
                  className="absolute -right-2 bottom-2 rounded-lg border border-rose-400/70 bg-black/85 px-2 py-0.5 font-mono text-[11px] font-black tracking-wider text-rose-300 shadow-lg rotate-6"
                >
                  R.I.P.
                </span>
              )}
            </div>
          )}

          {/* Reason Copy */}
          <p className="mt-1 max-w-[340px] text-sm font-semibold leading-snug text-[#e2e8f0]">
            {reasonText}
          </p>

          {/* Compact Run Summary */}
          <div className="mt-4 grid w-full grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-black/40 p-3 text-center">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#94a3b8]">
                Round
              </div>
              <div className="mt-0.5 font-mono text-base font-black text-white tabular-nums">
                {game.round}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#94a3b8]">
                Turns
              </div>
              <div className="mt-0.5 font-mono text-base font-black text-white tabular-nums">
                {game.turn}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#94a3b8]">
                Final Cash
              </div>
              <div
                className={`mt-0.5 font-mono text-base font-black tabular-nums ${
                  (showcasePlayer?.cash ?? 0) < 0
                    ? 'text-rose-400'
                    : humanWon
                      ? 'text-[#fde047]'
                      : 'text-emerald-300'
                }`}
              >
                {formatMoney(showcasePlayer?.cash ?? 0)}
              </div>
            </div>
          </div>

          {!humanWon && winner && (
            <p className="mt-2.5 text-xs text-[#98a0b8]">
              Last crew standing: <strong className="text-white">{winner.name}</strong> (
              <span className="font-mono text-emerald-300 tabular-nums">
                {formatMoney(winner.cash)}
              </span>
              )
            </p>
          )}

          {/* Action Buttons: Start New Game or Load Game */}
          <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onNewGame}
              className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#f5b942] px-5 py-3 text-sm font-black uppercase tracking-wide text-[#11131a] shadow-[0_8px_24px_rgba(245,185,66,0.4)] transition-transform hover:brightness-110 active:scale-[0.97]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Start New Game</span>
            </button>
            <button
              type="button"
              onClick={onLoadGame}
              className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-[#3b445e] bg-[#1a2030] px-5 py-3 text-sm font-black uppercase tracking-wide text-white transition-colors hover:border-[#f5b942]/70 hover:bg-[#232b40] active:scale-[0.97]"
            >
              <FolderOpen className="h-4 w-4 text-[#f5b942]" />
              <span>
                Load Game{savedSlotCount > 0 ? ` (${savedSlotCount})` : ''}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
