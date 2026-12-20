import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Coord } from '../game/types';
import { DeckBackdropScene } from './DeckBackdropScene';

interface CardDeckStageProps {
  deckCount: number;
  discardPile: Coord[];
  canDraw: boolean;
  onDrawCard: () => void;
}

const STACK_OFFSETS = [
  { x: -5, y: 4, rot: -4.5 },
  { x: 4, y: 3, rot: 3.5 },
  { x: -3, y: 2, rot: -2.2 },
  { x: 3, y: 1, rot: 2.0 },
  { x: -1, y: 1, rot: -1.0 },
];

/**
 * Ultra decked-out luxury gold card back:
 * Deep imperial burgundy/purple velvet with 24k gold filigree framing,
 * corner diamond studs, holographic sheen, and embossed "PIMPS & HOES" gold insignia.
 */
export function SquareCardBack({
  deckCount,
  footerText = 'VIP DECK',
}: {
  deckCount?: number;
  footerText?: string;
}) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[14px] border-[2.5px] border-[#fbbf24] bg-gradient-to-br from-[#4a0b22] via-[#220a22] to-[#0c0817] p-2 text-center shadow-[inset_0_2px_4px_rgba(255,255,255,0.4),inset_0_-4px_8px_rgba(0,0,0,0.85),0_6px_16px_rgba(0,0,0,0.9)]">
      {/* 24K Gold Double Filigree Border */}
      <div className="pointer-events-none absolute inset-1 rounded-[10px] border border-[#fde047]/60" />
      <div className="pointer-events-none absolute inset-2 rounded-[7px] border border-dashed border-[#fbbf24]/35" />

      {/* Holographic Gloss Foil Sheen */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 45%, rgba(251,191,36,0.2) 75%, rgba(0,0,0,0.4) 100%)',
        }}
      />

      {/* Top Header Row with Suits & Counter */}
      <div className="relative z-10 flex w-full items-center justify-between px-1 text-[9.5px] font-black text-[#fde047]">
        <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">♦</span>
        {deckCount !== undefined ? (
          <span className="rounded-md border border-[#fbbf24]/50 bg-black/70 px-1.5 py-0.5 font-mono text-[8.5px] font-black text-[#fde047] shadow-[0_0_8px_rgba(251,191,36,0.35)]">
            {deckCount}
          </span>
        ) : (
          <span className="text-[10px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">♛</span>
        )}
        <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">♠</span>
      </div>

      {/* Center Emblem: Crown, Golden Chain Swag, and Embossed Brand */}
      <div className="relative z-10 flex flex-col items-center justify-center px-1">
        <div className="relative">
          <span className="text-xl leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">👑</span>
          <span className="sparkle-twinkle absolute -right-2.5 -top-1 text-[10px] text-[#fde047]">
            ✨
          </span>
        </div>

        <div className="mt-0.5 font-display text-[13px] font-black uppercase leading-[1.05] tracking-tight text-[#fde047] drop-shadow-[0_2px_5px_rgba(0,0,0,0.95)] sm:text-[14.5px]">
          Pimps
          <br />
          &amp; Hoes
        </div>

        {/* Mini Gold Chain Swag Divider */}
        <div className="mt-0.5 flex items-center gap-0.5 text-[7px] text-[#fbbf24]/85">
          <span>●</span>
          <span>▬</span>
          <span>◆</span>
          <span>▬</span>
          <span>●</span>
        </div>
      </div>

      {/* Bottom Footer Row */}
      <div className="relative z-10 flex w-full items-center justify-between px-1 text-[9.5px] font-black text-[#fde047]">
        <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">♣</span>
        <span className="font-mono text-[7.5px] font-black uppercase tracking-widest text-[#fef08a] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
          {footerText}
        </span>
        <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">♥</span>
      </div>
    </div>
  );
}

/**
 * Ultra decked-out luxury gold card front:
 * Deep midnight carbon backing with beveled gold framing,
 * vibrant metallic coordinate typography, and glowing card rank badge.
 */
