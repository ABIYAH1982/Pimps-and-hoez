import { X } from 'lucide-react';
import { ROLE_META, SIDES } from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { getCarDestinations, piecesAt } from '../game/engine';
import { getPieceArtwork } from '../game/pieceArt';
import type { Coord, GameState, Piece, Player, Side } from '../game/types';
import { SIDE_BOARD_THEMES } from './BoardSideBackdrop';
import { PIMP_MOBILE_STYLES, PimpMobileCar } from './PimpMobileCar';

interface CarRideCharacterModalProps {
  game: GameState;
  player: Player;
  pieces: Piece[];
  currentRiderId: number | null;
  onPickCharacter: (piece: Piece) => void;
  onCancelRide?: () => void;
  onClose: () => void;
}

/**
 * Step 1 of Take a Ride: Before drawing a card, pick which character walks out
 * and climbs into your custom Pimp Mobile.
 */
export function CarRideCharacterModal({
  game,
  player,
  pieces,
  currentRiderId,
  onPickCharacter,
  onCancelRide,
  onClose,
}: CarRideCharacterModalProps) {
  const carTheme = player.crewTheme ?? player.homeSide;
  const baseCar = PIMP_MOBILE_STYLES[carTheme] ?? PIMP_MOBILE_STYLES.North;
  const carName = player.carCustom?.carName?.trim() || baseCar.modelName;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="car-ride-char-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="celebrate-card flex max-h-[90dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border-2 border-[#38bdf8]/75 bg-[#0f1420] shadow-[0_24px_70px_rgba(0,0,0,0.92),0_0_40px_rgba(56,189,248,0.22)]">
        {/* Luxury Car Showcase Header */}
        <div className="relative overflow-hidden border-b border-[#263248] bg-gradient-to-br from-[#10273a] via-[#0f1726] to-[#1a1426] px-4 pb-3 pt-3.5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-10 h-32 w-32 rounded-full opacity-30 blur-2xl"
            style={{ backgroundColor: player.color }}
          />
          <div className="relative flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#7dd3fc]">
                Take a Ride · Before You Draw
              </div>
              <h2
                id="car-ride-char-title"
                className="mt-0.5 font-display text-xl font-black text-white"
              >
                Who&apos;s Getting in the Whip?
              </h2>
              <p className="mt-0.5 text-[12px] text-[#b4c2d9]">
                Pick a character to walk to <strong className="text-[#fde047]">{carName}</strong>,
                then draw your card and pick any side of the board.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close take a ride popup"
              className="rounded-lg border border-white/15 bg-black/35 p-1.5 text-slate-300 hover:border-[#38bdf8] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative mt-2.5 flex items-center justify-center rounded-xl border border-white/10 bg-[#080d16]/75 py-2.5">
            <PimpMobileCar
              theme={carTheme}
              custom={player.carCustom}
              className="h-[58px] w-auto sm:h-[66px]"
            />
            <span
              className="pointer-events-none absolute bottom-1.5 h-[6px] w-40 rounded-full opacity-75 blur-[3px]"
              style={{ backgroundColor: player.color }}
            />
          </div>
        </div>

        {/* Character Cards */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {pieces.map((pc) => {
              const meta = ROLE_META[pc.role];
              const name = getPieceDisplayName(pc, meta.label);
              const art = getPieceArtwork(carTheme, pc.role);
              const isCurrent = currentRiderId === pc.id;
              const sideTheme = SIDE_BOARD_THEMES[pc.side];
              const jobsOnPiece = (game.players[player.id]?.sideJobs[pc.side] ?? []).filter(
                (j) => j.pieceId === pc.id,
              );

              return (
                <button
                  key={pc.id}
                  type="button"
                  onClick={() => onPickCharacter(pc)}
                  className={`group flex items-center gap-3 rounded-xl border-2 p-2.5 text-left transition-all active:scale-[0.98] ${
                    isCurrent
                      ? 'border-[#fde047] bg-gradient-to-br from-[#2a2310] via-[#1b2234] to-[#112436] shadow-[0_0_20px_rgba(250,204,21,0.28)]'
                      : 'border-[#2b3750] bg-gradient-to-br from-[#161e2e] to-[#101622] hover:border-[#38bdf8] hover:shadow-[0_0_18px_rgba(56,189,248,0.24)]'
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
                        <span className="shrink-0 rounded bg-[#fde047] px-1.5 py-0.5 text-[9.5px] font-black uppercase text-[#111]">
                          In Car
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
                        <span className="text-emerald-300">
                          💼 {jobsOnPiece.length} Job{jobsOnPiece.length === 1 ? '' : 's'}
                        </span>
                      )}
                      <span className="font-bold text-[#7dd3fc] group-hover:text-white">
                        Walk to car →
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#263248] bg-[#0b101a] px-4 py-2.5">
          {currentRiderId !== null && onCancelRide ? (
            <button
              type="button"
              onClick={onCancelRide}
              className="rounded-lg border border-rose-500/50 bg-rose-950/50 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-900/70"
            >
              Get Out of Car
            </button>
          ) : (
            <span className="text-[11px] font-medium text-[#8ba0be]">
              Riding ends your turn (no square action)
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#33415c] bg-[#1a2234] px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:border-[#38bdf8] hover:text-white"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

interface CarRideSideModalProps {
  game: GameState;
  player: Player;
  riderPiece: Piece;
  drawnCard: Coord;
  onSelectSide: (destSide: Side) => void;
  onSwitchToWalk: () => void;
}

/**
 * Step 2 of Take a Ride: After drawing a card (e.g. A4) with a character already
 * inside the Pimp Mobile, choose which side (North, East, South, West) to cruise to!
 */
export function CarRideSideModal({
  game,
  player,
  riderPiece,
  drawnCard,
  onSelectSide,
  onSwitchToWalk,
}: CarRideSideModalProps) {
  const carTheme = player.crewTheme ?? player.homeSide;
  const baseCar = PIMP_MOBILE_STYLES[carTheme] ?? PIMP_MOBILE_STYLES.North;
  const carName = player.carCustom?.carName?.trim() || baseCar.modelName;
  const meta = ROLE_META[riderPiece.role];
  const riderName = getPieceDisplayName(riderPiece, meta.label);
  const riderArt = getPieceArtwork(carTheme, riderPiece.role);
  const legalCarDests = getCarDestinations(game, riderPiece);
  const legalSet = new Set(legalCarDests.map((d) => d.side));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="car-ride-side-title"
    >
      <div className="celebrate-card flex max-h-[92dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border-2 border-[#f5b942]/80 bg-[#0e131f] shadow-[0_24px_75px_rgba(0,0,0,0.92),0_0_46px_rgba(245,185,66,0.22)]">
        {/* Top Hero: Character + Whip + Drawn Coordinate Card */}
        <div className="relative overflow-hidden border-b border-[#29344c] bg-gradient-to-br from-[#1d2236] via-[#0f1727] to-[#261a11] px-4 pb-3.5 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#fde047]">
                {riderName} is in {carName}
              </div>
              <h2
                id="car-ride-side-title"
                className="mt-0.5 font-display text-xl font-black leading-tight text-white"
              >
                Pick Which Side to Pull Up To
              </h2>
              <p className="mt-0.5 text-[12px] text-[#b4c2d9]">
                Drive straight to <strong className="font-mono text-[#f5b942]">{drawnCard}</strong> on
                any open side and step out in style.
              </p>
            </div>

            {/* Shining Drawn Coordinate Card */}
            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-[#f5b942] bg-gradient-to-b from-[#33240d] to-[#171108] shadow-[0_0_24px_rgba(245,185,66,0.45)]">
              <span className="text-[9px] font-black uppercase tracking-widest text-[#fde047]/80">
                Card
              </span>
              <span className="font-mono text-2xl font-black leading-none text-[#fde047]">
                {drawnCard}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#070b13]/75 px-3 py-2">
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
            <PimpMobileCar
              theme={carTheme}
              custom={player.carCustom}
              className="h-[52px] w-auto sm:h-[58px]"
            />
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

            return (
              <button
                key={side}
                type="button"
                disabled={!available}
                onClick={() => available && onSelectSide(side)}
                style={
                  available
                    ? { background: theme.headerGradient }
                    : undefined
                }
                className={`group relative overflow-hidden rounded-xl border-2 px-3.5 py-3 text-left transition-all ${
                  available
                    ? 'border-[#38bdf8]/80 shadow-[0_6px_18px_rgba(0,0,0,0.5)] hover:scale-[1.02] hover:border-[#fde047] hover:shadow-[0_0_24px_rgba(250,204,21,0.35)] active:scale-[0.98]'
                    : 'cursor-not-allowed border-[#262e42] bg-[#121622]/70 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-lg font-black uppercase leading-none text-white">
                      {side}
                    </div>
                    <div className={`mt-0.5 text-[10.5px] font-bold uppercase tracking-wide ${theme.subtitleTextClass}`}>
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
                <div className="mt-2 flex items-center justify-between text-[11px] font-extrabold">
                  <span className={available ? 'text-[#7dd3fc] group-hover:text-[#fde047]' : 'text-slate-400'}>
                    {isSameSpot
                      ? 'Already on this spot'
                      : isFull
                        ? 'Square Full (2/2)'
                        : `Drive to ${side} ${drawnCard} →`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#29344c] bg-[#0b101a] px-4 py-2.5">
          <span className="text-[11px] font-medium text-[#8ba0be]">
            Ends turn on arrival · no square outcome
          </span>
          <button
            type="button"
            onClick={onSwitchToWalk}
            className="rounded-lg border border-[#3a455e] bg-[#192030] px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-[#f5b942] hover:text-white"
          >
            Pick Another Piece / Walk
          </button>
        </div>
      </div>
    </div>
  );
}
