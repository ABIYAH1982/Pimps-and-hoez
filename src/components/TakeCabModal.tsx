import { useState } from 'react';
import { X, Check } from 'lucide-react';
import { COORDS, ROLE_META, SIDES } from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { piecesAt } from '../game/engine';
import { OUTCOMES } from '../game/outcomes';
import { getPieceArtwork } from '../game/pieceArt';
import type { Coord, GameState, Piece, Player, Side } from '../game/types';
import { SIDE_BOARD_THEMES } from './BoardSideBackdrop';

interface TakeCabModalProps {
  game: GameState;
  player: Player;
  pieces: Piece[];
  onConfirm: (pieceId: number, targetSide: Side, targetCoord: Coord) => void;
  onClose: () => void;
}

const DISTRICT_NAMES: Record<Side, { name: string; desc: string; badge: string }> = {
  North: { name: 'North District', desc: 'Uptown Lounges & Luxury Penthouses', badge: 'UPTOWN' },
  West: { name: 'West District', desc: 'Sunset Strip & Westside Dice Corners', badge: 'WESTSIDE' },
  South: { name: 'South District', desc: 'Southside Stash Houses & Club Strips', badge: 'SOUTHSIDE' },
  East: { name: 'East District', desc: 'High Stakes Docks & Rackets (High Multiplier)', badge: 'HARBOR' },
};

