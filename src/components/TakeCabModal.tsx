import { X } from 'lucide-react';
import { GAME_CONFIG, ROLE_META, SIDES } from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { getTaxiDestinations, piecesAt } from '../game/engine';
import { getPieceArtwork } from '../game/pieceArt';
import type { Coord, GameState, Piece, Player, Side } from '../game/types';
import { SIDE_BOARD_THEMES } from './BoardSideBackdrop';

interface TaxiRideCharacterModalProps {
  game: GameState;
  player: Player;
  pieces: Piece[];
  bookedPieceId: number | null;
  onPickCharacter: (piece: Piece) => void;
  onCancelRide?: () => void;
  onClose: () => void;
}

/**
 * Step 1 of the $250 Taxi Ride: Before drawing a card, pay $250 (once) and pick
 * which crew member hops into the taxi. Then draw your card and pick any side.
 */
export function TaxiRideCharacterModal({
  game,
  player,
  pieces,
  bookedPieceId,
  onPickCharacter,
  onCancelRide,
  onClose,
}: TaxiRideCharacterModalProps) {
  const crewTheme = player.crewTheme ?? player.homeSide;
  const fare = GAME_CONFIG.TAXI_RIDE_COST;
  const alreadyPaid = bookedPieceId !== null;
  const canAfford = alreadyPaid || player.cash >= fare;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="taxi-ride-char-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="celebrate-card flex max-h-[92dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border-2 border-[#facc15] bg-[#0c1018] shadow-[0_24px_80px_rgba(0,0,0,0.95),0_0_46px_rgba(250,204,21,0.28)]">
        {/* Checkered Yellow Taxi Header */}
        <div className="relative overflow-hidden border-b border-[#3a3316] bg-gradient-to-br from-[#2b2206] via-[#17150a] to-[#0f1522] px-4 pb-3.5 pt-4">
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 h-1.5 w-full bg-[repeating-linear-gradient(45deg,#facc15,#facc15_10px,#0a0a0a_10px,#0a0a0a_20px)] opacity-90"
          />
          <div className="flex items-start justify-between gap-2.5 pt-0.5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#facc15] text-base text-black shadow-[0_0_12px_rgba(250,204,21,0.45)]">
                  🚕
                </span>
                <span className="text-[11px] font-black uppercase tracking-widest text-[#fde047]">
                  Taxi Dispatch · ${fare} Flat Fare
                </span>
              </div>
              <h2
                id="taxi-ride-char-title"
                className="mt-1 font-display text-xl font-black text-white"
              >
                {alreadyPaid ? 'Switch Who Gets in the Taxi' : 'Pay $250 & Pick Who Rides'}
              </h2>
              <p className="mt-0.5 text-[12px] text-[#cbd5e1]">
                {alreadyPaid
                  ? 'Your $250 fare is already paid for this turn — switch riders for free, then draw a card.'
                  : 'Pay $250 before your turn draw, pick a piece, then draw a card and ride to that square on any open side. Your turn ends on arrival.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close taxi ride modal"
              className="rounded-lg border border-white/15 bg-black/40 p-1.5 text-slate-300 hover:border-[#facc15] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#facc15]/30 bg-black/45 px-3 py-2 text-xs">
            <span className="font-bold text-slate-300">
              Your Cash:{' '}
              <span className="font-mono font-black text-emerald-300">
                ${player.cash.toLocaleString()}
              </span>
            </span>
            <span
              className={`font-mono font-black ${
                alreadyPaid
                  ? 'text-[#fde047]'
                  : canAfford
                    ? 'text-[#facc15]'
                    : 'text-rose-400'
              }`}
            >
              {alreadyPaid
                ? '✓ $250 Fare Paid'
                : canAfford
                  ? `Fare: -$${fare} (After: $${(player.cash - fare).toLocaleString()})`
                  : `Need $${fare - player.cash} more`}
            </span>
          </div>
        </div>

        {/* Character Selection Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {!canAfford && (
            <div className="mb-3 rounded-xl border border-rose-500/45 bg-rose-950/40 px-3 py-2 text-xs font-bold text-rose-200">
              Taxi fare is ${fare}. Earn more cash before calling a cab.
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {pieces.map((pc) => {
              const meta = ROLE_META[pc.role];
              const name = getPieceDisplayName(pc, meta.label);
              const art = getPieceArtwork(crewTheme, pc.role);
              const isCurrent = bookedPieceId === pc.id;
              const sideTheme = SIDE_BOARD_THEMES[pc.side];
              const jobsOnPiece = (game.players[player.id]?.sideJobs[pc.side] ?? []).filter(
                (j) => j.pieceId === pc.id,
              );

              return (
                <button
                  key={pc.id}
                  type="button"
                  disabled={!canAfford}
                  onClick={() => canAfford && onPickCharacter(pc)}
                  className={`group flex items-center gap-3 rounded-xl border-2 p-2.5 text-left transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
                    isCurrent
                      ? 'border-[#facc15] bg-gradient-to-br from-[#332708] via-[#1f1c0e] to-[#121722] shadow-[0_0_20px_rgba(250,204,21,0.32)]'
                      : 'border-[#2c3347] bg-gradient-to-br from-[#161c29] to-[#10141e] hover:border-[#facc15] hover:shadow-[0_0_18px_rgba(250,204,21,0.22)]'
                  }`}
                >
                  <div className="flex h-16 w-14 shrink-0 items-end justify-center overflow-visible rounded-lg border border-white/10 bg-[#090d16] pb-1">
                    {art ? (
                      <img
                        src={art}
                        alt={name}
                        className="h-14 w-auto object-contain transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:scale-105"
                        style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.85))' }}
                      />
                    ) : (
                      <span className="text-2xl leading-none">{meta.icon}</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-display text-[14.5px] font-black text-white">
                        {name}
                      </span>
                      {isCurrent && (
                        <span className="shrink-0 rounded bg-[#facc15] px-1.5 py-0.5 text-[9.5px] font-black uppercase text-black">
                          In Taxi
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] font-bold text-[#9fb1cc]">
                      <span>{meta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className={sideTheme.subtitleTextClass}>
                        {pc.side} {pc.coord}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-semibold">
                      {(pc.role === 'Pimp' || pc.role === 'Kingpin') &&
                        (player.hasGun || player.hasAk47 || pc.hasGun || pc.hasAk47) && (
                        <span className={player.hasAk47 || pc.hasAk47 ? 'text-[#fdba74]' : 'text-[#fde047]'}>
                          {player.hasAk47 || pc.hasAk47 ? '🔥 AK-47' : '🔫 Armed'}
                          {(player.bullets ?? pc.bullets ?? 0) > 0
                            ? ` (${player.bullets ?? pc.bullets ?? 0})`
                            : ''}
                        </span>
                      )}
                      {jobsOnPiece.length > 0 && (
                        <span className="text-amber-300">
                          ⚠️ {jobsOnPiece.length} Job{jobsOnPiece.length === 1 ? '' : 's'} on {pc.side}
                        </span>
                      )}
                      <span className="font-bold text-[#fde047] group-hover:text-white">
                        {alreadyPaid ? 'Move to taxi →' : `Pay $${fare} & Ride →`}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2b3042] bg-[#0a0d14] px-4 py-2.5">
          {alreadyPaid && onCancelRide ? (
            <button
              type="button"
              onClick={onCancelRide}
              className="rounded-lg border border-rose-500/50 bg-rose-950/50 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-900/70"
            >
              Step Out (+${fare} Refund)
            </button>
          ) : (
            <span className="text-[11px] font-medium text-[#94a3b8]">
              Leaving a side forfeits that piece&apos;s jobs on the old side
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#3a4259] bg-[#191f2e] px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:border-[#facc15] hover:text-white"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

interface TaxiRideSideModalProps {
  game: GameState;
  player: Player;
  riderPiece: Piece;
  drawnCard: Coord;
  onSelectSide: (destSide: Side) => void;
  onRefundAndWalk: () => void;
}

/**
 * Step 2 of the $250 Taxi Ride: After drawing a card, choose which side of the board
 * (North, West, South, East) to ride to. Ends your turn immediately on arrival.
 */
export function TaxiRideSideModal({
  game,
  player,
  riderPiece,
  drawnCard,
  onSelectSide,
  onRefundAndWalk,
}: TaxiRideSideModalProps) {
  const crewTheme = player.crewTheme ?? player.homeSide;
  const meta = ROLE_META[riderPiece.role];
  const riderName = getPieceDisplayName(riderPiece, meta.label);
  const riderArt = getPieceArtwork(crewTheme, riderPiece.role);
  const legalTaxiDests = getTaxiDestinations(game, riderPiece);
  const legalSet = new Set(legalTaxiDests.map((d) => d.side));
  const fare = GAME_CONFIG.TAXI_RIDE_COST;
  const jobsOnCurrentSide = (game.players[player.id]?.sideJobs[riderPiece.side] ?? []).filter(
    (j) => j.pieceId === riderPiece.id,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="taxi-ride-side-title"
    >
      <div className="celebrate-card flex max-h-[92dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border-2 border-[#facc15] bg-[#0c1018] shadow-[0_24px_80px_rgba(0,0,0,0.95),0_0_48px_rgba(250,204,21,0.3)]">
        {/* Header with Drawn Card */}
        <div className="relative overflow-hidden border-b border-[#3a3316] bg-gradient-to-br from-[#2b2206] via-[#17150a] to-[#0f1522] px-4 pb-3.5 pt-4">
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 h-1.5 w-full bg-[repeating-linear-gradient(45deg,#facc15,#facc15_10px,#0a0a0a_10px,#0a0a0a_20px)] opacity-90"
          />
          <div className="flex items-center justify-between gap-3 pt-0.5">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-black uppercase tracking-wider text-[#fde047]">
                🚕 {riderName} in Taxi · ${fare} Paid
              </div>
              <h2
                id="taxi-ride-side-title"
                className="mt-0.5 font-display text-xl font-black leading-tight text-white"
              >
                Pick Which Side to Ride To
              </h2>
              <p className="mt-0.5 text-[12px] text-[#cbd5e1]">
                Go straight to <strong className="font-mono text-[#fde047]">{drawnCard}</strong> on
                any open side of the board — your turn ends on arrival.
              </p>
            </div>

            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-[#facc15] bg-gradient-to-b from-[#3b2d07] to-[#171207] shadow-[0_0_24px_rgba(250,204,21,0.45)]">
              <span className="text-[9px] font-black uppercase tracking-widest text-[#fde047]/80">
                Card
              </span>
              <span className="font-mono text-2xl font-black leading-none text-[#fde047]">
                {drawnCard}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center gap-3 rounded-xl border border-[#facc15]/25 bg-black/45 px-3 py-2">
            {riderArt && (
              <img
                src={riderArt}
                alt={riderName}
                className="h-12 w-auto object-contain"
                style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.85))' }}
              />
            )}
            <span aria-hidden="true" className="text-lg font-black text-[#fde047]">
              →
            </span>
            <span className="flex items-center gap-1.5 rounded-xl border border-[#facc15]/60 bg-[#facc15] px-3 py-1.5 font-display text-base font-black text-black shadow-[0_0_16px_rgba(250,204,21,0.4)]">
              <span>🚕</span>
              <span>CAB</span>
            </span>
          </div>
        </div>

        {/* 4 Side Destination Buttons */}
        <div className="grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto p-3.5 sm:grid-cols-2">
          {SIDES.map((side) => {
            const theme = SIDE_BOARD_THEMES[side];
            const isSameSpot = riderPiece.side === side && riderPiece.coord === drawnCard;
            const occ = piecesAt(game, side, drawnCard).length;
            const isFull = occ >= 2;
            const available = legalSet.has(side) && !isSameSpot && !isFull;
            const willForfeitJobs = side !== riderPiece.side && jobsOnCurrentSide.length > 0;

            return (
              <button
                key={side}
                type="button"
                disabled={!available}
                onClick={() => available && onSelectSide(side)}
                style={available ? { background: theme.headerGradient } : undefined}
                className={`group relative overflow-hidden rounded-xl border-2 px-3.5 py-3 text-left transition-all ${
                  available
                    ? 'border-[#facc15]/80 shadow-[0_6px_18px_rgba(0,0,0,0.5)] hover:scale-[1.02] hover:border-[#fde047] hover:shadow-[0_0_24px_rgba(250,204,21,0.35)] active:scale-[0.98]'
                    : 'cursor-not-allowed border-[#262e42] bg-[#121622]/70 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-lg font-black uppercase leading-none text-white">
                      {side}
                    </div>
                    <div
                      className={`mt-0.5 text-[10.5px] font-bold uppercase tracking-wide ${theme.subtitleTextClass}`}
                    >
                      {theme.districtTag}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-xl font-black leading-none text-[#fde047]">
                      {drawnCard}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] font-bold text-white/80 tabular-nums">
                      {occ}/2 used
                    </div>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] font-extrabold">
                  <span
                    className={
                      available ? 'text-[#fef08a] group-hover:text-white' : 'text-slate-400'
                    }
                  >
                    {isSameSpot
                      ? 'Already on this spot'
                      : isFull
                        ? 'Square Full (2/2)'
                        : `Ride to ${side} ${drawnCard} →`}
                  </span>
                  {available && willForfeitJobs && (
                    <span className="rounded bg-black/50 px-1.5 py-0.5 text-[9.5px] font-black text-amber-300">
                      Drops {riderPiece.side} job{jobsOnCurrentSide.length === 1 ? '' : 's'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2b3042] bg-[#0a0d14] px-4 py-2.5">
          <span className="text-[11px] font-medium text-[#94a3b8]">
            Ends turn on arrival · no square outcome
          </span>
          <button
            type="button"
            onClick={onRefundAndWalk}
            className="rounded-lg border border-[#3a4259] bg-[#191f2e] px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-[#facc15] hover:text-white"
          >
            Refund ${fare} &amp; Walk Instead
          </button>
        </div>
      </div>
    </div>
  );
}
