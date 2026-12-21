import { useState } from 'react';
import { AlertTriangle, Crosshair, X } from 'lucide-react';
import { GAME_CONFIG, ROLE_META, SIDE_ACCENT, canRoleUseGun } from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { getShootableTargetsForPiece, getSquadArmory, shortPlayerName } from '../game/engine';
import { CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import type { GameState, Player } from '../game/types';

interface ShootOutsiderModalProps {
  game: GameState;
  player: Player;
  onShootTarget: (shooterPieceId: number, targetPieceId: number) => void;
  onShootTargets: (shooterPieceId: number, targetPieceIds: number[]) => void;
  onOpenBuyShop?: () => void;
  onClose: () => void;
}

export function ShootOutsiderModal({
  game,
  player,
  onShootTarget,
  onShootTargets,
  onOpenBuyShop,
  onClose,
}: ShootOutsiderModalProps) {
  const [akSelectedByShooter, setAkSelectedByShooter] = useState<Record<number, number[]>>({});

  const armory = getSquadArmory(game, player);
  const armedBosses = armory.hasAnyWeapon
    ? game.pieces.filter((pc) => pc.ownerId === player.id && canRoleUseGun(pc.role))
    : [];
  const crewTheme = player.crewTheme ?? player.homeSide;

  const toggleAkTarget = (shooterId: number, targetId: number, maxAffordable: number) => {
    setAkSelectedByShooter((prev) => {
      const current = prev[shooterId] ?? [];
      if (current.includes(targetId)) {
        return { ...prev, [shooterId]: current.filter((id) => id !== targetId) };
      }
      const cap = Math.min(GAME_CONFIG.AK47_MAX_TARGETS, maxAffordable);
      if (current.length >= cap) return prev;
      return { ...prev, [shooterId]: [...current, targetId] };
    });
  };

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
                Pre-Draw Action · Gun: 1 Shot · AK-47: Up to 3 Different Rivals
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
                • <strong>Same Side Only:</strong> You must have a{' '}
                <strong>Pimp, Bodyguard, Bottom Bitch, or Kingpin</strong> on that side to use a gun
                there (<strong>H.I.T.s &amp; Hoes cannot use guns</strong>).
              </li>
              <li>
                • <strong>Gun ($3,000):</strong> Fires <strong>1 shot</strong> and ends your turn
                immediately (uses 1 bullet or ${GAME_CONFIG.BULLET_COST}).
              </li>
              <li>
                • <strong>AK-47 ($6,000):</strong> Pick up to{' '}
                <strong>{GAME_CONFIG.AK47_MAX_TARGETS} DIFFERENT rivals</strong> on your side — you{' '}
                <strong>cannot</strong> shoot the same person twice in one burst. Then your turn ends!
              </li>
            </ul>
          </div>

          {armedBosses.length === 0 ? (
            <div className="rounded-xl border border-[#2f3447] bg-[#10131c] p-4 text-center">
              <p className="text-xs font-bold text-[#cbd5e1]">
                {armory.hasAnyWeapon
                  ? 'You have no Pimp, Bodyguard, Bottom Bitch, or Kingpin on the board (H.I.T.s & Hoes cannot use guns).'
                  : 'Your squad does not own a Gun or AK-47 yet.'}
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
                  Open 💰 Buy to Arm Your Squad
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Collective Squad Armory Summary */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#10131c] px-3 py-2 text-[11px] font-black">
                <div className="flex flex-wrap items-center gap-1.5">
                  {armory.hasGun && (
                    <span className="rounded border border-[#f5b942]/60 bg-[#2a2211] px-2 py-0.5 text-[#fde047]">
                      🔫 Squad Gun
                    </span>
                  )}
                  {armory.hasAk47 && (
                    <span className="rounded border border-[#fb923c]/70 bg-[#3a1d10] px-2 py-0.5 text-[#fdba74]">
                      🔥 Squad AK-47 (3x)
                    </span>
                  )}
                </div>
                <span className={armory.bullets > 0 ? 'font-mono text-[#fde047]' : 'font-mono text-[#fca5a5]'}>
                  {armory.bullets} Shared Bullet{armory.bullets === 1 ? '' : 's'}
                </span>
              </div>

              {armedBosses.map((boss) => {
                const targets = getShootableTargetsForPiece(game, player.id, boss.id);
                const bullets = armory.bullets;
                const extraAffordable = Math.floor(Math.max(0, player.cash) / GAME_CONFIG.BULLET_COST);
                const maxAffordableShots = bullets + extraAffordable;
                const canPayOne = maxAffordableShots > 0;
                const acc = SIDE_ACCENT[boss.side];
                const bossArt = getPieceArtwork(crewTheme, boss.role);
                const bossLabel = getPieceDisplayName(boss, ROLE_META[boss.role].label);
                const isAk = armory.hasAk47;
                const selectedIds = akSelectedByShooter[boss.id] ?? [];
                const akToBuy = Math.max(0, selectedIds.length - bullets);
                const akCashCost = akToBuy * GAME_CONFIG.BULLET_COST;

                return (
                  <div
                    key={boss.id}
                    className={`rounded-xl border p-3 ${
                      isAk ? 'border-[#fb923c]/60 bg-[#171110]' : 'border-white/15 bg-[#10131c]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <div className="flex items-center gap-2">
                        {bossArt ? (
                          <img src={bossArt} alt="" className="h-10 w-auto object-contain" />
                        ) : (
                          <span className="text-xl">{ROLE_META[boss.role].icon}</span>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-black text-white">
                            <span>{bossLabel}</span>
                            {isAk && (
                              <span className="rounded border border-[#fb923c]/70 bg-[#3a1d10] px-1.5 py-0.5 font-mono text-[9.5px] font-black uppercase text-[#fdba74]">
                                🔥 AK-47
                              </span>
                            )}
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-black uppercase ${acc.tint} ${acc.text}`}
                            >
                              {boss.side} Side Only · {boss.coord}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] font-bold text-[#98a0b8]">
                            {bullets > 0 ? (
                              <span className="text-[#fde047]">
                                🔫 {bullets} shared bullet{bullets > 1 ? 's' : ''} ready
                              </span>
                            ) : (
                              <span className="text-[#fca5a5]">
                                0 shared bullets (${GAME_CONFIG.BULLET_COST} per shot)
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
                    ) : isAk ? (
                      <div className="mt-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[10.5px] font-black uppercase tracking-wider text-[#fdba74]">
                          <span>
                            Tap up to {Math.min(GAME_CONFIG.AK47_MAX_TARGETS, targets.length)}{' '}
                            DIFFERENT rivals on {boss.side} Side:
                          </span>
                          <span className="font-mono text-[#fde047]">
                            {selectedIds.length}/{Math.min(GAME_CONFIG.AK47_MAX_TARGETS, targets.length)}
                          </span>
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
                          const selIndex = selectedIds.indexOf(target.id);
                          const isSelected = selIndex !== -1;
                          const cap = Math.min(GAME_CONFIG.AK47_MAX_TARGETS, maxAffordableShots);
                          const isDisabled = !isSelected && selectedIds.length >= cap;
                          return (
                            <button
                              key={target.id}
                              type="button"
                              disabled={isDisabled}
                              onClick={() =>
                                toggleAkTarget(boss.id, target.id, maxAffordableShots)
                              }
                              className={`flex min-h-[52px] w-full items-center justify-between gap-2.5 rounded-xl border-2 px-3 py-2 text-left transition-all active:scale-[0.98] ${
                                isSelected
                                  ? 'border-[#fb923c] bg-gradient-to-r from-[#4b1f0d] to-[#2e140c] text-white shadow-[0_0_14px_rgba(251,146,60,0.35)]'
                                  : isDisabled
                                    ? 'cursor-not-allowed border-[#2f3447] bg-[#1a1f2d] text-[#7c859e] opacity-55'
                                    : 'border-[#ef4444]/55 bg-[#221216] text-white hover:border-[#fb923c]'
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
                              <span
                                className={`shrink-0 rounded-lg border px-2.5 py-1.5 font-mono text-[10.5px] font-black ${
                                  isSelected
                                    ? 'border-[#fdba74] bg-[#fb923c] text-[#111]'
                                    : 'border-[#ef4444]/50 bg-black/50 text-[#fca5a5]'
                                }`}
                              >
                                {isSelected
                                  ? `✓ Target #${selIndex + 1}`
                                  : isDisabled
                                    ? maxAffordableShots === 0
                                      ? `Need $${GAME_CONFIG.BULLET_COST}`
                                      : 'Max Selected'
                                    : '+ Select'}
                              </span>
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          disabled={selectedIds.length === 0}
                          onClick={() => onShootTargets(boss.id, selectedIds)}
                          className={`mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black uppercase tracking-wide transition-all active:scale-[0.98] ${
                            selectedIds.length > 0
                              ? 'bg-gradient-to-r from-[#fb923c] via-[#ef4444] to-[#dc2626] text-white shadow-[0_8px_22px_rgba(239,68,68,0.45)] hover:brightness-110'
                              : 'cursor-not-allowed border border-[#2f3447] bg-[#1a1f2d] text-[#7c859e]'
                          }`}
                        >
                          {selectedIds.length === 0
                            ? 'Select 1–3 Different Targets Above'
                            : `🔥 Fire AK-47 Burst (${selectedIds.length} Rival${
                                selectedIds.length === 1 ? '' : 's'
                              }${akCashCost > 0 ? ` · -$${akCashCost.toLocaleString()}` : ' · Loaded'})`}
                        </button>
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
                              disabled={!canPayOne}
                              onClick={() => onShootTarget(boss.id, target.id)}
                              className={`flex min-h-[52px] w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-all active:scale-[0.98] ${
                                canPayOne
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
                                  : !canPayOne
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
