import { useMemo, useState } from 'react';
import { AlertTriangle, Flame, X } from 'lucide-react';
import { GAME_CONFIG, ROLE_META, SIDES, SIDE_ACCENT } from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import {
  getDriveByAvailability,
  getDriveByTargetsOnSide,
  shortPlayerName,
} from '../game/engine';
import { CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import type { GameState, Player, Side } from '../game/types';

interface DriveByModalProps {
  game: GameState;
  player: Player;
  selectedPieceId: number | null;
  onLaunchDriveBy: (shooterPieceId: number, targetSide: Side, targetPieceIds: number[]) => void;
  onOpenBuyShop?: () => void;
  onClose: () => void;
}

export function DriveByModal({
  game,
  player,
  selectedPieceId,
  onLaunchDriveBy,
  onOpenBuyShop,
  onClose,
}: DriveByModalProps) {
  const availability = useMemo(() => getDriveByAvailability(game, player.id), [game, player.id]);
  const bosses = availability.bosses;
  const defaultBossId =
    bosses.find((b) => b.id === selectedPieceId)?.id ?? bosses[0]?.id ?? 0;

  const [shooterId, setShooterId] = useState<number>(defaultBossId);
  const [targetSide, setTargetSide] = useState<Side | null>(
    availability.eligibleSides[0] ?? null,
  );
  const [selectedTargetIds, setSelectedTargetIds] = useState<number[]>([]);

  const crewTheme = player.crewTheme ?? player.homeSide;
  const requiredShots = GAME_CONFIG.AK47_MAX_TARGETS; // 3
  const bullets = availability.armory.bullets;

  const targetsOnChosenSide = useMemo(() => {
    if (!targetSide) return [];
    return getDriveByTargetsOnSide(game, player.id, targetSide);
  }, [game, player.id, targetSide]);

  const handleSelectSide = (side: Side) => {
    setTargetSide(side);
    setSelectedTargetIds([]);
  };

  const toggleTarget = (targetId: number) => {
    setSelectedTargetIds((prev) => {
      if (prev.includes(targetId)) {
        return prev.filter((id) => id !== targetId);
      }
      if (prev.length >= requiredShots) return prev;
      return [...prev, targetId];
    });
  };

  const readyToFire =
    availability.canDriveBy &&
    shooterId > 0 &&
    targetSide !== null &&
    selectedTargetIds.length === requiredShots;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="AK-47 Drive-By"
    >
      <div className="celebrate-card flex max-h-[92dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-[18px] border-2 border-[#fb923c] bg-[#141118] shadow-[0_24px_80px_rgba(0,0,0,0.95),0_0_46px_rgba(251,146,60,0.28)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#3a2518] bg-gradient-to-r from-[#2c150c] via-[#241219] to-[#17121e] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl" aria-hidden="true">
              🚗
            </span>
            <div>
              <h2 className="flex items-center gap-1.5 font-display text-lg font-black tracking-tight text-white">
                <span>AK-47 Drive-By</span>
                <Flame className="h-4 w-4 text-[#fb923c]" />
              </h2>
              <p className="text-[11px] font-bold text-[#fdba74]">
                Pre-Turn Raid · ${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()} + 3 Bullets · Hit 3
                Enemies on Another Side · Ends Turn
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Drive-By"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#3a2a24] bg-[#1f1a24] text-[#f3f5fa] hover:border-[#fb923c]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5">
          {/* Drive-By Rules Callout */}
          <div className="rounded-xl border border-[#fb923c]/50 bg-[#27160c] p-3 text-[11.5px] leading-snug text-[#fed7aa]">
            <div className="flex items-center gap-1.5 font-black uppercase tracking-wide text-[#fb923c]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Drive-By Rules</span>
            </div>
            <ul className="mt-1.5 space-y-1 text-[#ffedd5]/90">
              <li>
                • <strong>Before Your Turn Only:</strong> Costs{' '}
                <strong>${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()}</strong>, requires owning
                the <strong>AK-47 ($6,000)</strong>, and uses <strong>3 bullets</strong>.
              </li>
              <li>
                • <strong>Other Side Only:</strong> Target a side you&apos;re{' '}
                <strong>not currently on</strong> that has at least{' '}
                <strong>3 shootable enemies</strong> (Pimp, Kingpin, BB, or BG).
              </li>
              <li>
                • <strong>3 Different Targets:</strong> You cannot shoot the same rival twice — hit
                3 different rivals, then skirt back to your spot laughing!
              </li>
            </ul>
          </div>

          {/* Squad Armory Status */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0d1018] px-3 py-2 text-[11px] font-black">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded border px-2 py-0.5 ${
                  availability.armory.hasAk47
                    ? 'border-[#fb923c]/75 bg-[#3a1d10] text-[#fdba74]'
                    : 'border-white/15 bg-[#1b1f2c] text-[#98a0b8]'
                }`}
              >
                {availability.armory.hasAk47 ? '🔥 Squad AK-47 Owned' : 'Missing AK-47'}
              </span>
              <span
                className={`rounded border px-2 py-0.5 font-mono ${
                  player.cash >= GAME_CONFIG.DRIVE_BY_COST
                    ? 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300'
                    : 'border-[#ef4444]/50 bg-[#2a1216] text-[#fca5a5]'
                }`}
              >
                Cost: ${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()}
              </span>
            </div>
            <span
              className={`font-mono ${
                bullets >= requiredShots ? 'text-[#4ade80]' : 'text-[#fca5a5]'
              }`}
            >
              {bullets} Shared Bullet{bullets === 1 ? '' : 's'} (Uses {requiredShots})
            </span>
          </div>

          {!availability.canDriveBy ? (
            <div className="rounded-xl border border-[#3a2a24] bg-[#10131c] p-4 text-center">
              <p className="text-xs font-extrabold text-[#fdba74]">
                Drive-By Unavailable: {availability.reason}
              </p>
              {onOpenBuyShop && (!availability.armory.hasAk47 || bullets < requiredShots) && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBuyShop();
                  }}
                  className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#f5b942] px-4 text-xs font-black text-[#111] hover:brightness-110"
                >
                  Open 💰 Buy to Load AK-47 &amp; Bullets
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Driver / Shooter Selector (if squad has multiple gun-eligible pieces: Pimp, BG, BB, or Kingpin) */}
              {bosses.length > 1 && (
                <div className="rounded-xl border border-white/10 bg-[#10131c] p-3">
                  <div className="mb-2 text-[10.5px] font-black uppercase tracking-wider text-[#fde047]">
                    Pick Who Drives &amp; Skirts Back Laughing:
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {bosses.map((b) => {
                      const isSel = b.id === shooterId;
                      const bArt = getPieceArtwork(crewTheme, b.role);
                      const bName = getPieceDisplayName(b, ROLE_META[b.role].label);
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setShooterId(b.id)}
                          className={`flex items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left transition-all ${
                            isSel
                              ? 'border-[#f5b942] bg-[#2a2010] text-white'
                              : 'border-white/10 bg-[#171b28] text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          {bArt ? (
                            <img src={bArt} alt="" className="h-9 w-auto shrink-0 object-contain" />
                          ) : (
                            <span className="text-lg">{ROLE_META[b.role].icon}</span>
                          )}
                          <div className="min-w-0">
                            <div className="truncate text-xs font-black">{bName}</div>
                            <div className="font-mono text-[10px] text-[#98a0b8]">
                              {b.side} {b.coord}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 1: Pick Another Side You're Not On */}
              <div>
                <div className="mb-2 text-[10.5px] font-black uppercase tracking-wider text-[#fdba74]">
                  1. Choose Another Side (Must Have 3+ Shootable Enemies):
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SIDES.map((s) => {
                    const hasOwnPieceHere = game.pieces.some(
                      (pc) => pc.ownerId === player.id && pc.side === s,
                    );
                    const shootableCount = hasOwnPieceHere
                      ? 0
                      : getDriveByTargetsOnSide(game, player.id, s).length;
                    const eligible = !hasOwnPieceHere && shootableCount >= requiredShots;
                    const isPicked = targetSide === s;
                    const acc = SIDE_ACCENT[s];

                    return (
                      <button
                        key={s}
                        type="button"
                        disabled={!eligible}
                        onClick={() => handleSelectSide(s)}
                        className={`flex flex-col items-center justify-center rounded-xl border-2 px-2.5 py-2.5 text-center transition-all ${
                          isPicked
                            ? 'border-[#fb923c] bg-gradient-to-b from-[#491d0e] to-[#29120c] text-white shadow-[0_0_16px_rgba(251,146,60,0.4)]'
                            : eligible
                              ? 'border-white/20 bg-[#181c29] text-white hover:border-[#fb923c]/80'
                              : 'cursor-not-allowed border-white/10 bg-[#11141e] text-[#64748b] opacity-55'
                        }`}
                      >
                        <span className={`font-display text-sm font-black ${eligible ? acc.text : ''}`}>
                          {s} Side
                        </span>
                        <span className="mt-0.5 font-mono text-[10px] font-bold">
                          {hasOwnPieceHere
                            ? "You're On Side"
                            : shootableCount >= requiredShots
                              ? `${shootableCount} Shootable ✓`
                              : `${shootableCount}/${requiredShots} Shootable`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Select 3 Distinct Shootable Targets on That Side */}
              {targetSide && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-black uppercase tracking-wider text-[#fdba74]">
                    <span>
                      2. Pick {requiredShots} Different Rivals on {targetSide} Side:
                    </span>
                    <span
                      className={`font-mono ${
                        selectedTargetIds.length === requiredShots
                          ? 'text-[#4ade80]'
                          : 'text-[#fde047]'
                      }`}
                    >
                      {selectedTargetIds.length}/{requiredShots} Selected
                    </span>
                  </div>

                  {targetsOnChosenSide.map((target) => {
                    const targetOwner = game.players[target.ownerId];
                    const tTheme = CREW_THEME_META[targetOwner?.crewTheme ?? target.side];
                    const targetArt = getPieceArtwork(
                      targetOwner?.crewTheme ?? target.side,
                      target.role,
                    );
                    const targetName = getPieceDisplayName(
                      target,
                      ROLE_META[target.role].label,
                    );
                    const selIdx = selectedTargetIds.indexOf(target.id);
                    const isSelected = selIdx !== -1;
                    const isMaxedOut = !isSelected && selectedTargetIds.length >= requiredShots;

                    return (
                      <button
                        key={target.id}
                        type="button"
                        disabled={isMaxedOut}
                        onClick={() => toggleTarget(target.id)}
                        className={`flex min-h-[54px] w-full items-center justify-between gap-2.5 rounded-xl border-2 px-3 py-2 text-left transition-all active:scale-[0.98] ${
                          isSelected
                            ? 'border-[#fb923c] bg-gradient-to-r from-[#4b1f0d] to-[#2e140c] text-white shadow-[0_0_16px_rgba(251,146,60,0.38)]'
                            : isMaxedOut
                              ? 'cursor-not-allowed border-[#2f3447] bg-[#171b27] text-[#7c859e] opacity-55'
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
                              {target.side} {target.coord} · {target.shots}/{GAME_CONFIG.MAX_SHOTS}{' '}
                              shots
                              {target.shots + 1 >= GAME_CONFIG.MAX_SHOTS && (
                                <span className="ml-1.5 text-[#f87171]">💀 KO SHOT</span>
                              )}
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
                            ? `✓ Shot #${selIdx + 1}`
                            : isMaxedOut
                              ? '3/3 Picked'
                              : '+ Target'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#3a2518] bg-[#1a141d] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[10px] border border-[#3a2a24] bg-[#241f2b] px-4 py-2 text-xs font-extrabold text-white hover:border-[#fb923c]"
          >
            Cancel
          </button>

          {availability.canDriveBy && (
            <button
              type="button"
              disabled={!readyToFire}
              onClick={() => {
                if (!readyToFire || !targetSide) return;
                onLaunchDriveBy(shooterId, targetSide, selectedTargetIds);
              }}
              className={`min-h-[44px] flex-1 rounded-[10px] px-4 py-2 text-xs font-black uppercase tracking-wider transition-all active:scale-[0.98] sm:text-sm ${
                readyToFire
                  ? 'bg-gradient-to-r from-[#f59e0b] via-[#ef4444] to-[#dc2626] text-white shadow-[0_8px_24px_rgba(239,68,68,0.5)] hover:brightness-110'
                  : 'cursor-not-allowed border border-[#2f3447] bg-[#1f2330] text-[#7c859e]'
              }`}
            >
              {readyToFire
                ? `🚗🔥 Do Drive-By on ${targetSide} (-$${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()} · 3 Bullets · Ends Turn)`
                : `Pick ${requiredShots - selectedTargetIds.length} More Shootable Target${
                    requiredShots - selectedTargetIds.length === 1 ? '' : 's'
                  }`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
