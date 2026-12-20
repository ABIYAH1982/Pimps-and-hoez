import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { PieceCustomization } from '../game/customization';
import { sfx } from '../game/sound';
import type { CrewTheme, Role } from '../game/types';

export const BOSS_CONFRONTATION_TIMINGS = {
  ZOOM_IN_MS: 860,
  WALK_TO_MS: 1550,
  BUMP_MS: 320,
  REACT_MS: 2500,
  WALK_BACK_MS: 1450,
} as const;

export interface BossConfrontationData {
  bossPieceId: number;
  victimPieceId: number;
  bossLabel: string;
  bossIcon: string;
  bossColor: string;
  bossTheme?: CrewTheme;
  bossRole?: Role;
  bossCustom?: PieceCustomization;
  artwork: string | null;
  artworkFaces: 'left' | 'right';
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  line: string;
  lossAmount: number;
  badgeText?: string;
  actionType?: 'slap' | 'punch';
}

interface BossConfrontationProps {
  data: BossConfrontationData;
  onWalkToStart?: () => void;
  onSlapImpact?: () => void;
  onWalkBackStart?: () => void;
  onComplete: () => void;
}

type Stage = 'zoom_in' | 'walk_to' | 'bump' | 'react' | 'walk_back';

const FLYING_BILLS = [
  { bx: '-62px', by: '-78px', br: '-140deg', delay: '0s' },
  { bx: '-36px', by: '-96px', br: '110deg', delay: '0.07s' },
  { bx: '48px', by: '-88px', br: '170deg', delay: '0.04s' },
  { bx: '72px', by: '-64px', br: '-95deg', delay: '0.11s' },
  { bx: '-52px', by: '-44px', br: '210deg', delay: '0.16s' },
  { bx: '56px', by: '-42px', br: '-190deg', delay: '0.13s' },
  { bx: '14px', by: '-108px', br: '145deg', delay: '0.2s' },
  { bx: '-16px', by: '-92px', br: '-120deg', delay: '0.24s' },
];

interface BubbleLayout {
  left: number;
  top: number;
  width: number;
  placement: 'above' | 'below';
  pointerLeft: number;
}

function clamp(val: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.max(min, Math.min(max, val));
}

