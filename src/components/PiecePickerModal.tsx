import { useMemo, useState } from 'react';
import { Car, MapPin, X } from 'lucide-react';
import { GAME_CONFIG, ROLE_META, SIDE_ACCENT, SIDES } from '../game/config';
import { getCarDestinations, getLegalDestinations } from '../game/engine';
import { getPieceDisplayName } from '../game/customization';
import { CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import { sfx } from '../game/sound';
import type { Coord, GameState, MoveDest, Piece, Player, Side } from '../game/types';
import { PIMP_MOBILE_STYLES, PimpMobileCar } from './PimpMobileCar';

interface PiecePickerModalProps {
  game: GameState;
  player: Player;
  pieces: Piece[];
  drawnCard: Coord;
  initialUseCar: boolean;
  onSelectPiece: (piece: Piece, useCar: boolean) => void;
  onDriveToSide?: (piece: Piece, destSide: Side) => void;
  onClose: () => void;
}

export function PiecePickerModal({
  game,
  player,
  pieces,
  drawnCard,
  initialUseCar,
  onSelectPiece,
  onDriveToSide,
  onClose,
}: PiecePickerModalProps) {
  const [useCarMode, setUseCarMode] = useState(
    player.hasCar && (initialUseCar || pieces.length === 1),
  );
  const [sideFilter, setSideFilter] = useState<'ALL' | Side>('ALL');

  const crewTheme = player.crewTheme ?? player.homeSide;
  const themeMeta = CREW_THEME_META[crewTheme];
  const carStyle = PIMP_MOBILE_STYLES[crewTheme] ?? PIMP_MOBILE_STYLES.North;

  const pieceMeta = useMemo(() => {
    return pieces.map((pc) => {
      const normalDests = getLegalDestinations(game, pc);
      const carDests: MoveDest[] = player.hasCar ? getCarDestinations(game, pc) : [];
      const jobsHere = (player.sideJobs[pc.side] ?? []).filter((j) => j.pieceId === pc.id).length;
      const canMove = useCarMode ? carDests.length > 0 : normalDests.length > 0;
      return {
        piece: pc,
        normalCount: normalDests.length,
        carDests,
        carCount: carDests.length,
        jobsHere,
        canMove,
      };
    });
  }, [game, pieces, player, useCarMode]);

  const anyCarMove = useMemo(() => pieceMeta.some((m) => m.carCount > 0), [pieceMeta]);

  const occupiedSides = useMemo(() => {
    const present = new Set(pieces.map((p) => p.side));
    return SIDES.filter((s) => present.has(s));
  }, [pieces]);

  const visibleItems = useMemo(() => {
    const filtered =
      sideFilter === 'ALL' ? pieceMeta : pieceMeta.filter((m) => m.piece.side === sideFilter);
    return [...filtered].sort((a, b) => Number(b.canMove) - Number(a.canMove));
  }, [pieceMeta, sideFilter]);

  const movableCount = useMemo(() => pieceMeta.filter((m) => m.canMove).length, [pieceMeta]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-2.5"
      role="dialog"
      aria-modal="true"
      aria-label={`Choose a piece to move to ${drawnCard}`}
    >
      <div className="flex max-h-[92vh] w-full max-w-[700px] flex-col overflow-hidden rounded-[16px] border border-[#f5b942]/65 bg-[#141722] shadow-2xl">
        {/* Header */}
        <div className="shrink-0 border-b border-[#2f3447] bg-[#191d2b] px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#98a0b8]">
                  You Drew
                </span>
                <span className="shiny-card-text font-display text-2xl font-black leading-none tracking-wide">
                  {drawnCard}
                </span>
                <span className="rounded bg-[#262c3f] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#cbd5e1]">
                  {movableCount}/{pieces.length} Can Move
                </span>
              </div>
              <h2 className="mt-1 font-display text-base font-extrabold leading-tight text-white sm:text-lg">
                {useCarMode ? 'Drive Any Piece Anywhere' : 'Pick a Piece to Move'}
              </h2>
              <p className="mt-0.5 text-[11.5px] text-[#98a0b8]">
                {useCarMode
                  ? `Tap a side button below a piece to drive your ${carStyle.modelName} to ${drawnCard} (no square action).`
                  : `Scroll through your crew and tap who you want to send to ${drawnCard}.`}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close piece picker"
              className="shrink-0 rounded-[8px] border border-[#2f3447] bg-[#1f2330] p-1.5 text-[#f3f5fa] hover:border-[#f5b942]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Car Preview & Controls */}
          {(player.hasCar || occupiedSides.length > 1) && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              {occupiedSides.length > 1 ? (
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setSideFilter('ALL')}
                    className={`rounded-[7px] border px-2 py-1 text-[10.5px] font-extrabold transition-colors ${
                      sideFilter === 'ALL'
                        ? 'border-[#f5b942] bg-[#f5b942]/20 text-[#fde047]'
                        : 'border-[#2f3447] bg-[#11151f] text-[#98a0b8] hover:text-white'
                    }`}
                  >
                    All ({pieces.length})
                  </button>
                  {occupiedSides.map((s) => {
                    const count = pieces.filter((p) => p.side === s).length;
                    const acc = SIDE_ACCENT[s];
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSideFilter(s)}
                        className={`rounded-[7px] border px-2 py-1 text-[10.5px] font-extrabold transition-colors ${
                          sideFilter === s
                            ? `${acc.ring} ${acc.tint} ${acc.text}`
                            : 'border-[#2f3447] bg-[#11151f] text-[#98a0b8] hover:text-white'
                        }`}
                      >
                        {s} ({count})
                      </button>
                    );
                  })}
                </div>
              ) : player.hasCar ? (
                <div className="flex items-center gap-2 rounded-lg border border-[#38bdf8]/35 bg-[#101c28] px-2.5 py-1">
                  <PimpMobileCar theme={crewTheme} custom={player.carCustom} className="h-7 w-auto" />
                  <span className="text-[10.5px] font-extrabold text-[#bae6fd]">
                    {player.carCustom?.carName?.trim() || carStyle.modelName}
                  </span>
                </div>
              ) : (
                <div />
              )}

              {player.hasCar && anyCarMove && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.draw();
                    setUseCarMode((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
                    useCarMode
                      ? 'border-[#7dd3fc] bg-[#38bdf8] text-[#091522]'
                      : 'border-[#38bdf8]/65 bg-[#132c3d] text-[#7dd3fc] hover:bg-[#193b52]'
                  }`}
                >
                  <Car className="h-3.5 w-3.5" />
                  <span>{useCarMode ? 'Car Mode ON (Switch to Walk)' : 'Drive Custom Car'}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Character Cards Grid (split into side blocks when spread across multiple sides) */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
          {(sideFilter === 'ALL' && occupiedSides.length > 1
            ? occupiedSides.map((s) => ({
                side: s as Side | null,
                items: visibleItems.filter((m) => m.piece.side === s),
              }))
            : [{ side: sideFilter === 'ALL' ? null : sideFilter, items: visibleItems }]
          ).map(({ side: sectionSide, items }) => {
            const sectionAcc = sectionSide ? SIDE_ACCENT[sectionSide] : null;
            return (
              <div
                key={sectionSide ?? 'all'}
                className={
                  sectionAcc
                    ? `rounded-[14px] border p-2.5 ${sectionAcc.ring} ${sectionAcc.tint}`
                    : ''
                }
              >
                {sectionSide && sectionAcc && (
                  <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
                    <span
                      className={`font-display text-xs font-black uppercase tracking-wide ${sectionAcc.text}`}
                    >
                      {sectionSide} Side
                    </span>
                    <span className="rounded bg-black/35 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#e2e8f0]">
                      {items.length} {items.length === 1 ? 'piece' : 'pieces'}
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                  {items.map(({ piece, normalCount, carDests, jobsHere, canMove }) => {
              const roleMeta = ROLE_META[piece.role];
              const acc = SIDE_ACCENT[piece.side];
              const artTheme = player.crewTheme ?? piece.side;
              const art = getPieceArtwork(artTheme, piece.role);
              const showDirectCarBtns = useCarMode && onDriveToSide && carDests.length > 0;

              return (
                <div
                  key={piece.id}
                  className={`group relative flex flex-col items-center overflow-hidden rounded-[12px] border-2 px-2 pb-2.5 pt-2 text-center transition-transform ${
                    !canMove
                      ? 'border-[#2f3447] bg-[#11141e] opacity-45 grayscale'
                      : useCarMode
                        ? 'bg-[#12202d]'
                        : 'bg-[#1a1f2e]'
                  }`}
                  style={
                    canMove
                      ? {
                          borderColor: useCarMode ? '#38bdf8' : themeMeta.borderHex,
                          backgroundImage: useCarMode
                            ? 'linear-gradient(180deg, rgba(56,189,248,0.18) 0%, #131b26 70%)'
                            : `linear-gradient(180deg, ${themeMeta.bgTint} 0%, #161a26 70%)`,
                        }
                      : undefined
                  }
                >
                  <button
                    type="button"
                    disabled={!canMove && !(useCarMode && normalCount > 0)}
                    onClick={() => {
                      if (!canMove && !(useCarMode && normalCount > 0)) return;
                      sfx.draw();
                      onSelectPiece(piece, useCarMode);
                    }}
                    className="flex w-full flex-col items-center text-center focus:outline-none"
                  >
                    {/* Side + Square Badge */}
                    <span
                      className={`absolute left-1.5 top-1.5 z-10 inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-[9px] font-black uppercase ${acc.tint} ${acc.text}`}
                    >
                      <MapPin className="h-2.5 w-2.5" />
                      {piece.side[0]}·{piece.coord}
                    </span>

                    {/* Armed / Shots badges */}
                    <div className="absolute right-1.5 top-1.5 z-10 flex items-center gap-1">
                      {(piece.role === 'Pimp' || piece.role === 'Kingpin') &&
                        (player.hasGun || player.hasAk47 || piece.hasGun || piece.hasAk47) && (
                        <span
                          title={`Squad ${player.hasAk47 || piece.hasAk47 ? 'AK-47' : 'Gun'} (${player.bullets ?? piece.bullets ?? 0} shared bullet(s))`}
                          className={`rounded border bg-[#1a160c]/95 px-1 py-0.5 font-mono text-[9px] font-black leading-none ${
                            player.hasAk47 || piece.hasAk47
                              ? 'border-[#fb923c]/70 text-[#fdba74]'
                              : 'border-[#f5b942]/60 text-[#fde047]'
                          }`}
                        >
                          {player.hasAk47 || piece.hasAk47 ? '🔥' : '🔫'}
                          {(player.bullets ?? piece.bullets ?? 0) > 0
                            ? `×${player.bullets ?? piece.bullets ?? 0}`
                            : ''}
                        </span>
                      )}
                      {piece.shots > 0 && (
                        <span className="rounded bg-[#e74c3c] px-1 py-0.5 font-mono text-[8.5px] font-black text-white">
                          {piece.shots}/{GAME_CONFIG.MAX_SHOTS}
                        </span>
                      )}
                    </div>

                    {/* Tall 3D Cutout Artwork */}
                    <div className="piece-3d-stage mt-2 flex h-[132px] w-full flex-col items-center justify-end sm:h-[146px]">
                      {art ? (
                        <>
                          <img
                            src={art}
                            alt=""
                            className="piece-3d-img relative z-10 h-[118px] w-auto select-none object-contain transition-transform duration-200 group-hover:scale-105 sm:h-[128px]"
                          />
                          <div className="-mt-2 flex w-16 flex-col items-center" aria-hidden="true">
                            <span
                              className="piece-3d-pedestal-top block h-[8px] w-full rounded-full"
                              style={{
                                background: `radial-gradient(ellipse at 35% 30%, #ffffffaa 0%, ${themeMeta.borderHex} 60%, #0f172a 100%)`,
                                boxShadow: `0 0 12px ${themeMeta.borderHex}aa`,
                              }}
                            />
                            <span className="piece-3d-pedestal-rim -mt-[4px] block h-[5px] w-[96%] rounded-full" />
                          </div>
                        </>
                      ) : (
                        <span className="text-5xl leading-none">{roleMeta.icon}</span>
                      )}
                    </div>

                    {/* Role & Custom Name Label */}
                    <div
                      className="mt-1.5 max-w-full truncate text-[13px] font-extrabold leading-tight"
                      style={{ color: !canMove ? '#94a3b8' : useCarMode ? '#7dd3fc' : '#ffffff' }}
                    >
                      {getPieceDisplayName(piece, roleMeta.label)}
                    </div>

                    {/* Location line */}
                    <div className="mt-0.5 font-mono text-[10px] font-bold text-[#98a0b8]">
                      {piece.customName?.trim() ? `${roleMeta.short} · ` : ''}
                      {piece.side} {piece.coord}
                    </div>
                  </button>

                  {jobsHere > 0 && (
                    <span className="mt-1 rounded border border-[#f5b942]/45 bg-[#f5b942]/15 px-1.5 py-0.5 font-mono text-[8.5px] font-black text-[#f5b942]">
                      {jobsHere} Job{jobsHere > 1 ? 's' : ''}
                    </span>
                  )}

                  {/* Direct Car Drive Destination Buttons when Car Mode is ON */}
                  {showDirectCarBtns && (
                    <div className="mt-1.5 grid w-full grid-cols-2 gap-1">
                      {carDests.map((dest) => (
                        <button
                          key={dest.side}
                          type="button"
                          onClick={() => onDriveToSide(piece, dest.side)}
                          className="rounded-md border border-[#7dd3fc]/65 bg-[#0f293d] px-1 py-1 font-mono text-[9.5px] font-black text-[#bae6fd] transition-colors hover:bg-[#38bdf8] hover:text-[#091522] active:scale-[0.97]"
                        >
                          🚗 {dest.side[0]}·{drawnCard}
                        </button>
                      ))}
                    </div>
                  )}

                  {!canMove && (
                    <span className="pointer-events-none absolute inset-x-1.5 top-1/2 -translate-y-1/2 rounded-md border border-[#f87171]/60 bg-black/85 px-1.5 py-1 font-mono text-[9.5px] font-black uppercase text-[#fca5a5]">
                      {useCarMode
                        ? 'No Open Spot'
                        : piece.coord === drawnCard
                          ? 'Already Here'
                          : 'Spot Full'}
                    </span>
                  )}
                  </div>
                );
              })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#2f3447] bg-[#191d2b] px-4 py-2.5">
          <div className="text-[11px] font-semibold text-[#98a0b8]">
            {useCarMode
              ? `Driving ends your turn immediately on ${drawnCard} with no square action.`
              : `Tap a card to jump straight to their side & move to ${drawnCard}.`}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-[8px] border border-[#2f3447] bg-[#1f2330] px-3 py-1.5 text-xs font-extrabold text-[#f3f5fa] hover:border-[#f5b942]"
          >
            View Board
          </button>
        </div>
      </div>
    </div>
  );
}