function SquareCardFront({ coord, stackIndex }: { coord: Coord; stackIndex?: number }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[14px] border-[2.5px] border-[#fbbf24] bg-gradient-to-br from-[#1c2235] via-[#101424] to-[#070912] p-2 text-center shadow-[inset_0_2px_4px_rgba(255,255,255,0.4),inset_0_-4px_8px_rgba(0,0,0,0.85),0_6px_16px_rgba(0,0,0,0.9)]">
      {/* 24K Gold Filigree Border */}
      <div className="pointer-events-none absolute inset-1 rounded-[10px] border border-[#fde047]/50" />

      {/* Holographic Sheen */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 50%, rgba(251,191,36,0.18) 100%)',
        }}
      />

      {/* Top Bar with Coordinate and Discard Index */}
      <div className="relative z-10 flex w-full items-center justify-between px-1">
        <span className="font-mono text-[10.5px] font-black tracking-wider text-[#fde047] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
          {coord}
        </span>
        {stackIndex !== undefined && (
          <span className="rounded-md border border-[#fbbf24]/60 bg-[#fbbf24]/20 px-1.5 py-0.5 font-mono text-[8.5px] font-black text-[#fef08a] shadow-[0_0_8px_rgba(251,191,36,0.3)]">
            #{stackIndex}
          </span>
        )}
      </div>

      {/* Big Sparkling Center Coordinate Display */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <span className="shiny-card-text font-display text-[35px] font-black leading-none tracking-tight drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)] sm:text-[40px]">
          {coord}
        </span>
        <span className="mt-0.5 font-mono text-[8px] font-black uppercase tracking-widest text-[#cbd5e1] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
          Board Cell
        </span>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-10 flex w-full items-center justify-between px-1">
        <span className="font-mono text-[8px] font-black uppercase tracking-wider text-[#fbbf24]/85">
          P&amp;H
        </span>
        <span className="font-mono text-[10.5px] font-black tracking-wider text-[#fde047] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
          {coord}
        </span>
      </div>
    </div>
  );
}

