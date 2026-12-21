import { ArrowUpCircle, Briefcase, HeartCrack, MapPin, X } from 'lucide-react';
import { GAME_CONFIG, ROLE_META, SIDE_ACCENT, SIDES } from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { getPieceArtwork } from '../game/pieceArt';
import type { Piece, Player, Role } from '../game/types';

export interface UpgradeablePieceItem {
  piece: Piece;
  upg: { cost: number; nextRole: Role };
}

interface UpgradePieceModalProps {
  player: Player;
  upgradeablePieces: UpgradeablePieceItem[];
  onUpgradePiece: (
    piece: Piece,
    upg: { cost: number; nextRole: Role },
    hadLove: boolean,
    clearedJobCount: number,
  ) => void;
  onClose: () => void;
}

export function UpgradePieceModal({
  player,
  upgradeablePieces,
  onUpgradePiece,
  onClose,
}: UpgradePieceModalProps) {
  const crewTheme = player.crewTheme ?? player.homeSide;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Choose Character to Upgrade"
    >
      <div className="flex max-h-[92vh] w-full max-w-[560px] flex-col overflow-hidden rounded-[16px] border border-[#f5b942]/70 bg-[#161923] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2f3447] bg-[#1b1f2d] px-4 py-3">
          <div className="flex items-center gap-2">
            <ArrowUpCircle className="h-5 w-5 text-[#f5b942]" />
            <div>
              <h2 className="font-display text-lg font-black tracking-tight text-white">
                Choose Character to Upgrade
              </h2>
              <p className="text-[11.5px] font-semibold text-[#98a0b8]">
                Cash:{' '}
                <span
                  className={`font-mono font-extrabold ${
                    player.cash < 0 ? 'text-[#f87171]' : 'text-[#4ade80]'
                  }`}
                >
                  {player.cash < 0
                    ? `-$${Math.abs(player.cash).toLocaleString()}`
                    : `$${player.cash.toLocaleString()}`}
                </span>{' '}
                · Pick carefully if you have multiple crew on the same side!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Upgrade modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#2f3447] bg-[#1f2330] text-[#f3f5fa] hover:border-[#f5b942]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-4 py-3.5">
          {upgradeablePieces.length === 0 ? (
            <div className="rounded-xl border border-[#2f3447] bg-[#10131c] p-4 text-center text-xs font-bold text-[#98a0b8]">
              No upgradeable crew pieces right now (H.I.T., Hoe, or Pimp needed).
            </div>
          ) : (
            upgradeablePieces.map(({ piece, upg }) => {
              const affordable = player.cash >= upg.cost;
              const acc = SIDE_ACCENT[piece.side];
              const art = getPieceArtwork(crewTheme, piece.role);
              const nextArt = getPieceArtwork(crewTheme, upg.nextRole);
              const pieceName = getPieceDisplayName(piece, ROLE_META[piece.role].label);
              const curMeta = ROLE_META[piece.role];
              const nextMeta = ROLE_META[upg.nextRole];

              const allJobsForPiece = SIDES.flatMap((s) =>
                (player.sideJobs[s] ?? [])
                  .filter((j) => j.pieceId === piece.id)
                  .map((j) => ({ side: s, ...j })),
              );
              const loveJobs = allJobsForPiece.filter((j) =>
                /fall in love/i.test(j.label || ''),
              );
              const otherJobs = allJobsForPiece.filter(
                (j) => !/fall in love/i.test(j.label || ''),
              );
              const clearsLove = piece.role === 'HIT' && upg.nextRole === 'Hoe' && loveJobs.length > 0;

              return (
                <div
                  key={piece.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    affordable
                      ? 'border-[#f5b942]/45 bg-[#111521]'
                      : 'border-[#2f3447] bg-[#0e111a] opacity-75'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    {/* Left: Portrait + Name + Badges */}
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex shrink-0 items-end gap-1 rounded-xl border border-white/10 bg-black/35 px-2.5 py-2">
                        {art ? (
                          <img
                            src={art}
                            alt={pieceName}
                            className="h-14 w-auto object-contain"
                          />
                        ) : (
                          <span className="text-2xl">{curMeta.icon}</span>
                        )}
                        <span className="mb-4 text-xs font-black text-[#f5b942]">→</span>
                        {nextArt ? (
                          <img
                            src={nextArt}
                            alt={nextMeta.label}
                            className="h-14 w-auto object-contain opacity-90"
                          />
                        ) : (
                          <span className="text-2xl">{nextMeta.icon}</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-sm font-black text-white">
                            {pieceName}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-black uppercase ${acc.tint} ${acc.text}`}
                          >
                            <MapPin className="h-2.5 w-2.5" />
                            {piece.side} · {piece.coord}
                          </span>
                        </div>

                        <div className="mt-0.5 text-xs font-extrabold text-[#fde047]">
                          {curMeta.label} → {nextMeta.label}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
                          {(piece.role === 'Pimp' || piece.role === 'Kingpin') &&
                            (player.hasGun || player.hasAk47 || piece.hasGun || piece.hasAk47) && (
                            <span
                              className={`rounded border px-1.5 py-0.5 ${
                                player.hasAk47 || piece.hasAk47
                                  ? 'border-[#fb923c]/60 bg-[#3a1d10] text-[#fdba74]'
                                  : 'border-[#f5b942]/50 bg-[#2a2211] text-[#fde047]'
                              }`}
                            >
                              {player.hasAk47 || piece.hasAk47 ? '🔥 AK-47' : '🔫 Gun'}
                              {(player.bullets ?? piece.bullets ?? 0) > 0
                                ? ` (${player.bullets ?? piece.bullets ?? 0})`
                                : ''}
                            </span>
                          )}
                          <span className="rounded bg-[#22283a] px-1.5 py-0.5 text-[#cbd5e1]">
                            Shots: {piece.shots}/{GAME_CONFIG.MAX_SHOTS}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Upgrade Action */}
                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={() => onUpgradePiece(piece, upg, clearsLove, otherJobs.length)}
                      className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[10px] px-4 py-2 text-xs font-black uppercase tracking-wide transition-all active:scale-[0.98] ${
                        affordable
                          ? 'bg-[#f5b942] text-[#111] shadow-md hover:brightness-110'
                          : 'cursor-not-allowed border border-[#2f3447] bg-[#1a1f2d] text-[#7c859e]'
                      }`}
                    >
                      <span>
                        {affordable
                          ? `Upgrade ($${upg.cost.toLocaleString()})`
                          : `Need $${upg.cost.toLocaleString()}`}
                      </span>
                    </button>
                  </div>

                  {/* Jobs / Traits Row so you know exactly which piece holds jobs */}
                  <div className="mt-2.5 border-t border-white/10 pt-2 text-[11px]">
                    {clearsLove && (
                      <div className="mb-1.5 flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-950/60 px-2.5 py-1.5 font-bold text-emerald-200">
                        <HeartCrack className="h-3.5 w-3.5 shrink-0 text-pink-300" />
                        <span>
                          In Love (-$100/4t) — <strong>Cleared automatically</strong> when upgraded to Hoe!
                        </span>
                      </div>
                    )}

                    {otherJobs.length > 0 ? (
                      <div className="flex items-start gap-1.5 rounded-lg border border-[#f87171]/45 bg-[#2a1216] px-2.5 py-1.5 font-bold text-[#fecaca]">
                        <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f87171]" />
                        <span>
                          <strong>Will lose {otherJobs.length} Job{otherJobs.length > 1 ? 's' : ''}</strong>{' '}
                          when upgraded:{' '}
                          {otherJobs
                            .map(
                              (j) =>
                                `${j.side} ${j.label} (${j.val >= 0 ? `+$${j.val}` : `-$${Math.abs(j.val)}`}/${j.interval}t)`,
                            )
                            .join(', ')}
                        </span>
                      </div>
                    ) : !clearsLove ? (
                      <div className="text-[10.5px] font-semibold text-[#8e97b2]">
                        ✨ 0 active jobs on this character
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-[#2f3447] bg-[#1b1f2d] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[10px] border border-[#2f3447] bg-[#242938] px-4 py-2 text-xs font-extrabold text-white hover:border-[#f5b942]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
