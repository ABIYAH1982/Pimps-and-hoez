import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { GAME_CONFIG } from '../game/config';
import type { CarCustomization } from '../game/customization';
import { sfx } from '../game/sound';
import type { Coord, CrewTheme, Side } from '../game/types';
import { PimpMobileCar } from './PimpMobileCar';

export interface DriveByTargetSnap {
  pieceId: number;
  label: string;
  icon: string;
  color: string;
  art: string | null;
  faces: 'left' | 'right';
  x: number;
  y: number;
  coord: Coord;
  newShots: number;
  killed: boolean;
  line: string;
}

export interface DriveByData {
  shooterPieceId: number;
  shooterLabel: string;
  shooterIcon: string;
  shooterColor: string;
  shooterArt: string | null;
  shooterFaces: 'left' | 'right';
  shooterTheme: CrewTheme;
  carCustom?: CarCustomization;
  fromSide: Side;
  fromCoord: Coord;
  fromX: number;
  fromY: number;
  targetSide: Side;
  targets: DriveByTargetSnap[]; // strictly 3 targets
  laughLine: string;
}

interface DriveByOverlayProps {
  data: DriveByData;
  onArriveAtTargetSide?: () => void;
  onShotImpact?: () => void;
  onSkirtBackStart?: () => void;
  onComplete: () => void;
}

type DriveByPhase =
  | 'board_car'
  | 'shoot_0'
  | 'react_0'
  | 'shoot_1'
  | 'react_1'
  | 'shoot_2'
  | 'react_2'
  | 'skirt_back'
  | 'home_laugh';

interface BubbleLayout {
  left: number;
  top: number;
  width: number;
  placement: 'above' | 'below';
  pointerLeft: number;
}

const DEATH_PROPS = [
  { emoji: '👟', px: '-42px', py: '-76px', pr: '-200deg', delay: '0s' },
  { emoji: '💸', px: '44px', py: '-82px', pr: '180deg', delay: '0.05s' },
  { emoji: '🧢', px: '10px', py: '-98px', pr: '240deg', delay: '0.08s' },
];

function clamp(val: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.max(min, Math.min(max, val));
}

function Ak47RifleSvg({ facingRight }: { facingRight: boolean }) {
  return (
    <svg
      width="68"
      height="26"
      viewBox="0 0 68 26"
      aria-hidden="true"
      className="drop-shadow-[0_3px_8px_rgba(0,0,0,0.9)]"
      style={facingRight ? undefined : { transform: 'scaleX(-1)' }}
    >
      {/* Wooden stock */}
      <path
        d="M2 10 L16 9 L16 14 L4 18 C2.5 18 1.5 16 2 10 Z"
        fill="#92400e"
        stroke="#111"
        strokeWidth="1.4"
      />
      {/* Receiver */}
      <rect x="15" y="8" width="24" height="6.5" rx="1.2" fill="#1e293b" stroke="#0f172a" strokeWidth="1.3" />
      {/* Pistol grip */}
      <path d="M18 14 L23 14 L20.5 23 L16 22 Z" fill="#78350f" stroke="#111" strokeWidth="1.2" />
      {/* Iconic curved banana magazine */}
      <path
        d="M29 14 L35 14 C36 18.5 38 22 41 24.5 L35.5 25 C32 22.5 30 18.5 29 14 Z"
        fill="#b45309"
        stroke="#111"
        strokeWidth="1.3"
      />
      {/* Wooden handguard & gas tube */}
      <rect x="39" y="8.5" width="12" height="5" rx="1" fill="#b45309" stroke="#111" strokeWidth="1.2" />
      {/* Long barrel + front sight */}
      <rect x="51" y="9.8" width="14" height="2.6" rx="0.8" fill="#475569" stroke="#0f172a" strokeWidth="1.1" />
      <path d="M61 6 L63.5 6 L63.5 10 L61 10 Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.9" />
    </svg>
  );
}

