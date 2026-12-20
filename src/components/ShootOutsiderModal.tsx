import { AlertTriangle, Crosshair, X } from 'lucide-react';
import { GAME_CONFIG, ROLE_META, SIDE_ACCENT } from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { getShootableTargetsForPiece, shortPlayerName } from '../game/engine';
import { CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import type { GameState, Player } from '../game/types';

interface ShootOutsiderModalProps {
  game: GameState;
  player: Player;
  onShootTarget: (shooterPieceId: number, targetPieceId: number) => void;
  onOpenBuyShop?: () => void;
  onClose: () => void;
}

export function ShootOutsiderModal({
  game,
  player,
  onShootTarget,
  onOpenBuyShop,
  onClose,
}: ShootOutsiderModalProps) {
  const armedBosses = game.pieces.filter(
    (pc) => pc.ownerId === player.id && (pc.role === 'Pimp' || pc.role === 'Kingpin') && pc.hasGun,
  );
  const crewTheme = player.crewTheme ?? player.homeSide;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shoot Outsider"
    >
      <div className="flex max-h-[92vh] w-full max-w-[520px] flex-col overflow-hidden rounded-[16px] border-2 border-[#ef4444]/75 bg-[#161923] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2f3447] bg-[#241217] px-4 py-3">
          <div className="flex items-center gap-2">
            <Crosshair className="h-5 w-5 text-[#f87171]" />
            <div>
              <h2 className="font-display text-lg font-black tracking-tight text-white">
                Shoot Outsider
              </h2>
              <p className="text-[11px] font-bold text-[#fca5a5]">
                Pre-Draw Action · 1 Shot Only · Ends Your Turn
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Shoot Outsider"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#2f3447] bg-[#1f2330] text-[#f3f5fa] hover:border-[#f5b942]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5">
          {/* Strict Rules Callout */}
          <div className="rounded-xl border border-[#f5b942]/50 bg-[#261a10] p-3 text-[11.5px] leading-snug text-[#fde68a]">
            <div className="flex items-center gap-1.5 font-black uppercase tracking-wide text-[#f5b942]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Strict Shooting Rules</span>
            </div>
            <ul className="mt-1.5 space-y-1 text-[#fef3c7]/90">
              <li>
                • <strong>Same Side Only:</strong> Your armed Pimp or Kingpin can only shoot rival
                factions on that <strong>exact same side</strong> (never across the board).
              </li>
              <li>
                • <strong>1 Shot = Turn Over:</strong> Firing uses 1 bullet (or $
                {GAME_CONFIG.BULLET_COST}) and <strong>ends your turn immediately</strong> — you do
                not draw a card.
              </li>
            </ul>
          </div>

          {armedBosses.length === 0 ? (
            <div className="rounded-xl border border-[#2f3447] bg-[#10131c] p-4 text-center">
              <p className="text-xs font-bold text-[#cbd5e1]">
                None of your Pimps or Kingpins own a gun yet.
              </p>
              {onOpenBuyShop && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBuyShop();
                  }}
                  className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#f5b942] px-4 text-xs font-black text-[#111] hover:brightness-110"
                >
                  Open 💰 Buy to Arm Your Crew
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {armedBosses.map((boss) => {
                const targets = getShootableTargetsForPiece(game, player.id, boss.id);
                const bullets = boss.bullets ?? 0;
                const canPay = bullets > 0 || player.cash >= GAME_CONFIG.BULLET_COST;
                const acc = SIDE_ACCENT[boss.side];
                const bossArt = getPieceArtwork(crewTheme, boss.role);
                const bossLabel = getPieceDisplayName(boss, ROLE_META[boss.role].label);

                return (
                  <div
                    key={boss.id}
                    className="rounded-xl border border-white/15 bg-[#10131c] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <div className="flex items-center gap-2">
                        {bossArt ? (
                          <img src={bossArt} alt="" className="h-10 w-auto object-contain" />
                        ) : (
                          <span className="text-xl">{ROLE_META[boss.role].icon}</span>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-black text-white">
                            <span>{bossLabel}</span>
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-black uppercase ${acc.tint} ${acc.text}`}
                            >
                              {boss.side} Side Only · {boss.coord}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] font-bold text-[#98a0b8]">
                            {bullets > 0 ? (
                              <span className="text-[#fde047]">
                                🔫 {bullets} loaded bullet{bullets > 1 ? 's' : ''} ready
                              </span>
                            ) : (
                              <span className="text-[#fca5a5]">
                                0 loaded bullets (will buy 1 for ${GAME_CONFIG.BULLET_COST} on shot)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {targets.length === 0 ? (
                      <div className="mt-2.5 rounded-lg border border-[#2f3447] bg-[#161a26] px-3 py-2.5 text-xs font-semibold text-[#98a0b8]">
                        No rival Bottom Bitch, Pimp, Kingpin, or Bodyguard is on{' '}
                        <strong className="text-white">{boss.side} Side</strong> right now. You
                        cannot shoot factions on other sides.
                      </div>
                    ) : (
                      <div className="mt-2.5 space-y-2">
                        <div className="text-[10.5px] font-black uppercase tracking-wider text-[#fca5a5]">
                          Choose 1 Rival on {boss.side} Side to Shoot:
                        </div>
                        {targets.map((target) => {
                          const targetOwner = game.players[target.ownerId];
                          const tTheme =
                            CREW_THEME_META[targetOwner?.crewTheme ?? target.side];
                          const targetArt = getPieceArtwork(
                            targetOwner?.crewTheme ?? target.side,
                            target.role,
                          );
                          const targetName = getPieceDisplayName(
                            target,
                            ROLE_META[target.role].label,
                          );
                          return (
                            <button
                              key={target.id}
                              type="button"
                              disabled={!canPay}
                              onClick={() => onShootTarget(boss.id, target.id)}
                              className={`flex min-h-[52px] w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-all active:scale-[0.98] ${
                                canPay
                                  ? 'border-[#ef4444]/75 bg-gradient-to-r from-[#3b1216] to-[#261116] text-white hover:border-[#fca5a5] hover:brightness-110'
                                  : 'cursor-not-allowed border-[#2f3447] bg-[#1a1f2d] text-[#7c859e]'
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                {targetArt ? (
                                  <img
                                    src={targetArt}
                                    alt=""
                                    className="h-9 w-auto shrink-0 object-contain"
                                  />
                                ) : (
                                  <span className="text-lg">{ROLE_META[target.role].icon}</span>
                                )}
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-black text-white">
                                    {shortPlayerName(targetOwner)}&apos;s{' '}
                                    <span style={{ color: tTheme.borderHex }}>{targetName}</span>
                                    {target.customName?.trim() && (
                                      <span className="ml-1 text-[10px] font-bold text-[#98a0b8]">
                                        ({ROLE_META[target.role].short})
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 font-mono text-[10.5px] font-bold text-[#cbd5e1]">
                                    {target.side} {target.coord} · {target.shots}/
                                    {GAME_CONFIG.MAX_SHOTS} shots
                                  </div>
                                </div>
                              </div>
                              <span className="shrink-0 rounded-lg border border-[#ef4444]/60 bg-black/50 px-2.5 py-1.5 font-mono text-[10.5px] font-black text-[#fca5a5]">
                                {bullets > 0
                                  ? '🔫 Fire (1 Bullet)'
                                  : !canPay
                                    ? `Need $${GAME_CONFIG.BULLET_COST}`
                                    : `🔫 -$${GAME_CONFIG.BULLET_COST}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-[#2f3447] bg-[#1b1f2d] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[10px] border border-[#2f3447] bg-[#242938] px-4 py-2 text-xs font-extrabold text-white hover:border-[#f5b942]"
          >
            Cancel (Draw Card Instead)
          </button>
        </div>
      </div>
    </div>
  );
}
