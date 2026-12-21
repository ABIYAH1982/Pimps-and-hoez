import { useState } from 'react';
import { Compass, Crown, Eye, ShieldAlert, X } from 'lucide-react';
import { COLS, ROWS, SIDE_ACCENT } from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import { getCityTurfDominance, TURF_TOLL_RATES } from '../game/turf';
import type { Coord, GameState, Piece, Player, Side } from '../game/types';

interface TurfRadarModalProps {
  game: GameState;
  onClose: () => void;
  onNavigateToSide?: (side: Side, coord?: Coord) => void;
}

function formatMoney(n: number): string {
  return n < 0 ? `-$${Math.abs(n).toLocaleString()}` : `$${n.toLocaleString()}`;
}

export function TurfRadarModal({ game, onClose, onNavigateToSide }: TurfRadarModalProps) {
  const [selectedSide, setSelectedSide] = useState<Side | 'ALL'>('ALL');
  const cityDominance = getCityTurfDominance(game.pieces, game.players);

  const quadrants: Side[] = ['North', 'East', 'South', 'West'];

  const getPiecesAt = (side: Side, coord: Coord): Piece[] => {
    return game.pieces.filter((pc) => pc.side === side && pc.coord === coord);
  };

  const handleTileClick = (side: Side, coord: Coord) => {
    if (onNavigateToSide) {
      onNavigateToSide(side, coord);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-2 sm:p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="turf-radar-title"
    >
      <div className="celebrate-card flex max-h-[95vh] w-full max-w-[860px] flex-col overflow-hidden rounded-3xl border-2 border-[#f5b942]/65 bg-[#121622] shadow-[0_24px_80px_rgba(0,0,0,0.92)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#262c3f] bg-[#181d2c] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-400/50 bg-amber-950/50 text-xl shadow-[0_0_12px_rgba(245,185,66,0.3)]">
              🛰️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="turf-radar-title" className="font-display text-base font-black uppercase tracking-wide text-white sm:text-lg">
                  City Turf Radar
                </h2>
                <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  Drone View
                </span>
              </div>
              <p className="text-[11px] text-[#98a0b8]">
                Real-time city map · Dominance (3+ crew = Street Toll + 15% rival earnings cut) · Tap any block to pan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Turf Radar"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#1e2436] text-[#98a0b8] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter Bar / Quick stats */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262c3f] bg-[#141824] px-4 py-2 sm:px-6">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#98a0b8]">
            <Compass className="h-3.5 w-3.5 text-amber-400" />
            <span>Filter District:</span>
            <div className="flex rounded-lg border border-[#2b334a] bg-[#0d1017] p-0.5 text-[11px]">
              {(['ALL', 'North', 'East', 'South', 'West'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSide(s)}
                  className={`rounded px-2 py-0.5 font-bold transition-all ${
                    selectedSide === s
                      ? 'bg-[#f5b942] text-[#11131a] shadow-sm'
                      : 'text-[#94a3b8] hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#98a0b8]">
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Crown className="h-3 w-3 text-amber-400" /> Dominance = 3+ Crew
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Rivals pay entry toll + 15% of earnings</span>
          </div>
        </div>

        {/* 4 Quadrants Grid */}
        <div className="overflow-y-auto p-3 sm:p-5">
          <div
            className={`grid gap-3 sm:gap-4 ${
              selectedSide === 'ALL' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-[500px] mx-auto'
            }`}
          >
            {quadrants
              .filter((s) => selectedSide === 'ALL' || selectedSide === s)
              .map((side) => {
                const dom = cityDominance[side];
                const accent = SIDE_ACCENT[side];
                const ownerMeta = dom.owner ? CREW_THEME_META[dom.owner.crewTheme ?? dom.owner.homeSide] : null;

                return (
                  <div
                    key={side}
                    className={`relative flex flex-col rounded-2xl border-2 p-3 transition-shadow ${
                      dom.owner
                        ? 'border-amber-400/60 bg-gradient-to-b from-[#1c1f2e] via-[#141723] to-[#0d0f17] shadow-[0_4px_24px_rgba(245,185,66,0.12)]'
                        : 'border-[#293043] bg-[#141723]'
                    }`}
                  >
                    {/* District Title Bar */}
                    <div className="flex items-center justify-between border-b border-[#252c3d] pb-2">
                      <div className="flex items-center gap-2">
                        <span className={`font-display text-sm font-black uppercase tracking-wide ${accent.text}`}>
                          {side} Side
                        </span>
                        <span className="rounded bg-white/5 px-1.5 py-0.5 text-[9.5px] font-bold text-[#98a0b8]">
                          {accent.tag}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 font-mono text-[11px] font-bold text-amber-300">
                        <span>Toll:</span>
                        <span>${TURF_TOLL_RATES[side]}</span>
                      </div>
                    </div>

                    {/* Dominance Badge */}
                    <div className="my-2">
                      {dom.owner && ownerMeta ? (
                        <div
                          className="flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-xs font-bold"
                          style={{
                            borderColor: ownerMeta.borderHex,
                            backgroundColor: ownerMeta.bgTint,
                            color: ownerMeta.textColor,
                          }}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <Crown className="h-4 w-4 shrink-0 text-amber-400" />
                            <span className="truncate">
                              LOCKED by {dom.owner.name} ({dom.crewCount} Crew)
                            </span>
                          </div>
                          <span className="shrink-0 font-mono text-[10.5px] font-black uppercase tracking-wider text-amber-300">
                            +${dom.tollAmount} Toll · 15% Cut
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between rounded-xl border border-white/5 bg-black/20 px-2.5 py-1 text-[11px] text-[#98a0b8]">
                          <span className="flex items-center gap-1 text-[#64748b]">
                            <ShieldAlert className="h-3 w-3" /> Contested Territory
                          </span>
                          <span className="text-[10px] text-[#475569]">
                            {dom.totalPiecesOnSide} {dom.totalPiecesOnSide === 1 ? 'piece' : 'pieces'} active
                          </span>
                        </div>
                      )}
                    </div>

                    {/* 4x4 Mini Grid Map */}
                    <div className="grid grid-cols-4 gap-1 rounded-xl border border-white/5 bg-[#090b10] p-1.5">
                      {ROWS.map((r) =>
                        COLS.map((c) => {
                          const coord: Coord = `${r}${c}`;
                          const piecesHere = getPiecesAt(side, coord);
                          const hasPiece = piecesHere.length > 0;

                          return (
                            <button
                              key={coord}
                              type="button"
                              onClick={() => handleTileClick(side, coord)}
                              title={`${side} ${coord}: ${
                                hasPiece
                                  ? piecesHere.map((p) => `${game.players[p.ownerId]?.name} (${p.role})`).join(', ')
                                  : 'Empty tile'
                              } — tap to pan board here`}
                              className={`group relative flex h-11 flex-col items-center justify-between rounded-lg border p-0.5 transition-all hover:scale-105 active:scale-95 ${
                                hasPiece
                                  ? 'border-amber-400/40 bg-gradient-to-b from-[#242c3f] to-[#121622] shadow-sm'
                                  : 'border-white/5 bg-[#0e111a] hover:border-white/20'
                              }`}
                            >
                              <span className="self-start pl-0.5 font-mono text-[8.5px] font-bold text-[#64748b]">
                                {coord}
                              </span>

                              {hasPiece && (
                                <div className="flex -space-x-1.5 overflow-hidden">
                                  {piecesHere.slice(0, 2).map((pc) => {
                                    const pOwner = game.players[pc.ownerId];
                                    const art = pOwner ? getPieceArtwork(pOwner.crewTheme ?? pOwner.homeSide, pc.role) : null;
                                    const color = pOwner?.color ?? '#f5b942';

                                    return (
                                      <div
                                        key={pc.id}
                                        className="relative flex h-6 w-6 items-center justify-center rounded-full border bg-black/80"
                                        style={{ borderColor: color }}
                                      >
                                        {art ? (
                                          <img
                                            src={art}
                                            alt={pc.role}
                                            className="h-5 w-auto object-contain"
                                          />
                                        ) : (
                                          <span className="text-[10px]">
                                            {pc.role === 'Pimp' ? '🎩' : pc.role === 'Kingpin' ? '👑' : '👠'}
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              <span className="self-end pr-0.5 text-[8px] font-mono text-[#475569] group-hover:text-amber-400">
                                ↗
                              </span>
                            </button>
                          );
                        }),
                      )}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* City Faction Standings Leaderboard */}
          <div className="mt-4 rounded-2xl border border-[#2b334a] bg-[#151926] p-3 sm:p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-white">
                Factions &amp; Turf Dominance
              </span>
              <span className="text-[11px] text-[#98a0b8]">
                Round {game.round} · Turn {game.turn}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
              {game.players.map((p) => {
                const pMeta = CREW_THEME_META[p.crewTheme ?? p.homeSide];
                const piecesAlive = game.pieces.filter((pc) => pc.ownerId === p.id).length;
                const turfsOwned = quadrants.filter((s) => cityDominance[s].owner?.id === p.id);

                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-2.5 text-xs transition-colors ${
                      p.eliminated
                        ? 'border-[#2a2e3d] bg-black/30 opacity-45'
                        : 'border-[#333d56] bg-[#10131d]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold truncate" style={{ color: pMeta.textColor }}>
                        {p.name}
                      </span>
                      {p.hasCar && (
                        <span title="Owns Faction Car" className="text-xs">
                          🚗
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[#94a3b8]">{piecesAlive} Crew</span>
                      <span
                        className={`font-black tabular-nums ${
                          p.cash < 0 ? 'text-rose-400' : 'text-emerald-300'
                        }`}
                      >
                        {formatMoney(p.cash)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[10px]">
                      {turfsOwned.length > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-bold text-amber-300">
                          <Crown className="h-2.5 w-2.5" /> Locks: {turfsOwned.join(', ')}
                        </span>
                      ) : (
                        <span className="text-[#64748b]">No turf locked yet</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-[#262c3f] bg-[#141824] px-4 py-3 sm:px-6">
          <p className="text-[11px] text-[#98a0b8]">
            Tip: Lock down 3+ crew on a side to collect entry tolls and take 15% of every dollar rivals earn over there.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[42px] items-center justify-center rounded-xl bg-[#f5b942] px-5 text-xs font-black uppercase tracking-wide text-[#11131a] shadow-md transition-transform hover:brightness-110 active:scale-95"
          >
            Back to Game
          </button>
        </div>
      </div>
    </div>
  );
}