export function DriveByOverlay({
  data,
  onArriveAtTargetSide,
  onShotImpact,
  onSkirtBackStart,
  onComplete,
}: DriveByOverlayProps) {
  const [phase, setPhase] = useState<DriveByPhase>('board_car');
  const [shotIndexes, setShotIndexes] = useState<number[]>([]);
  const [bubbleLayout, setBubbleLayout] = useState<BubbleLayout | null>(null);

  const activeFigRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const callbacksRef = useRef({
    onArriveAtTargetSide,
    onShotImpact,
    onSkirtBackStart,
    onComplete,
  });
  callbacksRef.current = {
    onArriveAtTargetSide,
    onShotImpact,
    onSkirtBackStart,
    onComplete,
  };

  useEffect(() => {
    const timers: number[] = [];
    let t = 0;

    // Stage 1: Hop in car & rev up
    sfx.carBoard();

    t += 780;
    const tArrive = t;
    timers.push(
      window.setTimeout(() => {
        callbacksRef.current.onArriveAtTargetSide?.();
        sfx.tireSkirt();
      }, tArrive - 260),
    );

    // Fire at each of the 3 targets cleanly with a readable 2.65s speech bubble after each hit
    data.targets.forEach((tgt, idx) => {
      const fireTime = t;
      timers.push(
        window.setTimeout(() => {
          setPhase(`shoot_${idx}` as DriveByPhase);
          sfx.gunDraw();
        }, fireTime),
      );

      const impactTime = fireTime + 560;
      timers.push(
        window.setTimeout(() => {
          setShotIndexes((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
          setPhase(`react_${idx}` as DriveByPhase);
          sfx.shot();
          callbacksRef.current.onShotImpact?.();
          if (tgt.killed) {
            window.setTimeout(() => sfx.hilariousDeath(), 180);
          } else {
            window.setTimeout(() => sfx.comedyLoss(), 180);
          }
        }, impactTime),
      );

      t = impactTime + 2650;
    });

    // Skirt off in getaway car and ride back to shooter's home spot laughing!
    const tSkirt = t;
    timers.push(
      window.setTimeout(() => {
        setPhase('skirt_back');
        sfx.tireSkirt();
        window.setTimeout(() => sfx.evilLaugh(), 280);
        callbacksRef.current.onSkirtBackStart?.();
      }, tSkirt),
    );

    const tHome = tSkirt + 1750;
    timers.push(
      window.setTimeout(() => {
        setPhase('home_laugh');
        sfx.evilLaugh();
      }, tHome),
    );

    const tDone = tHome + 1700;
    timers.push(
      window.setTimeout(() => {
        callbacksRef.current.onComplete();
      }, tDone),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [data]);

  // Determine which entity holds the active speech bubble
  const activeTargetReactIdx =
    phase === 'react_0' ? 0 : phase === 'react_1' ? 1 : phase === 'react_2' ? 2 : null;
  const isLaughingBack = phase === 'skirt_back' || phase === 'home_laugh';
  const showBubble = activeTargetReactIdx !== null || isLaughingBack;

  // Position car beside the active target (or at home square during boarding / return)
  let carX = data.fromX;
  let carY = data.fromY;
  let aimTargetIdx = 0;

  if (phase === 'shoot_0' || phase === 'react_0') {
    aimTargetIdx = 0;
  } else if (phase === 'shoot_1' || phase === 'react_1') {
    aimTargetIdx = 1;
  } else if (phase === 'shoot_2' || phase === 'react_2') {
    aimTargetIdx = 2;
  }

  const isEngagingTarget =
    phase === 'shoot_0' ||
    phase === 'react_0' ||
    phase === 'shoot_1' ||
    phase === 'react_1' ||
    phase === 'shoot_2' ||
    phase === 'react_2';

  const activeTarget = data.targets[aimTargetIdx] ?? data.targets[0];
  if (isEngagingTarget && activeTarget) {
    // Park car slightly offset to the left or right of the victim so muzzle flash + tracer read cleanly!
    const offsetSide = activeTarget.x > data.fromX ? -86 : 86;
    carX = activeTarget.x + offsetSide;
    carY = activeTarget.y + 18;
  }

  const isFiringNow = phase === 'shoot_0' || phase === 'shoot_1' || phase === 'shoot_2';
  const isCruising = isEngagingTarget || phase === 'skirt_back';
  const carFacesRight =
    phase === 'skirt_back'
      ? data.fromX >= (data.targets[data.targets.length - 1]?.x ?? data.fromX)
      : activeTarget
        ? activeTarget.x >= carX
        : true;

  // Measure active figure / car rect to place comic bubble strictly within viewport
  useLayoutEffect(() => {
    if (!showBubble) {
      setBubbleLayout(null);
      return;
    }

    let rafId = 0;
    const updateBubblePosition = () => {
      const figEl = activeFigRef.current;
      if (!figEl || typeof window === 'undefined') return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 12;
      const topSafe = 68;
      const bottomSafe = 16;
      const gap = 14;

      const rect = figEl.getBoundingClientRect();
      const targetWidth = Math.min(290, Math.max(204, vw - margin * 2));
      const measuredHeight = bubbleRef.current?.offsetHeight ?? 94;

      const centerX = rect.left + rect.width / 2;
      const clampedLeft = clamp(centerX - targetWidth / 2, margin, vw - targetWidth - margin);

      const aboveTop = rect.top - measuredHeight - gap;
      const belowTop = rect.bottom + gap;
      let placement: 'above' | 'below' = 'above';
      let finalTop = aboveTop;

      if (aboveTop < topSafe) {
        if (belowTop + measuredHeight <= vh - bottomSafe) {
          placement = 'below';
          finalTop = belowTop;
        } else {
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
    let frames = 0;
    const tick = () => {
      updateBubblePosition();
      frames++;
      if (frames < 28) {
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
  }, [showBubble, phase]);

  const activeVictim = activeTargetReactIdx !== null ? data.targets[activeTargetReactIdx] : null;
  const bubblePortal =
    showBubble && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={bubbleRef}
            role="status"
            aria-live="assertive"
            className={`${bubbleLayout ? 'celebrate-card' : 'bubble-pop'} pointer-events-none fixed z-[80] rounded-2xl border-[2.5px] border-[#111] px-3.5 py-2.5 text-center shadow-[0_14px_34px_rgba(0,0,0,0.9)] ${
              isLaughingBack
                ? 'bg-[#bbf7d0]'
                : activeVictim?.killed
                  ? 'bg-[#fecaca]'
                  : 'bg-[#ffe066]'
            }`}
            style={{
              left: bubbleLayout ? `${bubbleLayout.left}px` : '50%',
              top: bubbleLayout ? `${bubbleLayout.top}px` : '80px',
              width: bubbleLayout ? `${bubbleLayout.width}px` : 'min(290px, calc(100vw - 24px))',
              transform: bubbleLayout ? undefined : 'translateX(-50%)',
              opacity: bubbleLayout ? 1 : 0,
            }}
          >
            <div className="font-display text-[13px] font-black uppercase leading-snug tracking-tight text-[#111]">
              {isLaughingBack ? data.laughLine : activeVictim?.line}
            </div>
            <div
              className={`mt-1 font-mono text-[11px] font-black ${
                isLaughingBack ? 'text-[#15803d]' : 'text-[#b91c1c]'
              }`}
            >
              {isLaughingBack
                ? `${data.shooterLabel} · DRIVE-BY COMPLETE!`
                : activeVictim?.killed
                  ? `💀 ${activeVictim.label} WASTED! (${activeVictim.newShots}/${GAME_CONFIG.MAX_SHOTS})`
                  : `🔥 SHOT! ${activeVictim?.label} (${activeVictim?.newShots}/${GAME_CONFIG.MAX_SHOTS})`}
            </div>
            {bubbleLayout && (
              <div
                aria-hidden="true"
                className={`absolute h-3.5 w-3.5 -translate-x-1/2 rotate-45 ${
                  isLaughingBack
                    ? 'bg-[#bbf7d0]'
                    : activeVictim?.killed
                      ? 'bg-[#fecaca]'
                      : 'bg-[#ffe066]'
                } ${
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

  const carMoveMs =
    phase === 'skirt_back' ? 1450 : phase === 'shoot_0' ? 520 : 420;

  // Bullet tracer from getaway car AK barrel to active target
  const dx = activeTarget ? activeTarget.x - carX : 0;
  const dy = activeTarget ? activeTarget.y - carY : 0;
  const dist = Math.hypot(dx, dy) || 1;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const muzzleX = carX + (carFacesRight ? 30 : -30);
  const muzzleY = carY - 38;

  return (
    <>
      {/* 1. Render all 3 Targets with Sweat -> Hit Recoil -> KO Flop & Ghost */}
      {data.targets.map((tgt, idx) => {
        const hasBeenShot = shotIndexes.includes(idx);
        const isCurrentTarget = aimTargetIdx === idx && isEngagingTarget;
        const hitFromLeft = carX <= tgt.x;
        const hitDir = hitFromLeft ? '14px' : '-14px';
        const hitRot = hitFromLeft ? '18deg' : '-18deg';
        const flopAngle = hitFromLeft ? '90deg' : '-90deg';
        const flopOvershoot = hitFromLeft ? '116deg' : '-116deg';
        const flopBounce = hitFromLeft ? '82deg' : '-82deg';
        const tgtFlip =
          (tgt.faces === 'left' && !hitFromLeft) || (tgt.faces === 'right' && hitFromLeft);

        const isDeadFlopped = hasBeenShot && tgt.killed;
        const motionClass = isDeadFlopped
          ? 'death-flop-over'
          : hasBeenShot && activeTargetReactIdx === idx
            ? 'shot-hit-recoil'
            : isCurrentTarget
              ? 'shot-target-sweat'
              : 'piece-idle-bob';

        return (
          <div
            key={tgt.pieceId}
            className="piece-3d-stage pointer-events-none absolute left-0 top-0 z-50 flex flex-col items-center justify-end"
            style={{
              transform: `translate3d(${tgt.x}px, ${tgt.y}px, 0) translate3d(-50%, -82%, 0)`,
            }}
          >
            {isCurrentTarget && !hasBeenShot && (
              <div
                aria-hidden="true"
                className="crosshair-pulse pointer-events-none absolute left-1/2 top-[44%] z-40 h-14 w-14 rounded-full border-[3px] border-[#ef4444] shadow-[0_0_16px_rgba(239,68,68,0.85)]"
              >
                <span className="absolute left-1/2 top-0 h-3 w-[2.5px] -translate-x-1/2 bg-[#ef4444]" />
                <span className="absolute bottom-0 left-1/2 h-3 w-[2.5px] -translate-x-1/2 bg-[#ef4444]" />
                <span className="absolute left-0 top-1/2 h-[2.5px] w-3 -translate-y-1/2 bg-[#ef4444]" />
                <span className="absolute right-0 top-1/2 h-[2.5px] w-3 -translate-y-1/2 bg-[#ef4444]" />
              </div>
            )}

            {hasBeenShot && activeTargetReactIdx === idx && (
              <div
                aria-hidden="true"
                className={`slap-burst-pop pointer-events-none absolute left-1/2 top-[22%] z-40 whitespace-nowrap rounded-xl border-2 border-[#111] px-2.5 py-1 font-display text-sm font-black uppercase tracking-wider text-[#fef08a] shadow-2xl ${
                  tgt.killed ? 'bg-[#991b1b]' : 'bg-[#dc2626]'
                }`}
              >
                {tgt.killed ? '💀 WASTED!' : `💥 HIT! ${tgt.newShots}/${GAME_CONFIG.MAX_SHOTS}`}
              </div>
            )}

            {isDeadFlopped && (
              <>
                <div aria-hidden="true" className="pointer-events-none absolute bottom-12 left-1/2 z-30">
                  {DEATH_PROPS.map((prop, pIdx) => (
                    <span
                      key={pIdx}
                      className="death-prop-fly absolute left-0 top-0 text-lg drop-shadow-md"
                      style={
                        {
                          '--px': prop.px,
                          '--py': prop.py,
                          '--pr': prop.pr,
                          animationDelay: prop.delay,
                        } as CSSProperties
                      }
                    >
                      {prop.emoji}
                    </span>
                  ))}
                </div>
                <span
                  aria-hidden="true"
                  className="ghost-float-up pointer-events-none absolute bottom-8 left-1/2 z-40 text-2xl drop-shadow-[0_0_10px_rgba(255,255,255,0.85)]"
                >
                  👻
                </span>
              </>
            )}

            <div
              ref={activeTargetReactIdx === idx ? activeFigRef : undefined}
              className={`relative z-20 flex items-end justify-center ${motionClass}`}
              style={
                {
                  '--hit-dir': hitDir,
                  '--hit-rot': hitRot,
                  '--flop-angle': flopAngle,
                  '--flop-overshoot': flopOvershoot,
                  '--flop-bounce': flopBounce,
                } as CSSProperties
              }
            >
              {tgt.art ? (
                <img
                  src={tgt.art}
                  alt=""
                  className="piece-3d-img h-[98px] w-auto select-none object-contain"
                  style={tgtFlip ? { transform: 'scaleX(-1)' } : undefined}
                />
              ) : (
                <div
                  className="rounded-xl border-2 bg-[#141824]/95 px-3 py-2 text-2xl shadow-2xl"
                  style={{ borderColor: tgt.color }}
                >
                  {tgt.icon}
                </div>
              )}
              {isDeadFlopped && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-[6%] z-30 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#111] bg-black/90 px-1.5 py-0.5 font-mono text-[9px] font-black tracking-widest text-[#f87171] shadow"
                >
                  X_X
                </span>
              )}
            </div>

            <div
              aria-hidden="true"
              className={`relative z-10 -mt-2.5 flex w-12 flex-col items-center ${
                isDeadFlopped ? 'opacity-40' : ''
              }`}
            >
              <span
                className="piece-3d-pedestal-top block h-[8px] w-full rounded-full"
                style={{
                  background: `radial-gradient(ellipse at 35% 30%, #ffffffbb 0%, ${tgt.color} 58%, #0f172a 100%)`,
                  boxShadow: `0 0 12px ${tgt.color}`,
                }}
              />
              <span className="piece-3d-pedestal-rim -mt-[4px] block h-[4px] w-[96%] rounded-full" />
            </div>
          </div>
        );
      })}

      {/* 2. Getaway Car + AK-47 Muzzle Flash & Bullet Tracer */}
      {isFiringNow && activeTarget && (
        <>
          <div
            aria-hidden="true"
            className="muzzle-flash-pop pointer-events-none absolute z-[65] text-4xl drop-shadow-[0_0_20px_rgba(250,204,21,0.95)]"
            style={{ left: muzzleX, top: muzzleY }}
          >
            💥
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-[64]"
            style={{
              left: muzzleX,
              top: muzzleY,
              transform: `rotate(${angleDeg}deg)`,
              transformOrigin: '0 50%',
            }}
          >
            <div
              className="bullet-tracer-fly h-[5px] w-14 rounded-full bg-gradient-to-r from-[#fef08a] via-[#f97316] to-[#ef4444] shadow-[0_0_16px_rgba(250,204,21,0.95)]"
              style={{ '--bullet-dist': `${Math.max(40, dist - 22)}px` } as CSSProperties}
            />
          </div>
        </>
      )}

      {/* 3. Shooter Driving Getaway Car (Hops in -> Blasts 3 Rivals -> Skirts Off & Rides Home Laughing!) */}
      <div
        aria-live="assertive"
        className="piece-3d-stage pointer-events-none absolute left-0 top-0 z-[60] flex flex-col items-center justify-end"
        style={{
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          transform: `translate3d(${carX}px, ${carY}px, 0) translate3d(-50%, -72%, 0)`,
          transition:
            phase === 'board_car'
              ? 'none'
              : `transform ${carMoveMs}ms cubic-bezier(0.22, 0.86, 0.28, 1)`,
        }}
      >
        <div ref={isLaughingBack ? activeFigRef : undefined} className="relative flex flex-col items-center">
          {/* SKRRRRT! Tire burnout badge & exhaust clouds when peeling back home */}
          {phase === 'skirt_back' && (
            <>
              <span className="slap-burst-pop pointer-events-none absolute -top-9 left-1/2 z-40 whitespace-nowrap rounded-xl border-2 border-[#111] bg-[#fde047] px-2.5 py-0.5 font-display text-xs font-black uppercase tracking-wider text-[#111] shadow-xl">
                💨 SKRRRRT!! 😂
              </span>
              <span className="exhaust-puff absolute bottom-2 -left-4 h-6 w-6 rounded-full bg-slate-200/85 blur-[3px]" />
              <span
                className="exhaust-puff absolute bottom-4 -left-7 h-5 w-5 rounded-full bg-slate-100/75 blur-[3px]"
                style={{ animationDelay: '0.12s' }}
              />
              <span
                className="exhaust-puff absolute bottom-3 -right-4 h-5 w-5 rounded-full bg-amber-100/70 blur-[3px]"
                style={{ animationDelay: '0.2s' }}
              />
            </>
          )}

          {/* Home Laugh Burst when back on own spot */}
          {phase === 'home_laugh' && (
            <span className="car-step-out pointer-events-none absolute -top-10 left-1/2 z-40 whitespace-nowrap rounded-xl border-2 border-[#111] bg-[#4ade80] px-2.5 py-0.5 font-display text-xs font-black uppercase tracking-wider text-[#052e16] shadow-xl">
              😂 HAHAHA!!
            </span>
          )}

          {/* AK-47 sticking out window during drive-by */}
          {isEngagingTarget && (
            <div
              className={`pointer-events-none absolute -top-3 z-40 ${
                isFiringNow ? 'gun-recoil-kick' : 'gun-draw-in'
              }`}
              style={{ [carFacesRight ? 'right' : 'left']: '-24px' }}
            >
              <Ak47RifleSvg facingRight={carFacesRight} />
            </div>
          )}

          {/* Shooter figurine riding visibly or hopping in/out at home */}
          {phase === 'home_laugh' && (
            <div className="car-step-out pointer-events-none relative z-30 -mb-6 flex flex-col items-center">
              {data.shooterArt ? (
                <img
                  src={data.shooterArt}
                  alt=""
                  className="piece-3d-img h-[88px] w-auto select-none object-contain"
                />
              ) : (
                <span className="text-3xl">{data.shooterIcon}</span>
              )}
            </div>
          )}

          <div
            className={`relative z-20 flex items-end justify-center ${
              phase === 'board_car'
                ? 'car-hydraulic-dip'
                : isCruising
                  ? 'car-drive-bounce'
                  : 'car-arrival-bounce'
            }`}
            style={{
              transform: carFacesRight
                ? 'perspective(540px) rotateY(-8deg) rotateX(4deg)'
                : 'perspective(540px) rotateY(8deg) rotateX(4deg) scaleX(-1)',
              transition: 'transform 220ms ease-out',
            }}
          >
            {isCruising && (
              <>
                <span className="exhaust-puff absolute bottom-2 -left-2 h-4 w-4 rounded-full bg-slate-100/80 blur-[2px]" />
                <span
                  className="exhaust-puff absolute bottom-3.5 -left-5 h-3 w-3 rounded-full bg-amber-100/70 blur-[2px]"
                  style={{ animationDelay: '0.15s' }}
                />
              </>
            )}

            <PimpMobileCar
              theme={data.shooterTheme}
              custom={data.carCustom}
              className="h-[64px] w-auto sm:h-[74px]"
            />
          </div>

          <span
            className="piece-3d-pedestal-top -mt-1.5 block h-[8px] w-36 rounded-full opacity-90"
            style={{
              backgroundColor: data.shooterColor,
              boxShadow: `0 0 20px ${data.shooterColor}`,
            }}
          />

          <span
            className="mt-1.5 max-w-[120px] truncate rounded-lg border bg-[#121623]/95 px-2 py-0.5 font-mono text-[10px] font-black text-[#fdba74] shadow-lg"
            style={{ borderColor: data.shooterColor }}
          >
            {data.shooterLabel}
          </span>
        </div>
      </div>

      {bubblePortal}
    </>
  );
}
