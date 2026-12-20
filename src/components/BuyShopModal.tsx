import { Car, Crosshair, Paintbrush, Shield, UserPlus, X } from 'lucide-react';
import {
  GAME_CONFIG,
  GUN_COST,
  ROLE_META,
  SIDE_ACCENT,
  START_SQUARE,
  getBuyCost,
  getGunCost,
} from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import { getShootableTargetsForPiece, shortPlayerName } from '../game/engine';
import { CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import type { Coord, GameState, Piece, Player, Side } from '../game/types';
import { PIMP_MOBILE_STYLES, PimpMobileCar } from './PimpMobileCar';

interface BuyShopModalProps {
  game: GameState;
  player: Player;
  buySide: Side;
  selectedCoord?: Coord;
  pieces: Piece[];
  onBuyPiece: (role: 'HIT' | 'BG' | 'Pimp') => void;
  onCustomizeOwnedPiece: (piece: Piece) => void;
  onBuyGun: (pieceId: number) => void;
  onBuyBullet: (pieceId: number) => void;
  onOpenShootOutsider: () => void;
  onBuyCar: () => void;
  onCustomizeCar: () => void;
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
  onBuyBullet,
  onOpenShootOutsider,
  onBuyCar,
  onCustomizeCar,
  onClose,
}: BuyShopModalProps) {
  const crewTheme = player.crewTheme ?? player.homeSide;
  const carStyle = PIMP_MOBILE_STYLES[crewTheme] ?? PIMP_MOBILE_STYLES.North;
  const bosses = pieces.filter((pc) => pc.role === 'Pimp' || pc.role === 'Kingpin');
  const canAffordCar = player.cash >= GAME_CONFIG.CAR_BUY_COST;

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
          {/* 1. Custom Pimp Mobile ($10,000) */}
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
                      ? `Build & Buy Car ($10,000)`
                      : `Need $10,000 Cash`}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* 2. Guns & $700 Bullets (Pimp & Kingpin only) */}
          <section className="rounded-xl border border-[#ef4444]/40 bg-[#1c151b] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Crosshair className="h-4 w-4 text-[#f87171]" />
                <h3 className="text-sm font-black uppercase tracking-wide text-white">
                  Guns &amp; Bullets (Pimp / Kingpin)
                </h3>
              </div>
              <span className="rounded bg-[#ef4444]/20 px-2 py-0.5 font-mono text-[10.5px] font-black text-[#fca5a5]">
                Bullet: ${GAME_CONFIG.BULLET_COST}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[#cbd5e1]">
              Gun prices: North ${GUN_COST.North.toLocaleString()} · South $
              {GUN_COST.South.toLocaleString()} · West ${GUN_COST.West.toLocaleString()} · East $
              {GUN_COST.East.toLocaleString()}. Buy a gun &amp; a{' '}
              <strong className="text-[#fca5a5]">${GAME_CONFIG.BULLET_COST} bullet</strong>, then
              click <strong className="text-white">Shoot Outsider</strong> before drawing a card.
              You can only shoot rival factions on the <strong className="text-[#fde047]">same side</strong>{' '}
              as your shooter — 1 shot ends your turn immediately (no card draw).
            </p>

            {bosses.length === 0 ? (
              <div className="mt-2 rounded-lg border border-[#2f3447] bg-black/30 px-3 py-2 text-xs text-[#98a0b8]">
                No Pimp or Kingpin on the board.
              </div>
            ) : (
              <div className="mt-2.5 space-y-2.5">
                {bosses.map((boss) => {
                  const gunCost = getGunCost(boss.side);
                  const canAffordGun = player.cash >= gunCost;
                  const canAffordBullet = player.cash >= GAME_CONFIG.BULLET_COST;
                  const acc = SIDE_ACCENT[boss.side];
                  const loadedBullets = boss.bullets ?? 0;
                  const targets = boss.hasGun
                    ? getShootableTargetsForPiece(game, player.id, boss.id)
                    : [];
                  const canFireNow =
                    boss.hasGun &&
                    targets.length > 0 &&
                    (loadedBullets > 0 || canAffordBullet);

                  return (
                    <div
                      key={boss.id}
                      className="rounded-lg border border-white/10 bg-black/35 p-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                          <span>{ROLE_META[boss.role].icon}</span>
                          <span>{getPieceDisplayName(boss, ROLE_META[boss.role].label)}</span>
                          {boss.customName?.trim() && (
                            <span className="text-[10px] font-bold text-[#98a0b8]">
                              ({ROLE_META[boss.role].short})
                            </span>
                          )}
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-black ${acc.tint} ${acc.text}`}
                          >
                            {boss.side} {boss.coord}
                          </span>
                        </div>
                        {boss.hasGun ? (
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-md border border-[#f5b942]/50 bg-[#2a2211] px-2 py-0.5 font-mono text-[10.5px] font-black text-[#fde047]">
                              🔫 Armed
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md border border-[#ef4444]/45 bg-[#2a1416] px-2 py-0.5 font-mono text-[10.5px] font-black text-[#fca5a5]">
                              {loadedBullets} Bullet{loadedBullets === 1 ? '' : 's'}
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAffordGun}
                            onClick={() => onBuyGun(boss.id)}
                            className={`min-h-[40px] rounded-lg px-2.5 py-1.5 text-[11px] font-black transition-all active:scale-[0.98] ${
                              canAffordGun
                                ? 'bg-[#f5b942] text-[#111] hover:brightness-110'
                                : 'cursor-not-allowed border border-[#2f3447] bg-[#1c2130] text-[#7c859e]'
                            }`}
                          >
                            Buy Gun (${gunCost.toLocaleString()})
                          </button>
                        )}
                      </div>

                      {boss.hasGun && (
                        <div className="mt-2.5 space-y-2 border-t border-white/10 pt-2.5">
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <button
                              type="button"
                              disabled={!canAffordBullet}
                              onClick={() => onBuyBullet(boss.id)}
                              className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-black transition-all active:scale-[0.98] ${
                                canAffordBullet
                                  ? 'border-[#f5b942]/70 bg-[#2b2112] text-[#fde047] hover:bg-[#3a2c17]'
                                  : 'cursor-not-allowed border-[#2f3447] bg-[#1a1f2d] text-[#7c859e]'
                              }`}
                            >
                              + Buy Bullet (${GAME_CONFIG.BULLET_COST})
                            </button>
                            <button
                              type="button"
                              disabled={!canFireNow}
                              onClick={() => {
                                onClose();
                                onOpenShootOutsider();
                              }}
                              className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-black transition-all active:scale-[0.98] ${
                                canFireNow
                                  ? 'border-[#ef4444]/80 bg-[#5e171d] text-white hover:bg-[#751d25]'
                                  : 'cursor-not-allowed border-[#2f3447] bg-[#1a1f2d] text-[#7c859e]'
                              }`}
                            >
                              🔫 Shoot Outsider ({boss.side} Only)
                            </button>
                          </div>
                          <div className="text-[10.5px] font-semibold text-[#98a0b8]">
                            {targets.length === 0 ? (
                              <span>
                                No rival BB, Pimp, Kingpin, or Bodyguard on{' '}
                                <strong className="text-white">{boss.side} Side</strong> right now.
                              </span>
                            ) : (
                              <span className="text-[#fca5a5]">
                                {targets.length} rival target{targets.length === 1 ? '' : 's'} on{' '}
                                <strong>{boss.side} Side</strong> · Clicking Shoot Outsider fires 1
                                shot and ends your turn (no card draw).
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. Hire Crew on Selected Side */}
          <section className="rounded-xl border border-[#2f3447] bg-[#111520] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <UserPlus className="h-4 w-4 text-[#4ade80]" />
                <h3 className="text-sm font-black uppercase tracking-wide text-white">
                  Hire Crew — {buySide} Side
                </h3>
              </div>
              <span className="text-[10.5px] font-bold text-[#98a0b8]">
                BG joins {selectedCoord ?? START_SQUARE[buySide].Pimp}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(['HIT', 'BG', 'Pimp'] as const).map((role) => {
                const cost = getBuyCost(buySide, role);
                const affordable = player.cash >= cost;
                return (
                  <button
                    key={role}
                    type="button"
                    disabled={!affordable}
                    onClick={() => onBuyPiece(role)}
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
                Spawns on {buySide} Side ({ROLE_META.HIT.short} at {START_SQUARE[buySide].HIT},{' '}
                {ROLE_META.Pimp.short} at {START_SQUARE[buySide].Pimp}).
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