export function BossConfrontation({
  data,
  onWalkToStart,
  onSlapImpact,
  onWalkBackStart,
  onComplete,
}: BossConfrontationProps) {
  const [stage, setStage] = useState<Stage>('zoom_in');
  const [bubbleLayout, setBubbleLayout] = useState<BubbleLayout | null>(null);
  const bossFigureRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  const callbacksRef = useRef({
    onWalkToStart,
    onSlapImpact,
    onWalkBackStart,
    onComplete,
  });
  callbacksRef.current = {
    onWalkToStart,
    onSlapImpact,
    onWalkBackStart,
    onComplete,
  };

  useEffect(() => {
    const timers: number[] = [];
    const { ZOOM_IN_MS, WALK_TO_MS, BUMP_MS, REACT_MS, WALK_BACK_MS } =
      BOSS_CONFRONTATION_TIMINGS;

    const tWalk = ZOOM_IN_MS + 40;
    const tBump = tWalk + WALK_TO_MS;
    const tReact = tBump + BUMP_MS;
    const tBack = tReact + REACT_MS;
    const tDone = tBack + WALK_BACK_MS + 60;

    timers.push(
      window.setTimeout(() => {
        setStage('walk_to');
        callbacksRef.current.onWalkToStart?.();
      }, tWalk),
    );

    timers.push(
      window.setTimeout(() => {
        setStage('bump');
        if (data.actionType === 'punch') {
          sfx.punch();
        } else {
          sfx.slap();
        }
        callbacksRef.current.onSlapImpact?.();
      }, tBump),
    );

    timers.push(
      window.setTimeout(() => {
        setStage('react');
        sfx.comedyLoss();
      }, tReact),
    );

    timers.push(
      window.setTimeout(() => {
        setStage('walk_back');
        callbacksRef.current.onWalkBackStart?.();
      }, tBack),
    );

    timers.push(
      window.setTimeout(() => {
        callbacksRef.current.onComplete();
      }, tDone),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [data]);

  // Keep the comic speech bubble strictly inside viewport safe bounds at all zoom levels & board corners
  useLayoutEffect(() => {
    if (stage !== 'react') {
      setBubbleLayout(null);
      return;
    }

    let rafId = 0;
    const updateBubblePosition = () => {
      const figEl = bossFigureRef.current;
      if (!figEl || typeof window === 'undefined') return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 12;
      const topSafe = 68;
      const bottomSafe = 16;
      const gap = 14;

      const rect = figEl.getBoundingClientRect();
      const targetWidth = Math.min(286, Math.max(200, vw - margin * 2));
      const measuredHeight = bubbleRef.current?.offsetHeight ?? 98;

      const centerX = rect.left + rect.width / 2;
      const clampedLeft = clamp(
        centerX - targetWidth / 2,
        margin,
        vw - targetWidth - margin,
      );

      // Prefer placing above the Boss if enough clearance remains below the top HUD
      const aboveTop = rect.top - measuredHeight - gap;
      const belowTop = rect.bottom + gap;
      let placement: 'above' | 'below' = 'above';
      let finalTop = aboveTop;

      if (aboveTop < topSafe) {
        if (belowTop + measuredHeight <= vh - bottomSafe) {
          placement = 'below';
          finalTop = belowTop;
        } else {
          // Whichever side offers more room wins, then clamp inside viewport
          const spaceAbove = rect.top - topSafe;
          const spaceBelow = vh - bottomSafe - rect.bottom;
          placement = spaceBelow > spaceAbove ? 'below' : 'above';
          finalTop = clamp(
            placement === 'above' ? aboveTop : belowTop,
            topSafe,
            Math.max(topSafe, vh - measuredHeight - bottomSafe),
          );
        }
      }

      const pointerLeft = clamp(centerX - clampedLeft, 20, targetWidth - 20);

      setBubbleLayout({
        left: Math.round(clampedLeft),
        top: Math.round(finalTop),
        width: Math.round(targetWidth),
        placement,
        pointerLeft: Math.round(pointerLeft),
      });
    };

    updateBubblePosition();
    // Re-measure across a few animation frames while boss shake & bubble height settle
    let frames = 0;
    const tick = () => {
      updateBubblePosition();
      frames++;
      if (frames < 18) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);

    window.addEventListener('resize', updateBubblePosition);
    window.addEventListener('scroll', updateBubblePosition, true);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateBubblePosition);
      window.removeEventListener('scroll', updateBubblePosition, true);
    };
  }, [stage]);

  const approachFromLeft = data.toX >= data.fromX;
  const closeOffset = approachFromLeft ? -18 : 18;
  const bumpOffset = approachFromLeft ? -5 : 5;
  const targetX =
    stage === 'bump' ? data.toX + bumpOffset : data.toX + closeOffset;
  const targetY = data.toY;

  const isAtTarget = stage === 'walk_to' || stage === 'bump' || stage === 'react';
  const curX = isAtTarget ? targetX : data.fromX;
  const curY = isAtTarget ? targetY : data.fromY;

  const moveDuration =
    stage === 'walk_to'
      ? BOSS_CONFRONTATION_TIMINGS.WALK_TO_MS
      : stage === 'bump'
        ? 140
        : stage === 'react'
          ? 220
          : stage === 'walk_back'
            ? BOSS_CONFRONTATION_TIMINGS.WALK_BACK_MS
            : 0;

  const facingRight =
    stage === 'walk_back' ? data.fromX >= data.toX : data.toX >= data.fromX;
  const flipX =
    (data.artworkFaces === 'left' && facingRight) ||
    (data.artworkFaces === 'right' && !facingRight);

  const isPunch = data.actionType === 'punch';
  const isWalking = stage === 'walk_to' || stage === 'walk_back';
  const lungeX = approachFromLeft ? (isPunch ? '14px' : '10px') : isPunch ? '-14px' : '-10px';
  const lungeRot = approachFromLeft ? (isPunch ? '15deg' : '11deg') : isPunch ? '-15deg' : '-11deg';

  const speechBubblePortal =
    stage === 'react' && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={bubbleRef}
            role="status"
            aria-live="assertive"
            className={`${bubbleLayout ? 'celebrate-card' : 'bubble-pop'} pointer-events-none fixed z-[80] rounded-2xl border-[2.5px] border-[#111] bg-[#ffe066] px-3.5 py-2.5 text-center shadow-[0_14px_34px_rgba(0,0,0,0.88)]`}
            style={{
              left: bubbleLayout ? `${bubbleLayout.left}px` : '50%',
              top: bubbleLayout ? `${bubbleLayout.top}px` : '80px',
              width: bubbleLayout ? `${bubbleLayout.width}px` : 'min(286px, calc(100vw - 24px))',
              transform: bubbleLayout ? undefined : 'translateX(-50%)',
              opacity: bubbleLayout ? 1 : 0,
            }}
          >
            <div className="font-display text-[13px] font-black uppercase leading-snug tracking-tight text-[#111]">
              {data.line}
            </div>
            <div className="mt-1 font-mono text-[11px] font-black text-[#b91c1c]">
              {data.lossAmount > 0
                ? `-$${data.lossAmount.toLocaleString()}`
                : data.badgeText ?? 'BUSTED!'}
            </div>
            {bubbleLayout && (
              <div
                aria-hidden="true"
                className={`absolute h-3.5 w-3.5 -translate-x-1/2 rotate-45 bg-[#ffe066] ${
                  bubbleLayout.placement === 'above'
                    ? '-bottom-[8px] border-b-[2.5px] border-r-[2.5px] border-[#111]'
                    : '-top-[8px] border-l-[2.5px] border-t-[2.5px] border-[#111]'
                }`}
                style={{ left: `${bubbleLayout.pointerLeft}px` }}
              />
            )}
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div
        aria-live="assertive"
        className="piece-3d-stage pointer-events-none absolute left-0 top-0 z-50 flex flex-col items-center justify-end"
        style={{
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          transform: `translate3d(${curX}px, ${curY}px, 0) translate3d(-50%, -82%, 0)`,
          transition:
            moveDuration > 0
              ? `transform ${moveDuration}ms cubic-bezier(0.25, 0.85, 0.35, 1)`
              : 'none',
        }}
      >
        {/* Comic SLAP! or chest POW! burst right at contact when Boss bumps into victim */}
        {stage === 'bump' && (
          <div
            aria-hidden="true"
            className={`slap-burst-pop pointer-events-none absolute z-40 whitespace-nowrap rounded-xl border-2 border-[#111] px-2.5 py-1 font-display text-sm font-black uppercase tracking-wider text-[#ffe066] ${
              isPunch
                ? 'top-[44%] bg-[#ea580c] shadow-[0_6px_20px_rgba(234,88,12,0.85)]'
                : 'top-[18%] bg-[#ff3b30] shadow-[0_6px_18px_rgba(255,59,48,0.75)]'
            }`}
            style={{ left: approachFromLeft ? '88%' : '12%' }}
          >
            {isPunch ? '👊 POW!' : '💥 SLAP!'}
          </div>
        )}

        {/* Flying Cash Bills during reaction */}
        {stage === 'react' && (
          <div aria-hidden="true" className="pointer-events-none absolute bottom-10 left-1/2 z-20">
            {FLYING_BILLS.map((bill, idx) => (
              <span
                key={idx}
                className="bill-scatter absolute left-0 top-0 text-xl"
                style={
                  {
                    '--bx': bill.bx,
                    '--by': bill.by,
                    '--br': bill.br,
                    animationDelay: bill.delay,
                  } as CSSProperties
                }
              >
                💸
              </span>
            ))}
          </div>
        )}

        {/* Original Boss character cutout artwork */}
        <div
          ref={bossFigureRef}
          className={`relative z-20 flex items-end justify-center ${
            stage === 'bump'
              ? isPunch
                ? 'boss-punch-lunge'
                : 'boss-slap-lunge'
              : stage === 'react'
                ? 'boss-react-shake'
                : isWalking
                  ? 'piece-walk-stride'
                  : ''
          }`}
          style={
            stage === 'bump'
              ? ({ '--lunge-x': lungeX, '--lunge-rot': lungeRot } as CSSProperties)
              : undefined
          }
        >
          {data.artwork ? (
            <img
              src={data.artwork}
              alt=""
              className="piece-3d-img h-[112px] w-auto select-none object-contain"
              style={flipX ? { transform: 'scaleX(-1)' } : undefined}
            />
          ) : (
            <div
              className="rounded-xl border-2 bg-[#141824]/95 px-3 py-2 text-3xl shadow-2xl"
              style={{ borderColor: data.bossColor }}
            >
              {data.bossIcon}
            </div>
          )}
        </div>

        {/* 3D Animated Figurine Pedestal */}
        <div
          aria-hidden="true"
          className={`relative z-10 -mt-2.5 flex w-14 flex-col items-center ${
            isWalking ? 'walk-shadow-pulse' : ''
          }`}
        >
          <span
            className="piece-3d-pedestal-top block h-[9px] w-full rounded-full"
            style={{
              background: `radial-gradient(ellipse at 35% 30%, #ffffffbb 0%, ${data.bossColor} 58%, #0f172a 100%)`,
              boxShadow: `0 0 14px ${data.bossColor}`,
            }}
          />
          <span className="piece-3d-pedestal-rim -mt-[4px] block h-[5px] w-[96%] rounded-full" />
        </div>
      </div>

      {speechBubblePortal}
    </>
  );
}