export function CardDeckStage({
  deckCount,
  discardPile,
  canDraw,
  onDrawCard,
}: CardDeckStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const drawSlotRef = useRef<HTMLButtonElement | null>(null);
  const discardSlotRef = useRef<HTMLDivElement | null>(null);

  const prevDiscardLenRef = useRef<number>(discardPile.length);
  const [flipState, setFlipState] = useState<{
    key: number;
    coord: Coord;
    targetIndex: number;
  } | null>(null);
  const [flipDx, setFlipDx] = useState<number>(148);
  const [landingImpact, setLandingImpact] = useState<boolean>(false);

  // Measure pixel distance between Draw slot and Discard slot for accurate 3D throw
  useLayoutEffect(() => {
    const measure = () => {
      if (!drawSlotRef.current || !discardSlotRef.current) return;
      const r1 = drawSlotRef.current.getBoundingClientRect();
      const r2 = discardSlotRef.current.getBoundingClientRect();
      const dx = r2.left - r1.left;
      if (dx > 20) setFlipDx(dx);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // When a card is drawn, trigger the spectacular 3D flip throw animation and shockwave
  useEffect(() => {
    const prevLen = prevDiscardLenRef.current;
    const currLen = discardPile.length;
    prevDiscardLenRef.current = currLen;

    if (currLen > prevLen && currLen > 0) {
      if (drawSlotRef.current && discardSlotRef.current) {
        const dx =
          discardSlotRef.current.getBoundingClientRect().left -
          drawSlotRef.current.getBoundingClientRect().left;
        if (dx > 20) setFlipDx(dx);
      }

      const newest = discardPile[currLen - 1];
      setFlipState({
        key: currLen,
        coord: newest,
        targetIndex: currLen,
      });

      // Landing impact shockwave fires right when card makes contact (~780ms)
      const shockwaveTimer = window.setTimeout(() => {
        setLandingImpact(true);
      }, 780);

      const resetImpactTimer = window.setTimeout(() => {
        setLandingImpact(false);
      }, 1320);

      const finishFlipTimer = window.setTimeout(() => {
        setFlipState(null);
      }, 920);

      return () => {
        window.clearTimeout(shockwaveTimer);
        window.clearTimeout(resetImpactTimer);
        window.clearTimeout(finishFlipTimer);
      };
    }
    if (currLen === 0) {
      setFlipState(null);
      setLandingImpact(false);
    }
  }, [discardPile]);

  // While card is mid-flight flipping from Left -> Right, show previous card as top of discard stack
  const restingDiscard = flipState ? discardPile.slice(0, -1) : discardPile;
  const topDiscard = restingDiscard.length > 0 ? restingDiscard[restingDiscard.length - 1] : null;
  const underLayers = restingDiscard.slice(Math.max(0, restingDiscard.length - 6), -1);

  const deckDepthLayers = Math.min(5, Math.max(1, Math.ceil(deckCount / 14)));

  return (
    <div
      ref={containerRef}
      className="deck-stage-pulse card-3d-scene relative mb-3.5 overflow-hidden rounded-2xl border-2 border-[#fbbf24]/50 bg-[#070811] p-3 shadow-[0_14px_36px_rgba(0,0,0,0.92)] sm:p-4"
    >
      {/* 1. SPECTACULAR ILLUSTRATED VECTOR BACKDROP SCENE:
          Pimp sitting on custom Pimp Mobile with Hoe by his side, shining Cuban chains,
          California palm trees, and sparkling diamond stars! */}
      <DeckBackdropScene />

      {/* Top High Roller VIP Gold Header Bar */}
      <div className="relative z-10 mb-2.5 flex items-center justify-between border-b border-[#fbbf24]/30 bg-black/60 px-3 py-1.5 backdrop-blur-md rounded-xl">
        <div className="flex items-center gap-1.5 text-[11px] font-black text-[#fde047]">
          <span>🌴</span>
          <span className="font-display uppercase tracking-wider text-[#fde047] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            VIP Pimp Deck
          </span>
        </div>

        <div className="flex items-center gap-1 text-[10px] font-bold text-[#fbbf24]">
          <span className="sparkle-twinkle">✨</span>
          <span className="font-mono text-[9px] uppercase tracking-widest text-amber-200/90">
            {deckCount} / 64 Cards Left
          </span>
          <span>🌴</span>
        </div>
      </div>

      {/* Main Card Stage Area: Left Draw Pile | Center Direction | Right Discard Stack */}
      <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-8">
        {/* === LEFT PILE: Ultra Decked-Out Draw Deck === */}
        <div className="flex flex-col items-center">
          <div className="relative flex h-[112px] w-[112px] items-center justify-center rounded-2xl border border-[#fbbf24]/30 bg-black/55 p-1 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.85)] sm:h-[128px] sm:w-[128px]">
            {/* Stacked 3D Deck Thickness Layers */}
            {Array.from({ length: deckDepthLayers }).map((_, idx) => {
              const offset = (deckDepthLayers - idx) * 2.4;
              return (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-[14px] border border-[#fbbf24]/50 bg-[#250b1a] shadow-md"
                  style={{
                    transform: `translate3d(${-offset * 0.45}px, ${offset}px, 0)`,
                  }}
                />
              );
            })}

            {/* Interactive Draw Button */}
            <button
              ref={drawSlotRef}
              type="button"
              disabled={!canDraw}
              onClick={onDrawCard}
              aria-label={`Tap deck to draw card (${deckCount} cards left)`}
              className={`relative z-10 h-full w-full rounded-[14px] transition-all duration-200 ${
                canDraw
                  ? 'cursor-pointer ring-2 ring-[#fde047] shadow-[0_0_28px_rgba(251,191,36,0.65)] hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(251,191,36,0.8)] active:translate-y-0 active:scale-[0.96]'
                  : 'cursor-default opacity-90'
              }`}
            >
              <SquareCardBack deckCount={deckCount} />

              {/* Sparkle Glint Highlights on Draw Deck when active */}
              {canDraw && (
                <>
                  <span className="sparkle-twinkle absolute -right-1 -top-1 text-base text-[#fde047] drop-shadow-[0_0_8px_#fde047]">
                    ✨
                  </span>
                  <span
                    className="sparkle-twinkle absolute -bottom-1 -left-1 text-sm text-[#fde047] drop-shadow-[0_0_8px_#fde047]"
                    style={{ animationDelay: '0.6s' }}
                  >
                    💎
                  </span>
                </>
              )}
            </button>

            {/* === ANIMATED 3D SPECTACULAR CARD FLIPPING FROM DRAW PILE -> DISCARD PILE === */}
            {flipState && (
              <div
                key={flipState.key}
                aria-hidden="true"
                className="card-flip-flyer pointer-events-none absolute inset-1 z-40"
                style={{ '--flip-dx': `${flipDx}px` } as CSSProperties}
              >
                {/* Mid-flight Sparkling Gold Trail Particles */}
                <span
                  className="flip-sparkle-float absolute left-1/2 top-1/2 text-sm text-[#fde047] drop-shadow-[0_0_8px_#fde047]"
                  style={{ '--sx': '-24px', '--sy': '-38px', animationDelay: '0.05s' } as CSSProperties}
                >
                  ✨
                </span>
                <span
                  className="flip-sparkle-float absolute left-1/2 top-1/2 text-xs text-[#fbbf24] drop-shadow-[0_0_8px_#fbbf24]"
                  style={{ '--sx': '32px', '--sy': '-46px', animationDelay: '0.12s' } as CSSProperties}
                >
                  ✦
                </span>
                <span
                  className="flip-sparkle-float absolute left-1/2 top-1/2 text-base text-amber-200 drop-shadow-[0_0_10px_#fde047]"
                  style={{ '--sx': '-10px', '--sy': '-65px', animationDelay: '0.2s' } as CSSProperties}
                >
                  🌟
                </span>
                <span
                  className="flip-sparkle-float absolute left-1/2 top-1/2 text-sm text-[#fde047] drop-shadow-[0_0_8px_#fde047]"
                  style={{ '--sx': '42px', '--sy': '-20px', animationDelay: '0.28s' } as CSSProperties}
                >
                  ✨
                </span>
                <span
                  className="flip-sparkle-float absolute left-1/2 top-1/2 text-xs text-[#fbbf24]"
                  style={{ '--sx': '18px', '--sy': '-52px', animationDelay: '0.36s' } as CSSProperties}
                >
                  ✦
                </span>

                {/* 3D Card Faces */}
                <div className="card-face-3d shadow-[0_20px_42px_rgba(0,0,0,0.95)]">
                  <SquareCardBack />
                </div>
                <div className="card-face-3d card-face-front-3d shadow-[0_20px_42px_rgba(0,0,0,0.95)]">
                  <SquareCardFront coord={flipState.coord} stackIndex={flipState.targetIndex} />
                </div>
              </div>
            )}
          </div>

          {/* Draw Label Indicator */}
          <span
            className={`mt-2 font-mono text-[10.5px] font-black uppercase tracking-wider ${
              canDraw
                ? 'text-[#fde047] drop-shadow-[0_0_8px_rgba(251,191,36,0.6)] animate-pulse'
                : 'text-[#f5b942]'
            }`}
          >
            {canDraw ? `TAP TO DRAW (${deckCount})` : `Draw Pile (${deckCount})`}
          </span>
        </div>

        {/* Center Golden Flip Flow Indicator */}
        <div
          aria-hidden="true"
          className="flex flex-col items-center justify-center rounded-xl border border-[#fbbf24]/30 bg-black/60 px-2 py-2 backdrop-blur-md text-[#fde047]"
        >
          <span className="text-xl font-black drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]">➜</span>
          <span className="mt-0.5 font-mono text-[8.5px] font-black uppercase tracking-widest text-[#fde047]">
            Flip
          </span>
          <span className="text-[10px] text-amber-300">✨</span>
        </div>

        {/* === RIGHT PILE: Ultra Decked-Out Discard Stack === */}
        <div className="flex flex-col items-center">
          <div
            ref={discardSlotRef}
            className={`relative flex h-[112px] w-[112px] items-center justify-center rounded-2xl border border-[#fbbf24]/30 bg-black/55 p-1 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.85)] sm:h-[128px] sm:w-[128px] ${
              landingImpact ? 'discard-impact-bounce' : ''
            }`}
          >
            {/* Landing Golden Shockwave Ring */}
            {landingImpact && (
              <div
                aria-hidden="true"
                className="discard-land-shockwave pointer-events-none absolute left-1/2 top-1/2 h-full w-full rounded-2xl border-2 border-[#fde047] bg-[#fde047]/20"
              />
            )}

            {/* Previously Drawn Stacked Cards Poking Out Underneath */}
            {underLayers.map((coord, i) => {
              const st = STACK_OFFSETS[i % STACK_OFFSETS.length];
              return (
                <div
                  key={`${coord}-${i}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-[14px] border border-[#fbbf24]/40 bg-[#121622] shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
                  style={{
                    transform: `translate3d(${st.x}px, ${st.y}px, 0) rotate(${st.rot}deg)`,
                  }}
                >
                  <div className="p-1 font-mono text-[9px] font-black text-[#fbbf24]/70">
                    {coord}
                  </div>
                </div>
              );
            })}

            {/* Top resting card on the discard stack */}
            {topDiscard ? (
              <div className="relative z-10 h-full w-full shadow-[0_12px_26px_rgba(0,0,0,0.9)]">
                <SquareCardFront coord={topDiscard} stackIndex={restingDiscard.length} />
              </div>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center rounded-[14px] border-2 border-dashed border-[#fbbf24]/40 bg-[#090b14]/90 p-2 text-center">
                <span className="text-lg">🎴</span>
                <span className="mt-1 font-mono text-[9.5px] font-black uppercase tracking-wider text-[#94a3b8]">
                  Discard
                  <br />
                  Stack
                </span>
              </div>
            )}
          </div>

          {/* Discard Stack Label */}
          <span className="mt-2 font-mono text-[10.5px] font-black uppercase tracking-wider text-[#cbd5e1]">
            Discard Stack ({discardPile.length})
          </span>
        </div>
      </div>
    </div>
  );
}
