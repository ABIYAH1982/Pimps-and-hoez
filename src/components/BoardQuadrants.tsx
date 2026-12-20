import {
  COORDS,
  GAME_CONFIG,
  ROLE_META,
  SIDES,
  getBuyCost,
} from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { shortPlayerName } from '../game/engine';
import { getPieceArtwork } from '../game/pieceArt';
import { getCityTurfDominance } from '../game/turf';
import type { Coord, GameState, MoveDest, Piece, Side } from '../game/types';
import { BoardSideBackdrop, SIDE_BOARD_THEMES } from './BoardSideBackdrop';

interface BoardQuadrantsProps {
  state: GameState;
  selectedPiece: Piece | undefined;
  legalDests: MoveDest[];
  isPositioningBg: boolean;
  hiddenPieceId?: number | null;
  hiddenPieceIds?: number[] | null;
  cryingPieceId?: number | null;
  punchedPieceId?: number | null;
  ridingCarPieceId?: number | null;
  onCellClick: (side: Side, coord: Coord) => void;
  registerCellRef: (key: string, el: HTMLButtonElement | null) => void;
}

export function BoardQuadrants({
  state,
  selectedPiece,
  legalDests,
  isPositioningBg,
  hiddenPieceId,
  hiddenPieceIds,
  cryingPieceId,
  punchedPieceId,
  ridingCarPieceId,
  onCellClick,
  registerCellRef,
}: BoardQuadrantsProps) {
  return (
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      {SIDES.map((side) => {
        const theme = SIDE_BOARD_THEMES[side];
        const isActiveBlock = selectedPiece?.side === side;
        const sidePieces = state.pieces.filter((pc) => pc.side === side);
        const jobsOnSide = state.players.flatMap((p) =>
          (p.sideJobs[side] ?? []).map((job) => ({
            player: p,
            job,
            nextTurn: p.turnsTaken + job.counter,
            isNeg: job.val < 0 || /fall in love|drug habit/i.test(job.label),
          })),
        );

        return (
          <section
            key={side}
            id={`quad-${side}`}
            aria-label={`${side} Side`}
            style={{
              background: theme.containerGradient,
              boxShadow: isActiveBlock ? undefined : theme.glowShadow,
            }}
            className={`relative scroll-mt-24 overflow-hidden rounded-2xl border-2 p-2 transition-all duration-200 sm:p-2.5 ${
              isActiveBlock ? theme.borderActive : theme.borderIdle
            }`}
          >
            {/* Custom City / Barrio / Hood / West Coast Skyline Backdrop */}
            <BoardSideBackdrop side={side} />

            {/* Subtle dark contrast vignette so tiles and text always pop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30"
            />

            <div className="relative z-10">
              {/* Big District Marquee Header */}
              <div
                style={{ background: theme.headerGradient }}
                className="mb-1.5 overflow-hidden rounded-xl border border-white/15 px-2.5 py-1.5 backdrop-blur-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_12px_rgba(0,0,0,0.45)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2
                      className={`font-display text-xl font-black uppercase leading-none tracking-tight sm:text-2xl ${theme.titleTextClass}`}
                    >
                      {theme.sideTitle}
                    </h2>
                    <div
                      className={`mt-0.5 text-[10.5px] font-extrabold uppercase tracking-wider ${theme.subtitleTextClass}`}
                    >
                      {theme.districtTag}
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5 text-right">
                    {(() => {
                      const cityDominance = getCityTurfDominance(state.pieces, state.players);
                      const dom = cityDominance[side];
                      if (!dom.owner) return null;
                      return (
                        <span
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-400/80 bg-amber-500/25 px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-wide text-amber-300 shadow-[0_0_8px_rgba(245,185,66,0.3)]"
                          title={`${dom.owner.name} holds Turf Dominance (${dom.crewCount} crew) — Rivals pay $${dom.tollAmount} toll`}
                        >
                          👑 {dom.owner.name} (${dom.tollAmount} Toll)
                        </span>
                      );
                    })()}
                    <span className="inline-block rounded-lg border border-white/20 bg-black/45 px-2 py-0.5 font-mono text-[11px] font-black tabular-nums text-white shadow">
                      {sidePieces.length} PCS
                    </span>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  style={{ background: theme.accentBarGradient }}
                  className="mt-1.5 h-[2.5px] w-full rounded-full opacity-90"
                />
              </div>

              <div className="mb-1.5 rounded-lg border border-white/10 bg-black/45 px-2 py-0.5 text-[10px] font-bold leading-snug text-white/85 backdrop-blur-xs">
                Hire: H.I.T ${getBuyCost(side, 'HIT')} · BG ${getBuyCost(side, 'BG')} · Pimp $
                {getBuyCost(side, 'Pimp')} · Jobs: Specific Upfront + e/4t
              </div>

              {jobsOnSide.length > 0 && (
                <div className="mb-2 flex flex-col gap-1">
                  {jobsOnSide.map(({ player, job, nextTurn, isNeg }) => {
                    const shortOwner = shortPlayerName(player);
                    return (
                      <div
                        key={`${player.id}-${job.id}`}
                        className={`rounded-lg border px-2.5 py-1 text-[10.5px] font-extrabold leading-tight shadow ${
                          isNeg
                            ? 'border-[#e74c3c]/60 bg-[#3a1216]/90 text-[#ff9e96]'
                            : 'border-[#f5b942]/60 bg-[#2b200f]/90 text-[#fde047]'
                        }`}
                      >
                        {shortOwner}: {job.label} ({isNeg ? '-' : '+'}${Math.abs(job.val)} · T
                        {nextTurn})
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 4x4 Beveled 3D City Block Grid */}
              <div className="grid grid-cols-4 gap-1 sm:gap-1.5">
                {COORDS.map((coord) => {
                  const legal = legalDests.find((d) => d.side === side && d.coord === coord);
                  const isSelectedPieceHere =
                    selectedPiece?.side === side && selectedPiece?.coord === coord;
                  const isTrailFrom =
                    state.lastTrail?.fromSide === side && state.lastTrail?.fromCoord === coord;
                  const isTrailTo =
                    state.lastTrail?.toSide === side && state.lastTrail?.toCoord === coord;
                  const occ = state.pieces.filter((pc) => pc.side === side && pc.coord === coord);
                  const visibleOcc = occ.filter(
                    (pc) =>
                      (hiddenPieceId == null || pc.id !== hiddenPieceId) &&
                      (!hiddenPieceIds || !hiddenPieceIds.includes(pc.id)),
                  );

                  let cellStyle = theme.tileIdle;
                  if (legal) {
                    cellStyle = legal.moveType === 'car_ride' ? theme.tileCar : theme.tileLegal;
                  } else if (isPositioningBg) {
                    cellStyle = theme.tileBgPos;
                  } else if (isTrailTo) {
                    cellStyle = theme.tileTrailTo;
                  } else if (isTrailFrom) {
                    cellStyle = theme.tileTrailFrom;
                  } else if (isSelectedPieceHere && visibleOcc.length > 0) {
                    cellStyle = theme.tileSelected;
                  }

                  const hasArtwork = visibleOcc.some((pc) =>
                    Boolean(getPieceArtwork(state.players[pc.ownerId]?.crewTheme ?? pc.side, pc.role)),
                  );

                  return (
                    <button
                      key={coord}
                      ref={(el) => registerCellRef(`${side}:${coord}`, el)}
                      type="button"
                      onClick={() => onCellClick(side, coord)}
                      aria-label={`${side} ${coord}, ${occ.length} of 2 occupied${
                        legal ? ', legal move' : isPositioningBg ? ', place bodyguard here' : ''
                      }`}
                      className={`relative flex min-h-[68px] sm:min-h-[76px] flex-col justify-between rounded-[10px] border border-b-[3px] px-1.5 py-1 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_10px_rgba(0,0,0,0.48)] backdrop-blur-[2px] transition-transform duration-150 ease-out active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] ${
                        hasArtwork ? 'z-10 overflow-visible' : 'overflow-hidden'
                      } ${cellStyle}`}
                    >
                      <div className="flex items-center justify-between gap-0.5">
                        <span className="font-mono text-[11px] font-black leading-none tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                          {coord}
                        </span>
                        <span
                          className={`font-mono text-[9px] font-bold leading-none tabular-nums ${theme.coordTextClass} opacity-80`}
                        >
                          {visibleOcc.length}/2
                        </span>
                      </div>

                      {visibleOcc.length > 0 ? (
                        <div className="mt-0.5 flex flex-wrap items-end justify-center gap-1">
                          {visibleOcc.map((pc) => {
                            const own = state.players[pc.ownerId];
                            const meta = ROLE_META[pc.role];
                            const artTheme = own?.crewTheme ?? pc.side;
                            const art = getPieceArtwork(artTheme, pc.role);
                            const ownerColor = own?.color ?? '#f5b942';
                            const isCrying = cryingPieceId === pc.id;
                            const isPunched = punchedPieceId === pc.id;
                            const isInWhip = ridingCarPieceId === pc.id;
                            const displayLabel = getPieceDisplayName(pc, meta.label);
                            const shortDisplay = pc.customName?.trim()
                              ? pc.customName.trim()
                              : meta.short;
                            if (art) {
                              const heightCls =
                                visibleOcc.length === 1
                                  ? 'h-[52px] sm:h-[58px]'
                                  : 'h-[42px] sm:h-[46px]';
                              const widthPedestal = visibleOcc.length === 1 ? 'w-10' : 'w-8';
                              return (
                                <span
                                  key={pc.id}
                                  title={`${own?.name ?? 'Player'} · ${displayLabel} (${meta.label})${pc.hasGun ? ' · Armed' : ''} · ${pc.shots}/${GAME_CONFIG.MAX_SHOTS} shots`}
                                  className="piece-3d-stage relative inline-flex flex-col items-center justify-end"
                                >
                                  <span
                                    className={`relative z-20 inline-flex items-end justify-center ${
                                      isPunched
                                        ? 'bg-punch-recoil'
                                        : isCrying
                                          ? 'victim-cry-tremble'
                                          : 'piece-idle-bob'
                                    }`}
                                    style={
                                      !isCrying && !isPunched
                                        ? { animationDelay: `${(pc.id % 5) * 0.42}s` }
                                        : undefined
                                    }
                                  >
                                    <img
                                      src={art}
                                      alt={displayLabel}
                                      className={`piece-3d-img ${heightCls} w-auto select-none object-contain`}
                                    />
                                    {isPunched && (
                                      <>
                                        <span
                                          aria-hidden="true"
                                          className="pointer-events-none absolute -top-3.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#fb923c]/85 bg-[#2a1205]/95 px-1.5 py-0.5 font-mono text-[10px] font-black leading-none text-[#fdba74] shadow-[0_2px_10px_rgba(249,115,22,0.7)]"
                                        >
                                          😵 OOF!
                                        </span>
                                        <span
                                          aria-hidden="true"
                                          className="pointer-events-none absolute left-1/2 top-[44%] z-30 -translate-x-1/2 -translate-y-1/2 text-base leading-none drop-shadow-[0_0_8px_rgba(249,115,22,0.95)]"
                                        >
                                          💢
                                        </span>
                                      </>
                                    )}
                                    {isCrying && (
                                      <>
                                        <span
                                          aria-hidden="true"
                                          className="pointer-events-none absolute -top-3.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#38bdf8]/75 bg-[#0b192c]/95 px-1.5 py-0.5 text-[11px] leading-none shadow-[0_2px_8px_rgba(56,189,248,0.55)]"
                                        >
                                          😭
                                        </span>
                                        <span
                                          aria-hidden="true"
                                          className="tear-drop-left pointer-events-none absolute left-1 top-2.5 z-30 text-[10px] leading-none drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]"
                                        >
                                          💧
                                        </span>
                                        <span
                                          aria-hidden="true"
                                          className="tear-drop-right pointer-events-none absolute right-1 top-2.5 z-30 text-[10px] leading-none drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]"
                                          style={{ animationDelay: '0.24s' }}
                                        >
                                          💧
                                        </span>
                                        <span
                                          aria-hidden="true"
                                          className="tear-drop-left pointer-events-none absolute left-2 top-4 z-30 text-[8.5px] leading-none opacity-85"
                                          style={{ animationDelay: '0.45s' }}
                                        >
                                          💧
                                        </span>
                                      </>
                                    )}
                                    {pc.hasGun && (
                                      <span
                                        title={`Armed with Gun (${pc.bullets ?? 0} bullet(s) loaded)`}
                                        className="absolute -left-1 -top-0.5 z-30 rounded-full border border-[#f5b942]/70 bg-[#111520]/95 px-1 text-[8px] font-black leading-[13px] text-[#fde047] shadow-md"
                                      >
                                        🔫{(pc.bullets ?? 0) > 0 ? pc.bullets : ''}
                                      </span>
                                    )}
                                    {isInWhip && (
                                      <span
                                        title="Seated inside the Pimp Mobile — draw a card to drive!"
                                        className="absolute -top-3.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#38bdf8] bg-[#0b1f33]/95 px-1.5 py-0.5 font-mono text-[8px] font-black leading-none text-[#7dd3fc] shadow-[0_2px_10px_rgba(56,189,248,0.65)]"
                                      >
                                        IN CAR
                                      </span>
                                    )}
                                    {pc.shots > 0 && (
                                      <span className="absolute -right-1 -top-0.5 z-30 rounded-full border border-white/40 bg-[#dc2626] px-1 text-[7.5px] font-black leading-[13px] text-white shadow-md">
                                        {pc.shots}
                                      </span>
                                    )}
                                  </span>

                                  <span
                                    aria-hidden="true"
                                    className={`relative z-10 -mt-2 flex flex-col items-center ${widthPedestal}`}
                                  >
                                    {isCrying && (
                                      <span className="mb-0.5 h-1.5 w-10 rounded-full bg-[#38bdf8]/45 blur-[2px]" />
                                    )}
                                    <span
                                      style={{
                                        background: `radial-gradient(ellipse at 35% 30%, #ffffffaa 0%, ${ownerColor} 58%, #0f172a 100%)`,
                                        boxShadow: `0 0 10px ${ownerColor}aa`,
                                      }}
                                      className="piece-3d-pedestal-top block h-[9px] w-full rounded-full"
                                    />
                                    <span className="piece-3d-pedestal-rim -mt-[4px] block h-[6px] w-[96%] rounded-full" />
                                  </span>

                                  <span
                                    style={{
                                      color: isPunched ? '#fdba74' : isCrying ? '#7dd3fc' : ownerColor,
                                    }}
                                    className="mt-0.5 max-w-[78px] truncate font-mono text-[7.5px] font-black leading-none tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]"
                                  >
                                    {isPunched ? '😵 ' : isCrying ? '😭 ' : ''}
                                    {shortDisplay}
                                  </span>
                                </span>
                              );
                            }
                            return (
                              <span
                                key={pc.id}
                                title={`${own?.name ?? 'Player'} · ${displayLabel} (${meta.label})${pc.hasGun ? ` · Armed (${pc.bullets ?? 0} bullets)` : ''} · ${pc.shots}/${GAME_CONFIG.MAX_SHOTS} shots`}
                                style={{ borderColor: ownerColor }}
                                className={`inline-flex items-center gap-0.5 rounded-[6px] border-[1.5px] bg-[#12151e]/95 px-1.5 py-0.5 font-mono text-[8.5px] font-black leading-none text-white shadow-md ${
                                  isPunched
                                    ? 'bg-punch-recoil'
                                    : isCrying
                                      ? 'victim-cry-tremble'
                                      : ''
                                }`}
                              >
                                <span aria-hidden="true" className="text-[10.5px] leading-none">
                                  {isPunched ? '😵' : isCrying ? '😭' : meta.icon}
                                </span>
                                <span>{shortDisplay}</span>
                                {pc.hasGun && (
                                  <span title={`Armed (${pc.bullets ?? 0} bullets)`}>
                                    🔫{(pc.bullets ?? 0) > 0 ? pc.bullets : ''}
                                  </span>
                                )}
                                {pc.shots > 0 && (
                                  <span className="rounded-[3px] bg-[#e74c3c] px-1 text-[7.5px] text-white">
                                    {pc.shots}
                                  </span>
                                )}
                              </span>
                            );
                          })}
                        </div>
                      ) : isPositioningBg ? (
                        <div className="text-center text-[10px] font-extrabold tracking-wide text-[#7dd3fc]">
                          PLACE
                        </div>
                      ) : (
                        <div className="h-[14px]" />
                      )}

                      <div className="h-[2px]" />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