export function TakeCabModal({
  game,
  player,
  pieces,
  onConfirm,
  onClose,
}: TakeCabModalProps) {
  const crewTheme = player.crewTheme ?? player.homeSide;
  const initialPiece = pieces[0] ?? null;
  const [selectedPieceId, setSelectedPieceId] = useState<number>(initialPiece ? initialPiece.id : 0);
  const selectedPiece = pieces.find((p) => p.id === selectedPieceId) ?? pieces[0];

  const [destSide, setDestSide] = useState<Side>(
    selectedPiece?.side === 'North' ? 'East' : selectedPiece ? selectedPiece.side : 'North',
  );
  const [destCoord, setDestCoord] = useState<Coord>('C1');

  const cabFare = 250;
  const canAfford = player.cash >= cabFare;

  // Occupancy at destination: max 2 pieces per square
  const occupantsAtDest = piecesAt(game, destSide, destCoord);
  const isSelfAtDest = selectedPiece && selectedPiece.side === destSide && selectedPiece.coord === destCoord;
  const effectiveOccupants = isSelfAtDest
    ? occupantsAtDest.filter((p) => p.id !== selectedPiece.id)
    : occupantsAtDest;
  const isSquareFull = effectiveOccupants.length >= 2;

  // Active jobs warning if switching sides
  const pieceJobsOnCurrentSide =
    selectedPiece && selectedPiece.side !== destSide
      ? (player.sideJobs[selectedPiece.side] ?? []).filter((j) => j.pieceId === selectedPiece.id)
      : [];

  const handleHailCab = () => {
    if (!canAfford || !selectedPiece || isSquareFull) return;
    onConfirm(selectedPiece.id, destSide, destCoord);
  };

  const selectedMeta = selectedPiece ? ROLE_META[selectedPiece.role] : null;
  const selectedName = selectedPiece
    ? getPieceDisplayName(selectedPiece, selectedMeta?.label ?? 'Crew')
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cab-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="celebrate-card flex max-h-[94dvh] w-full max-w-[620px] flex-col overflow-hidden rounded-2xl border-2 border-[#facc15] bg-[#0c1018] shadow-[0_24px_80px_rgba(0,0,0,0.95),0_0_50px_rgba(250,204,21,0.3)]">
        {/* Yellow Taxi Header */}
        <div className="relative overflow-hidden border-b border-[#2b3547] bg-gradient-to-r from-[#2a2106] via-[#1a1708] to-[#121622] px-4 py-3 sm:px-5 sm:py-3.5">
          {/* Checkered Taxi Banner Accent */}
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 h-1.5 w-full bg-[repeating-linear-gradient(45deg,#facc15,#facc15_10px,#000_10px,#000_20px)] opacity-85"
          />

          <div className="flex items-start justify-between gap-3 pt-1">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#facc15] text-base text-black shadow-[0_0_12px_rgba(250,204,21,0.5)]">
                  🚕
                </span>
                <span className="text-[11px] font-black uppercase tracking-widest text-[#fde047]">
                  Street Cab Dispatch · $250 Flat Fare
                </span>
              </div>
              <h2
                id="cab-modal-title"
                className="mt-0.5 font-display text-xl sm:text-2xl font-black text-white"
              >
                Call a Taxi Ride
              </h2>
              <p className="mt-0.5 text-[12px] text-[#cbd5e1]">
                Pick your passenger and choose any open street corner in any district. On arrival, you pick a Mystery Card!
              </p>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cab dispatch"
                className="rounded-lg border border-white/15 bg-black/40 p-1.5 text-slate-300 hover:border-[#facc15] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="rounded-md border border-[#facc15]/40 bg-[#1e1906] px-2 py-0.5 text-[11px] font-bold text-[#fde047]">
                Cash: ${player.cash.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3.5 text-slate-200">
          {!canAfford && (
            <div className="rounded-xl border border-red-500/50 bg-red-950/40 p-3 text-center text-xs font-bold text-red-300">
              ⚠️ Cab fare is $250. You currently have ${player.cash}. Earn more cash before hailing a taxi!
            </div>
          )}

          {/* Step 1: Select Piece */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[12px] font-black uppercase tracking-wider text-[#fde047]">
                1. Select Passenger ({pieces.length} Available)
              </span>
              <span className="text-[11px] text-[#94a3b8]">
                Tap piece to ride
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {pieces.map((pc) => {
                const meta = ROLE_META[pc.role];
                const name = getPieceDisplayName(pc, meta.label);
                const art = getPieceArtwork(crewTheme, pc.role);
                const isSelected = selectedPieceId === pc.id;
                const sideTheme = SIDE_BOARD_THEMES[pc.side];

                return (
                  <button
                    key={pc.id}
                    type="button"
                    onClick={() => setSelectedPieceId(pc.id)}
                    className={`group relative flex items-center gap-2 rounded-xl border-2 p-2 text-left transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'border-[#facc15] bg-gradient-to-br from-[#2a2206] to-[#161a24] shadow-[0_0_16px_rgba(250,204,21,0.35)]'
                        : 'border-[#263044] bg-[#121622] hover:border-[#facc15]/60 hover:bg-[#181e2e]'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#facc15] text-[10px] font-black text-black">
                        ✓
                      </span>
                    )}
                    <div className="flex h-11 w-10 shrink-0 items-end justify-center overflow-hidden rounded-lg border border-white/10 bg-[#090d16] pb-0.5">
                      {art ? (
                        <img
                          src={art}
                          alt={name}
                          className="h-10 w-auto object-contain"
                        />
                      ) : (
                        <span className="text-lg">{meta.icon}</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-black text-white">
                        {name}
                      </div>
                      <div className="text-[10px] font-bold text-[#94a3b8]">
                        {meta.label} · <span className={sideTheme.subtitleTextClass}>{pc.side} {pc.coord}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Destination District */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[12px] font-black uppercase tracking-wider text-[#fde047]">
                2. Select Destination District
              </span>
              <span className="text-[11px] text-[#94a3b8]">
                {DISTRICT_NAMES[destSide].name}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SIDES.map((side) => {
                const info = DISTRICT_NAMES[side];
                const isSelected = destSide === side;
                const isCurrentSide = selectedPiece && selectedPiece.side === side;
                const theme = SIDE_BOARD_THEMES[side];

                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setDestSide(side)}
                    className={`relative rounded-xl border-2 p-2.5 text-left transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'border-[#facc15] bg-gradient-to-br from-[#2a2206] to-[#151c2a] shadow-[0_0_16px_rgba(250,204,21,0.3)]'
                        : 'border-[#263044] bg-[#121622] hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#fde047]">
                        {info.badge}
                      </span>
                      {isCurrentSide && (
                        <span className="rounded bg-sky-950 px-1 py-0.5 text-[9px] font-extrabold text-sky-300">
                          Current
                        </span>
                      )}
                    </div>
                    <div className={`mt-0.5 text-[14px] font-black ${theme.titleTextClass}`}>
                      {side}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-[10px] text-[#94a3b8]">
                      {info.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Destination Street Corner Grid */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[12px] font-black uppercase tracking-wider text-[#fde047]">
                3. Choose Drop-Off Square on {destSide}
              </span>
              <span className="text-[11px] text-[#94a3b8]">
                Selected: <strong className="text-white">{destSide} {destCoord}</strong>
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {COORDS.map((c) => {
                const isSelected = destCoord === c;
                const occ = piecesAt(game, destSide, c);
                const isSelf = selectedPiece && selectedPiece.side === destSide && selectedPiece.coord === c;
                const countOther = isSelf ? occ.filter((p) => p.id !== selectedPiece.id).length : occ.length;
                const full = countOther >= 2;

                // Preview street outcome label for this corner
                const roleForOutcome = selectedPiece?.role ?? 'Pimp';
                const squareOutcome = OUTCOMES[destSide]?.[roleForOutcome]?.[c];
                const previewLabel = squareOutcome?.label ?? '';

                return (
                  <button
                    key={c}
                    type="button"
                    disabled={full}
                    onClick={() => setDestCoord(c)}
                    className={`relative flex flex-col justify-between rounded-xl border-2 p-2 text-left transition-all ${
                      full
                        ? 'cursor-not-allowed border-rose-900/60 bg-[#160d10] opacity-45'
                        : isSelected
                          ? 'border-[#facc15] bg-gradient-to-br from-[#332608] via-[#211a08] to-[#131b29] shadow-[0_0_16px_rgba(250,204,21,0.4)] ring-2 ring-[#facc15]/30'
                          : 'border-[#263044] bg-[#121622] hover:border-[#facc15]/60 hover:bg-[#181f2f]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-mono text-[14px] font-black ${isSelected ? 'text-[#facc15]' : 'text-white'}`}>
                        {c}
                      </span>
                      {full ? (
                        <span className="text-[9px] font-black uppercase text-rose-400">
                          Full (2/2)
                        </span>
                      ) : isSelf ? (
                        <span className="rounded bg-sky-950 px-1 py-0.2 text-[9px] font-bold text-sky-300">
                          Here
                        </span>
                      ) : occ.length === 1 ? (
                        <span className="rounded bg-amber-950/70 px-1 py-0.2 text-[9px] font-bold text-amber-300">
                          1/2
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold text-emerald-400">
                          Open
                        </span>
                      )}
                    </div>

                    <div className="mt-1 line-clamp-1 text-[10px] font-medium text-[#94a3b8]" title={previewLabel}>
                      {previewLabel || 'Street Corner'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Job Forfeiture Alert if changing sides */}
          {pieceJobsOnCurrentSide.length > 0 && (
            <div className="rounded-xl border border-amber-500/50 bg-amber-950/30 p-2.5 text-xs text-amber-200">
              ⚠️ <strong>Warning:</strong> Moving to {destSide} will forfeit {selectedName}&apos;s active job(s) on {selectedPiece.side}:{' '}
              <span className="font-bold underline">{pieceJobsOnCurrentSide.map((j) => j.label).join(', ')}</span>.
            </div>
          )}

          {/* Ride Summary Banner */}
          <div className="flex items-center justify-between rounded-xl border border-[#facc15]/35 bg-[#171407] p-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">🚕</span>
              <div>
                <div className="font-bold text-white">
                  Transport {selectedName} → {destSide} {destCoord}
                </div>
                <div className="text-[11px] text-[#fde047]">
                  Draws 4 Mystery Cards on arrival · Only chosen card revealed
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-[#94a3b8]">Cost</div>
              <div className="font-mono text-base font-black text-[#facc15]">$250</div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-[#263248] bg-[#090d16] px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#33415c] bg-[#141b29] px-4 py-2.5 text-xs font-bold text-slate-300 hover:border-slate-400 hover:text-white"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleHailCab}
            disabled={!canAfford || !selectedPiece || isSquareFull}
            className={`flex items-center gap-2 rounded-xl border-2 px-5 py-2.5 font-display text-[15px] font-black uppercase tracking-wide transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${
              canAfford && !isSquareFull
                ? 'border-[#facc15] bg-gradient-to-r from-[#eab308] via-[#ca8a04] to-[#a16207] text-black shadow-[0_6px_22px_rgba(250,204,21,0.4)] hover:brightness-110'
                : 'border-[#33415c] bg-[#1a2233] text-slate-400'
            }`}
          >
            <span>🚕</span>
            <span>Hail Taxi & Ride ($250)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
