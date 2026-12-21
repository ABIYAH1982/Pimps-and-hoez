import { useState } from 'react';
import { Car, Crosshair, Paintbrush, Shield, UserPlus, X } from 'lucide-react';
import {
  GAME_CONFIG,
  ROLE_META,
  SIDE_ACCENT,
  START_SQUARE,
  canRoleUseGun,
  getBuyCost,
  getGunCost,
} from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { getShootableTargetsForPiece, getSquadArmory, shortPlayerName } from '../game/engine';
import { CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import type { Coord, GameState, Piece, Player, Side } from '../game/types';
import { PIMP_MOBILE_STYLES, PimpMobileCar } from './PimpMobileCar';

interface BuyShopModalProps {
  game: GameState;
  player: Player;
  buySide: Side;
  selectedCoord?: Coord;
  pieces: Piece[];
  onBuyPiece: (role: 'HIT' | 'BG' | 'Pimp', side: Side) => void;
  onCustomizeOwnedPiece: (piece: Piece) => void;
  onBuyGun: (side: Side) => void;
  onBuyAk47: () => void;
  onBuyBullet: () => void;
  onOpenShootOutsider: () => void;
  onBuyCar: () => void;
  onCustomizeCar: () => void;
  onToast?: (message: string, tone?: 'success' | 'info') => void;
  onClose: () => void;
}

export function BuyShopModal({
  game,
  player,
  buySide,
  selectedCoord,
  pieces,
  onBuyPiece,
  onCustomizeOwnedPiece,
  onBuyGun,
  onBuyAk47,
  onBuyBullet,
  onOpenShootOutsider,
  onBuyCar,
  onCustomizeCar,
  onToast,
  onClose,
}: BuyShopModalProps) {
  const [activeBuySide, setActiveBuySide] = useState<Side>(buySide);
  const crewTheme = player.crewTheme ?? player.homeSide;
  const carStyle = PIMP_MOBILE_STYLES[crewTheme] ?? PIMP_MOBILE_STYLES.North;
  const bosses = pieces.filter((pc) => canRoleUseGun(pc.role));
  const armory = getSquadArmory(game, player);
  const canAffordCar = player.cash >= GAME_CONFIG.CAR_BUY_COST;
  const playerPimps = pieces.filter((pc) => pc.role === 'Pimp' || pc.role === 'Kingpin');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Buy Crew, Guns, Bullets & Car"
    >
      <div className="flex max-h-[92vh] w-full max-w-[540px] flex-col overflow-hidden rounded-[16px] border border-[#f5b942]/65 bg-[#161923] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2f3447] bg-[#1b1f2d] px-4 py-3">
          <div>
            <h2 className="font-display text-lg font-black tracking-tight text-white">
              Buy Before You Draw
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
              · Must buy before pulling a card!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Buy menu"
            className="rounded-[8px] border border-[#2f3447] bg-[#1f2330] p-1.5 text-[#f3f5fa] hover:border-[#f5b942]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3.5">
          {/* Select Pimp & Side Selector */}
          <section className="rounded-xl border border-[#f5b942]/50 bg-gradient-to-r from-[#1b1710] via-[#141722] to-[#12151e] p-3 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-base">🎩</span>
                <h3 className="text-xs font-black uppercase tracking-wider text-[#fde047]">
                  Select Pimp &amp; Side to Buy From
                </h3>
              </div>
              <span className="text-[10px] font-bold text-[#98a0b8]">
                Prices vary by district
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['North', 'East', 'South', 'West'] as Side[]).map((side) => {
                const pimpOnSide = playerPimps.find((pc) => pc.side === side);
                const isSelected = activeBuySide === side;
                const hitPrice = getBuyCost(side, 'HIT');

                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => {
                      if (!pimpOnSide) {
                        if (onToast) {
                          onToast(`You must have a Pimp on the ${side} side to buy hits & crew there!`, 'info');
                        }
                        return;
                      }
                      setActiveBuySide(side);
                    }}
                    className={`flex flex-col items-center justify-center rounded-xl border p-2 text-center transition-all ${
                      isSelected
                        ? 'border-[#f5b942] bg-[#f5b942]/25 text-white shadow-[0_0_15px_rgba(245,185,66,0.3)]'
                        : pimpOnSide
                          ? 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1] hover:border-[#f5b942]/50 hover:bg-[#222738]'
                          : 'border-[#2f3447]/50 bg-[#0e111a] text-[#525f7a] opacity-70'
                    }`}
                  >
                    <span className="text-xs font-black uppercase tracking-wide text-white">
                      {side}
                    </span>
                    <span className="mt-0.5 text-[10px] font-bold text-[#fde047] truncate max-w-[100px]">
                      {pimpOnSide ? `${pimpOnSide.role} (${pimpOnSide.coord})` : 'No Pimp Here'}
                    </span>
                    <span className="mt-1 font-mono text-[10.5px] font-extrabold text-[#86efac]">
                      HIT: ${hitPrice}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 1. Custom Pimp Mobile ($5,000) */}
          <section className="rounded-xl border border-[#38bdf8]/45 bg-gradient-to-br from-[#132234] via-[#141a28] to-[#111520] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Car className="h-4 w-4 text-[#7dd3fc]" />
                <h3 className="text-sm font-black uppercase tracking-wide text-white">
                  Custom Pimp Mobile
                </h3>
              </div>
              <span className="rounded-md bg-[#38bdf8]/20 px-2 py-0.5 font-mono text-xs font-black text-[#7dd3fc]">
                ${GAME_CONFIG.CAR_BUY_COST.toLocaleString()}
              </span>
            </div>

            <div className="mt-2.5 flex flex-col items-center gap-2 sm:flex-row">
              <div className="flex shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black/35 px-3 py-2">
                <PimpMobileCar theme={crewTheme} custom={player.carCustom} className="h-14 w-auto" />
              </div>
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <div className="text-xs font-extrabold text-[#fde047]">
                  {player.carCustom?.carName?.trim() || carStyle.modelName}
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#cbd5e1]">{carStyle.vibe}</div>
                {player.hasCar ? (
                  <div className="mt-2 space-y-1.5">
                    <div className="rounded-lg border border-[#4ade80]/50 bg-[#143322]/70 px-2.5 py-1.5 text-[11px] font-bold text-[#86efac]">
                      Owned — After drawing a card, pick any piece in the popup to drive anywhere!
                    </div>
                    <button
                      type="button"
                      onClick={onCustomizeCar}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#38bdf8]/75 bg-[#122b3e] px-3 py-2 text-xs font-black uppercase tracking-wide text-[#7dd3fc] hover:bg-[#193b54] active:scale-[0.98]"
                    >
                      <Paintbrush className="h-3.5 w-3.5" />
                      <span>Customize Paint, Rims &amp; Tint</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canAffordCar}
                    onClick={onBuyCar}
                    className={`mt-2 w-full rounded-lg px-3 py-2 text-xs font-black uppercase tracking-wide transition-all active:scale-[0.98] ${
                      canAffordCar
                        ? 'bg-[#38bdf8] text-[#091522] shadow-lg hover:bg-[#7dd3fc]'
                        : 'cursor-not-allowed border border-[#2f3447] bg-[#1c2130] text-[#7c859e]'
                    }`}
                  >
                    {canAffordCar
                      ? `Build & Buy Car ($${GAME_CONFIG.CAR_BUY_COST.toLocaleString()})`
                      : `Need $${GAME_CONFIG.CAR_BUY_COST.toLocaleString()} Cash`}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* 2. Guns & $700 Bullets (Pimp, BG, BB & Kingpin only — HITs & Hoes cannot) */}
          <section className="rounded-xl border border-[#ef4444]/40 bg-[#1c151b] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Crosshair className="h-4 w-4 text-[#f87171]" />
                <h3 className="text-sm font-black uppercase tracking-wide text-white">
                  Squad Armory (Pimp, BG, BB &amp; Kingpin)
                </h3>
              </div>
              <span className="rounded bg-[#ef4444]/20 px-2 py-0.5 font-mono text-[10.5px] font-black text-[#fca5a5]">
                Bullet: ${GAME_CONFIG.BULLET_COST}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[#cbd5e1]">
              Weapons and bullets belong to your <strong className="text-white">whole squad</strong> —
              your <strong className="text-[#fde047]">Pimp, Bodyguard, Bottom Bitch, or Kingpin</strong> on
              a side can fire them (H.I.T.s &amp; Hoes cannot use guns). Buy a{' '}
              <strong className="text-[#fde047]">Gun (${GAME_CONFIG.GUN_FLAT_COST.toLocaleString()})</strong>{' '}
              for 1 shot/turn, an{' '}
              <strong className="text-[#fb923c]">AK-47 (${GAME_CONFIG.AK47_COST.toLocaleString()})</strong>{' '}
              for up to <strong className="text-white">{GAME_CONFIG.AK47_MAX_TARGETS} different rivals</strong>{' '}
              on that side, or both. Firing ends your turn immediately (no card draw).
            </p>

            {/* Collective Armory Controls */}
            {(() => {
              const gunCost = getGunCost(activeBuySide);
              const canAffordGun = player.cash >= gunCost;
              const canAffordAk47 = player.cash >= GAME_CONFIG.AK47_COST;
              const canAffordBullet = player.cash >= GAME_CONFIG.BULLET_COST;
              const totalTargets = bosses.reduce(
                (sum, b) => sum + getShootableTargetsForPiece(game, player.id, b.id).length,
                0,
              );
              const canFireAny =
                armory.hasAnyWeapon &&
                totalTargets > 0 &&
                (armory.bullets > 0 || canAffordBullet);

              return (
                <div className="mt-2.5 rounded-xl border border-white/10 bg-black/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-black ${
                          armory.hasGun
                            ? 'border-[#f5b942]/70 bg-[#2a2211] text-[#fde047]'
                            : 'border-[#2f3447] bg-[#161a26] text-[#7c859e]'
                        }`}
                      >
                        🔫 Gun {armory.hasGun ? '✓ Owned' : '— Not Owned'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-black ${
                          armory.hasAk47
                            ? 'border-[#fb923c]/70 bg-[#3a1d10] text-[#fdba74]'
                            : 'border-[#2f3447] bg-[#161a26] text-[#7c859e]'
                        }`}
                      >
                        🔥 AK-47 (3x) {armory.hasAk47 ? '✓ Owned' : '— Not Owned'}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#ef4444]/45 bg-[#2a1416] px-2 py-0.5 font-mono text-[10.5px] font-black text-[#fca5a5]">
                        {armory.bullets} Shared Bullet{armory.bullets === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={armory.hasGun || !canAffordGun}
                      onClick={() => onBuyGun(activeBuySide)}
                      className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-black transition-all active:scale-[0.98] ${
                        armory.hasGun
                          ? 'cursor-default border border-[#f5b942]/50 bg-[#2a2211] text-[#fde047]'
                          : canAffordGun
                            ? 'bg-[#f5b942] text-[#111] hover:brightness-110'
                            : 'cursor-not-allowed border border-[#2f3447] bg-[#1c2130] text-[#7c859e]'
                      }`}
                    >
                      {armory.hasGun
                        ? '✓ Squad Gun Owned'
                        : `🔫 Buy Squad Gun ($${gunCost.toLocaleString()})`}
                    </button>

                    <button
                      type="button"
                      disabled={armory.hasAk47 || !canAffordAk47}
                      onClick={() => onBuyAk47()}
                      className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-black transition-all active:scale-[0.98] ${
                        armory.hasAk47
                          ? 'cursor-default border border-[#fb923c]/60 bg-[#3a1d10] text-[#fdba74]'
                          : canAffordAk47
                            ? 'bg-[#fb923c] text-[#111] hover:brightness-110'
                            : 'cursor-not-allowed border border-[#2f3447] bg-[#1c2130] text-[#7c859e]'
                      }`}
                    >
                      {armory.hasAk47
                        ? '✓ Squad AK-47 Owned (3x)'
                        : `🔥 Buy Squad AK-47 ($${GAME_CONFIG.AK47_COST.toLocaleString()})`}
                    </button>
                  </div>

                  {armory.hasAnyWeapon && (
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={!canAffordBullet}
                        onClick={() => onBuyBullet()}
                        className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-black transition-all active:scale-[0.98] ${
                          canAffordBullet
                            ? 'border-[#f5b942]/70 bg-[#2b2112] text-[#fde047] hover:bg-[#3a2c17]'
                            : 'cursor-not-allowed border-[#2f3447] bg-[#1a1f2d] text-[#7c859e]'
                        }`}
                      >
                        + Buy Shared Bullet (${GAME_CONFIG.BULLET_COST})
                      </button>
                      <button
                        type="button"
                        disabled={!canFireAny}
                        onClick={() => {
                          onClose();
                          onOpenShootOutsider();
                        }}
                        className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-black transition-all active:scale-[0.98] ${
                          canFireAny
                            ? 'border-[#ef4444]/80 bg-[#5e171d] text-white hover:bg-[#751d25]'
                            : 'cursor-not-allowed border-[#2f3447] bg-[#1a1f2d] text-[#7c859e]'
                        }`}
                      >
                        {armory.hasAk47 ? '🔥 Shoot Outsider (AK-47 · 3x)' : '🔫 Shoot Outsider'}
                      </button>
                    </div>
                  )}

                  {/* Quick Gun-Eligible Shooter Roster */}
                  {bosses.length === 0 ? (
                    <div className="mt-2.5 rounded-lg border border-[#2f3447] bg-black/30 px-3 py-2 text-xs text-[#98a0b8]">
                      No Pimp, Bodyguard, Bottom Bitch, or Kingpin on the board (H.I.T.s &amp; Hoes
                      cannot use guns).
                    </div>
                  ) : (
                    <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2">
                      <div className="text-[10px] font-black uppercase tracking-wider text-[#98a0b8]">
                        Crew Who Can Fire Your Armory ({bosses.length}):
                      </div>
                      {bosses.map((boss) => {
                        const acc = SIDE_ACCENT[boss.side];
                        const tCount = armory.hasAnyWeapon
                          ? getShootableTargetsForPiece(game, player.id, boss.id).length
                          : 0;
                        return (
                          <div
                            key={boss.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px]"
                          >
                            <span className="flex items-center gap-1.5 font-extrabold text-white">
                              <span>{ROLE_META[boss.role].icon}</span>
                              <span>{getPieceDisplayName(boss, ROLE_META[boss.role].label)}</span>
                              <span
                                className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] font-black ${acc.tint} ${acc.text}`}
                              >
                                {boss.side} {boss.coord}
                              </span>
                            </span>
                            <span className={tCount > 0 ? 'font-bold text-[#fca5a5]' : 'text-[#7c859e]'}>
                              {!armory.hasAnyWeapon
                                ? 'Unarmed'
                                : tCount > 0
                                  ? `${tCount} rival target${tCount === 1 ? '' : 's'} on ${boss.side}`
                                  : `No target on ${boss.side}`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </section>

          {/* 3. Hire Crew on Selected Side */}
          <section className="rounded-xl border border-[#2f3447] bg-[#111520] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <UserPlus className="h-4 w-4 text-[#4ade80]" />
                <h3 className="text-sm font-black uppercase tracking-wide text-white">
                  Hire Crew — {activeBuySide} Side
                </h3>
              </div>
              <span className="text-[10.5px] font-bold text-[#98a0b8]">
                BG joins {selectedCoord ?? START_SQUARE[activeBuySide as Side].Pimp}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(['HIT', 'BG', 'Pimp'] as const).map((role) => {
                const cost = getBuyCost(activeBuySide, role);
                const affordable = player.cash >= cost;
                return (
                  <button
                    key={role}
                    type="button"
                    disabled={!affordable}
                    onClick={() => onBuyPiece(role, activeBuySide)}
                    className={`flex flex-col items-center justify-center rounded-lg border px-2.5 py-2 text-center transition-all active:scale-[0.98] ${
                      affordable
                        ? 'border-[#2ecc71]/60 bg-[#142b21] text-white hover:bg-[#1a3a2c]'
                        : 'cursor-not-allowed border-[#2f3447] bg-[#1a1e2a] text-[#7c859e]'
                    }`}
                  >
                    <span className="text-lg leading-none">{ROLE_META[role].icon}</span>
                    <span className="mt-1 text-xs font-extrabold">{ROLE_META[role].label}</span>
                    <span className="mt-0.5 font-mono text-[11px] font-black text-[#86efac]">
                      ${cost.toLocaleString()}
                    </span>
                    <span className="mt-0.5 text-[9.5px] font-bold text-[#fde047]">
                      Custom or Random Name
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10.5px] text-[#98a0b8]">
              <Shield className="h-3 w-3 shrink-0" />
              <span>
                Spawns on {activeBuySide} Side ({ROLE_META.HIT.short} at {START_SQUARE[activeBuySide as Side].HIT},{' '}
                {ROLE_META.Pimp.short} at {START_SQUARE[activeBuySide as Side].Pimp}).
              </span>
            </div>

            {pieces.length > 0 && (
              <div className="mt-3 border-t border-white/10 pt-2.5">
                <div className="mb-1.5 text-[10.5px] font-black uppercase tracking-wide text-[#fde047]">
                  Rename Your Current Crew (Free)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {pieces.map((pc) => {
                    const art = getPieceArtwork(crewTheme, pc.role);
                    return (
                      <button
                        key={pc.id}
                        type="button"
                        onClick={() => onCustomizeOwnedPiece(pc)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#f5b942]/45 bg-[#1b202e] px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:border-[#f5b942]"
                      >
                        {art ? (
                          <img src={art} alt="" className="h-7 w-auto object-contain" />
                        ) : (
                          <span>{ROLE_META[pc.role].icon}</span>
                        )}
                        <span>{getPieceDisplayName(pc, ROLE_META[pc.role].label)}</span>
                        <span className="font-mono text-[9.5px] text-[#98a0b8]">
                          ({pc.side[0]}·{pc.coord})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-[#2f3447] bg-[#1b1f2d] px-4 py-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[9px] border border-[#2f3447] bg-[#242938] px-4 py-1.5 text-xs font-extrabold text-white hover:border-[#f5b942]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
