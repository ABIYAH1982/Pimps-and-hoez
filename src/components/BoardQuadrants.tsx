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
import { BoardSideBackdrop, SIDE_BOARD_THEMES, StreetAmbientLayer } from './BoardSideBackdrop';

interface BoardQuadrantsProps {
  state: GameState;
  selectedPiece: Piece | undefined;
  legalDests: MoveDest[];
  isPositioningBg: boolean;
  placingFreeHitSide?: Side | null;
  placingFreeHitAllowAnySide?: boolean;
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
  placingFreeHitSide = null,
  placingFreeHitAllowAnySide = false,
  hiddenPieceId,
  hiddenPieceIds,
  cryingPieceId,
  punchedPieceId,
  ridingCarPieceId,
  onCellClick,
  registerCellRef,
}: BoardQuadrantsProps) {
  const cityDominance = getCityTurfDominance(state.pieces, state.players);

  return (
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      {SIDES.map((side) => {
        const theme = SIDE_BOARD_THEMES[side];
        const isActiveBlock = selectedPiece?.side === side;
        const sidePieces = state.pieces.filter((pc) => pc.side === side);
        const dom = cityDominance[side];

        return (
          <section
            key={side}
            id={`quad-${side}`}
            aria-label={`${side} Side`}
            style={{
              background: theme.containerGradient,
              boxShadow: isActiveBlock ? undefined : theme.glowShadow,
            }}
            className={`relative scroll-mt-24 rounded-2xl border-2 p-2 pb-6 transition-all duration-200 sm:p-2.5 sm:pb-7 ${
              isActiveBlock ? theme.borderActive : theme.borderIdle
            }`}
          >
            {/* Sharp, Unblurred Vibrant City / Barrio / Hood / West Coast Skyline Backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[14px]"
            >
              <BoardSideBackdrop side={side} />
            </div>

            {/* Animated Blowing Papers, Street Flyers & Rolling Hood Tumbleweeds */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[8] overflow-hidden rounded-[14px]"
            >
              <StreetAmbientLayer side={side} />
            </div>

            <div className="relative z-10">
              {/* Big District Marquee Header */}
              <div
                style={{ background: theme.headerGradient }}
                className="mb-1.5 overflow-hidden rounded-xl border border-white/25 px-2.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.45)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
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
                  <div className="shrink-0 text-right">
                    <span className="inline-block rounded-lg border border-white/20 bg-black/45 px-2 py-0.5 font-mono text-[11px] font-black tabular-nums text-white shadow">
                      {sidePieces.length} PCS
                    </span>
                  </div>
                </div>

                {dom?.owner && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className="inline-flex max-w-full items-center gap-1 truncate rounded-lg border border-amber-400/80 bg-amber-500/25 px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-wide text-amber-300 shadow-[0_0_8px_rgba(245,185,66,0.3)]"
                      title={`${dom.owner.name} holds Turf Dominance (${dom.crewCount} crew) — Rivals pay $${dom.tollAmount} entry toll & 15% of earnings on ${side}`}
                    >
                      👑 {dom.owner.name} (${dom.tollAmount} Toll · 15% Cut)
                    </span>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  style={{ background: theme.accentBarGradient }}
                  className="mt-1.5 h-[2.5px] w-full rounded-full opacity-90"
                />
              </div>

              <div className="mb-2 rounded-lg border border-white/20 bg-black/50 px-2 py-0.5 text-[10px] font-bold leading-snug text-white shadow-sm">
                Hire: H.I.T ${getBuyCost(side, 'HIT')} · BG ${getBuyCost(side, 'BG')} · Pimp $
                {getBuyCost(side, 'Pimp')}
              </div>

              {/* 4x4 Beveled 3D City Block Grid */}
              <div className="grid grid-cols-4 gap-1 sm:gap-1.5">
                {COORDS.map((coord) => {
                  const legal = legalDests.find((d) => d.side === side && d.coord === coord);
                  const isSelectedPieceHere =
                    selectedPiece?.side === side && selectedPiece?.coord === coord;
                  const isTrailTo =
                    state.lastTrail?.toSide === side && state.lastTrail?.toCoord === coord;
                  const occ = state.pieces.filter((pc) => pc.side === side && pc.coord === coord);
                  const visibleOcc = occ.filter(
                    (pc) =>
                      (hiddenPieceId == null || pc.id !== hiddenPieceId) &&
                      (!hiddenPieceIds || !hiddenPieceIds.includes(pc.id)),
                  );

                  const isFreeHitAllowedSide =
                    Boolean(placingFreeHitSide) &&
                    (placingFreeHitAllowAnySide || side === placingFreeHitSide);
                  const isFreeHitOpen = isFreeHitAllowedSide && occ.length < 2;
                  const isFreeHitFull = Boolean(placingFreeHitSide) && (!isFreeHitAllowedSide || occ.length >= 2);

                  let cellStyle = theme.tileIdle;
                  if (legal) {
                    cellStyle = legal.moveType === 'car_ride' ? theme.tileCar : theme.tileLegal;
                  } else if (isPositioningBg) {
                    cellStyle = theme.tileBgPos;
                  } else if (isFreeHitOpen) {
                    cellStyle =
                      'border-black ring-2 ring-inset ring-emerald-300 bg-emerald-950/75 hover:ring-[#fde047] cell-legal-pulse text-white';
                  } else if (isFreeHitFull) {
                    cellStyle = `${theme.tileIdle} opacity-45`;
                  } else if (isTrailTo) {
                    cellStyle = theme.tileTrailTo;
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
                        legal
                          ? ', legal move'
                          : isPositioningBg
                            ? ', place bodyguard here'
                            : isFreeHitOpen
                              ? ', place free hoe in training here'
                              : isFreeHitFull
                                ? ', unavailable for free hoe in training'
                                : ''
                      }`}
                      className={`relative flex min-h-[68px] sm:min-h-[76px] flex-col justify-between rounded-[10px] border-[3px] border-black px-1.5 py-1 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_10px_rgba(0,0,0,0.42)] transition-transform duration-150 ease-out active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] ${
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
                            const ownerShort = own ? shortPlayerName(own) : 'Player';
                            const isBoss = pc.role === 'Pimp' || pc.role === 'Kingpin';
                            const squadHasAk = isBoss && Boolean(own?.hasAk47 || pc.hasAk47);
                            const squadHasGun = isBoss && Boolean(own?.hasGun || own?.hasAk47 || pc.hasGun || pc.hasAk47);
                            const squadBullets = squadHasGun ? (own?.bullets ?? pc.bullets ?? 0) : 0;
                            if (art) {
                              const heightCls =
                                visibleOcc.length === 1
                                  ? 'h-[52px] sm:h-[58px]'
                                  : 'h-[42px] sm:h-[46px]';
                              const widthPedestal = visibleOcc.length === 1 ? 'w-10' : 'w-8';
                              return (
                                <span
                                  key={pc.id}
                                  title={`${own?.name ?? 'Player'} · ${displayLabel} (${meta.label})${squadHasAk ? ' · Squad AK-47' : squadHasGun ? ' · Squad Gun' : ''} · ${pc.shots}/${GAME_CONFIG.MAX_SHOTS} shots`}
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
                                    {isInWhip && (
                                      <span
                                        title="Seated inside the Pimp Mobile — draw a card to drive!"
                                        className="absolute -top-3.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#38bdf8] bg-[#0b1f33]/95 px-1.5 py-0.5 font-mono text-[8px] font-black leading-none text-[#7dd3fc] shadow-[0_2px_10px_rgba(56,189,248,0.65)]"
                                      >
                                        IN CAR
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
                                    className="mt-0.5 max-w-[78px] truncate rounded bg-black/70 px-1 py-[1px] font-mono text-[7.5px] font-black leading-none tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]"
                                  >
                                    {isPunched ? '😵 ' : isCrying ? '😭 ' : ''}
                                    {shortDisplay}
                                  </span>
                                  <span
                                    style={{ borderColor: `${ownerColor}66` }}
                                    className="mt-[1px] max-w-[78px] truncate rounded border bg-[#0b0e16]/90 px-1 py-[1px] font-sans text-[7px] font-bold leading-none text-white/95 shadow-sm"
                                  >
                                    {ownerShort}
                                  </span>

                                  {(squadHasGun || pc.shots > 0) && (
                                    <span className="mt-0.5 flex items-center justify-center gap-0.5">
                                      {squadHasGun && (
                                        <span
                                          title={`Squad ${squadHasAk ? 'AK-47' : 'Gun'} (${squadBullets} shared bullet(s))`}
                                          className={`rounded-full border bg-[#111520]/95 px-1 text-[7.5px] font-black leading-[12px] shadow-md ${
                                            squadHasAk
                                              ? 'border-[#fb923c]/80 text-[#fdba74]'
                                              : 'border-[#f5b942]/70 text-[#fde047]'
                                          }`}
                                        >
                                          {squadHasAk ? '🔥' : '🔫'}
                                          {squadBullets > 0 ? squadBullets : ''}
                                        </span>
                                      )}
                                      {pc.shots > 0 && (
                                        <span
                                          title={`${pc.shots} of ${GAME_CONFIG.MAX_SHOTS} shots`}
                                          className="rounded-full border border-white/40 bg-[#dc2626] px-1 text-[7.5px] font-black leading-[12px] text-white shadow-md"
                                        >
                                          {pc.shots}
                                        </span>
                                      )}
                                    </span>
                                  )}
                                </span>
                              );
                            }
                            return (
                              <span
                                key={pc.id}
                                title={`${own?.name ?? 'Player'} · ${displayLabel} (${meta.label})${squadHasGun ? ` · Squad ${squadHasAk ? 'AK-47' : 'Gun'} (${squadBullets} shared bullets)` : ''} · ${pc.shots}/${GAME_CONFIG.MAX_SHOTS} shots`}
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
                                <span className="max-w-[66px] truncate">{ownerShort} · {shortDisplay}</span>
                                {squadHasGun && (
                                  <span
                                    title={`Squad ${squadHasAk ? 'AK-47' : 'Gun'} (${squadBullets} shared bullets)`}
                                  >
                                    {squadHasAk ? '🔥' : '🔫'}
                                    {squadBullets > 0 ? squadBullets : ''}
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
                      ) : isFreeHitOpen ? (
                        <div className="text-center text-[10px] font-extrabold tracking-wide text-emerald-300">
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
