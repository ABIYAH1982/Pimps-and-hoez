import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { GAME_CONFIG } from '../game/config';
import { sfx } from '../game/sound';

export const SHOOTOUT_TIMINGS = {
  DRAW_AIM_MS: 520,
  FIRE_MS: 1460,
  IMPACT_MS: 1700,
  SURVIVE_DONE_MS: 5600,
  DEATH_FLOP_MS: 2600,
  LAID_OUT_MS: 3600,
  KILL_DONE_MS: 7400,
} as const;

export interface ShootoutData {
  shooterPieceId: number;
  targetPieceId: number;
  shooterLabel: string;
  shooterIcon: string;
  shooterColor: string;
  shooterArt: string | null;
  shooterFaces: 'left' | 'right';
  targetLabel: string;
  targetIcon: string;
  targetColor: string;
  targetArt: string | null;
  targetFaces: 'left' | 'right';
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  newShots: number;
  killed: boolean;
  line: string;
}

interface ShootoutOverlayProps {
  data: ShootoutData;
  onShotImpact?: () => void;
  onComplete: () => void;
}

type Stage = 'zoom_in' | 'draw_aim' | 'fire' | 'impact' | 'flop' | 'laid_out';

const DEATH_PROPS = [
  { emoji: '👟', px: '-46px', py: '-82px', pr: '-200deg', delay: '0s' },
  { emoji: '👟', px: '52px', py: '-76px', pr: '220deg', delay: '0.06s' },
  { emoji: '💸', px: '-32px', py: '-104px', pr: '150deg', delay: '0.03s' },
  { emoji: '💸', px: '36px', py: '-96px', pr: '-140deg', delay: '0.1s' },
  { emoji: '🧢', px: '12px', py: '-112px', pr: '260deg', delay: '0.04s' },
  { emoji: '✨', px: '-58px', py: '-52px', pr: '120deg', delay: '0.14s' },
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

function ChromePistolSvg({ facingRight }: { facingRight: boolean }) {
  return (
    <svg
      width="56"
      height="36"
      viewBox="0 0 56 36"
      aria-hidden="true"
      className="drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
      style={facingRight ? undefined : { transform: 'scaleX(-1)' }}
    >
      {/* Grip */}
      <path
        d="M6 16 L18 16 L15 33 C14.5 34.5 12 35 10 34.5 L5 33 C3.8 32.5 3.6 30.8 4 29 Z"
        fill="#3b2614"
        stroke="#111"
        strokeWidth="1.8"
      />
      {/* Gold inlay on grip */}
      <circle cx="11" cy="24" r="2.2" fill="#facc15" stroke="#713f12" strokeWidth="0.9" />
      {/* Trigger guard & trigger */}
      <path
        d="M17 16 L27 16 C28 22 24 25 18 24"
        fill="none"
        stroke="#94a3b8"
        strokeWidth="2"
      />
      <path d="M21 16.5 C21.5 19.5 20.5 21 19 22" fill="none" stroke="#1e293b" strokeWidth="1.8" />
      {/* Lower frame */}
      <rect x="6" y="12.5" width="38" height="5" rx="1.8" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.4" />
      {/* Upper chrome/gold slide */}
      <path
        d="M5 7 L49 7 C51 7 52 8.2 52 10 L52 13 L5 13 Z"
        fill="url(#pistolChrome)"
        stroke="#0f172a"
        strokeWidth="1.6"
      />
      {/* Slide serrations */}
      <line x1="9" y1="8.2" x2="9" y2="12" stroke="#475569" strokeWidth="1.2" />
      <line x1="12" y1="8.2" x2="12" y2="12" stroke="#475569" strokeWidth="1.2" />
      <line x1="15" y1="8.2" x2="15" y2="12" stroke="#475569" strokeWidth="1.2" />
      {/* Gold accent stripe & sight */}
      <rect x="20" y="9" width="24" height="2" rx="1" fill="#facc15" />
      <rect x="46" y="5" width="3.5" height="2.4" rx="0.6" fill="#ef4444" stroke="#111" strokeWidth="0.6" />
      {/* Barrel tip */}
      <rect x="51" y="8.2" width="4" height="3.6" rx="0.8" fill="#334155" stroke="#0f172a" strokeWidth="1" />
      <defs>
        <linearGradient id="pistolChrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function ShootoutOverlay({ data, onShotImpact, onComplete }: ShootoutOverlayProps) {
  const [stage, setStage] = useState<Stage>('zoom_in');
  const [bubbleLayout, setBubbleLayout] = useState<BubbleLayout | null>(null);
  const targetFigRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const callbacksRef = useRef({ onShotImpact, onComplete });
  callbacksRef.current = { onShotImpact, onComplete };

  useEffect(() => {
    const timers: number[] = [];

    timers.push(
      window.setTimeout(() => {
        setStage('draw_aim');
        sfx.gunDraw();
      }, SHOOTOUT_TIMINGS.DRAW_AIM_MS),
    );

    timers.push(
      window.setTimeout(() => {
        setStage('fire');
        sfx.shot();
        callbacksRef.current.onShotImpact?.();
      }, SHOOTOUT_TIMINGS.FIRE_MS),
    );

    timers.push(
      window.setTimeout(() => {
        setStage('impact');
        if (data.killed) {
          sfx.hilariousDeath();
        } else {
          sfx.comedyLoss();
        }
      }, SHOOTOUT_TIMINGS.IMPACT_MS),
    );

    if (data.killed) {
      timers.push(
        window.setTimeout(() => {
          setStage('flop');
        }, SHOOTOUT_TIMINGS.DEATH_FLOP_MS),
      );
      timers.push(
        window.setTimeout(() => {
          setStage('laid_out');
        }, SHOOTOUT_TIMINGS.LAID_OUT_MS),
      );
      timers.push(
        window.setTimeout(() => {
          callbacksRef.current.onComplete();
        }, SHOOTOUT_TIMINGS.KILL_DONE_MS),
      );
    } else {
      timers.push(
        window.setTimeout(() => {
          callbacksRef.current.onComplete();
        }, SHOOTOUT_TIMINGS.SURVIVE_DONE_MS),
      );
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [data]);

  const showBubble = stage === 'impact' || stage === 'flop' || stage === 'laid_out';

  useLayoutEffect(() => {
    if (!showBubble) {
      setBubbleLayout(null);
      return;
    }

    let rafId = 0;
    const updateBubblePosition = () => {
      const figEl = targetFigRef.current;
      if (!figEl || typeof window === 'undefined') return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 12;
      const topSafe = 68;
      const bottomSafe = 16;
      const gap = 14;

      const rect = figEl.getBoundingClientRect();
      const targetWidth = Math.min(286, Math.max(200, vw - margin * 2));
      const measuredHeight = bubbleRef.current?.offsetHeight ?? 92;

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
      if (frames < 24) {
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
  }, [showBubble, stage]);

  const dx = data.toX - data.fromX;
  const dy = data.toY - data.fromY;
  const shooterFacesRight = dx >= 0;
  const targetFacesRight = dx < 0;

  const shooterFlip =
    (data.shooterFaces === 'left' && shooterFacesRight) ||
    (data.shooterFaces === 'right' && !shooterFacesRight);
  const targetFlip =
    (data.targetFaces === 'left' && targetFacesRight) ||
    (data.targetFaces === 'right' && !targetFacesRight);

  // Compute vector from muzzle barrel tip to target chest for laser sight & tracer
  const barrelX = data.fromX + (shooterFacesRight ? 48 : -48);
  const barrelY = data.fromY - 46;
  const chestX = data.toX;
  const chestY = data.toY - 44;
  const beamDx = chestX - barrelX;
  const beamDy = chestY - barrelY;
  const beamLen = Math.max(24, Math.hypot(beamDx, beamDy));
  const beamAngleDeg = (Math.atan2(beamDy, beamDx) * 180) / Math.PI;

  const hitDir = shooterFacesRight ? '18px' : '-18px';
  const hitRot = shooterFacesRight ? '20deg' : '-20deg';
  const flopAngle = shooterFacesRight ? '88deg' : '-88deg';
  const flopOvershoot = shooterFacesRight ? '118deg' : '-118deg';
  const flopBounce = shooterFacesRight ? '80deg' : '-80deg';

  const gunVisible = stage !== 'zoom_in';
  const isFiring = stage === 'fire';
  const isDeadFlopped = data.killed && (stage === 'flop' || stage === 'laid_out');
  const isLaidOut = data.killed && stage === 'laid_out';

  const victimMotionClass =
    stage === 'draw_aim'
      ? 'shot-target-sweat'
      : stage === 'fire' || stage === 'impact'
        ? data.killed
          ? 'death-dramatic-stagger'
          : 'shot-hit-recoil'
        : stage === 'flop'
          ? 'death-flop-over'
          : stage === 'laid_out'
            ? 'death-laid-out'
            : '';

  const bubblePortal =
    showBubble && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={bubbleRef}
            role="status"
            aria-live="assertive"
            className={`${bubbleLayout ? 'celebrate-card' : 'bubble-pop'} pointer-events-none fixed z-[82] rounded-2xl border-[2.5px] px-3.5 py-2.5 text-center shadow-[0_14px_34px_rgba(0,0,0,0.9)] ${
              data.killed
                ? 'border-[#7f1d1d] bg-[#fef2f2] text-[#7f1d1d]'
                : 'border-[#111] bg-[#ffe066] text-[#111]'
            }`}
            style={{
              left: bubbleLayout ? `${bubbleLayout.left}px` : '50%',
              top: bubbleLayout ? `${bubbleLayout.top}px` : '80px',
              width: bubbleLayout ? `${bubbleLayout.width}px` : 'min(286px, calc(100vw - 24px))',
              transform: bubbleLayout ? undefined : 'translateX(-50%)',
              opacity: bubbleLayout ? 1 : 0,
            }}
          >
            <div className="font-display text-[13px] font-black uppercase leading-snug tracking-tight">
              “{data.line}”
            </div>
            <div className="mt-1 font-mono text-[11px] font-black text-[#b91c1c]">
              {data.killed
                ? `💀 WASTED! (${data.newShots}/${GAME_CONFIG.MAX_SHOTS} SHOTS)`
                : `💥 HIT! (${data.newShots}/${GAME_CONFIG.MAX_SHOTS} SHOTS)`}
            </div>
            {bubbleLayout && (
              <div
                aria-hidden="true"
                className={`absolute h-3.5 w-3.5 -translate-x-1/2 rotate-45 ${
                  data.killed ? 'bg-[#fef2f2]' : 'bg-[#ffe066]'
                } ${
                  bubbleLayout.placement === 'above'
                    ? '-bottom-[8px] border-b-[2.5px] border-r-[2.5px]'
                    : '-top-[8px] border-l-[2.5px] border-t-[2.5px]'
                } ${data.killed ? 'border-[#7f1d1d]' : 'border-[#111]'}`}
                style={{ left: `${bubbleLayout.pointerLeft}px` }}
              />
            )}
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      {/* Red Laser Sight during aiming */}
      {stage === 'draw_aim' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-40 origin-left"
          style={{
            left: `${barrelX}px`,
            top: `${barrelY}px`,
            width: `${beamLen}px`,
            height: '2.5px',
            transform: `rotate(${beamAngleDeg}deg)`,
            background:
              'repeating-linear-gradient(90deg, rgba(248,113,113,0.95) 0 10px, rgba(239,68,68,0.22) 10px 16px)',
            boxShadow: '0 0 10px rgba(239,68,68,0.85)',
          }}
        />
      )}

      {/* Blazing Golden Bullet Tracer flying from barrel to victim */}
      {stage === 'fire' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-50 origin-left"
          style={{
            left: `${barrelX}px`,
            top: `${barrelY}px`,
            width: `${beamLen}px`,
            height: '10px',
            transform: `rotate(${beamAngleDeg}deg)`,
          }}
        >
          <div
            className="bullet-tracer-fly absolute left-0 top-1/2 h-[7px] w-[34px] rounded-full"
            style={
              {
                '--bullet-dist': `${Math.max(12, beamLen - 20)}px`,
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(251,146,60,0.85) 38%, #fde047 78%, #ffffff 100%)',
                boxShadow: '0 0 14px #facc15, 0 0 22px #f97316',
              } as CSSProperties
            }
          />
        </div>
      )}

      {/* SHOOTER (Pulls out gun, aims, fires with recoil) */}
      <div
        className="piece-3d-stage pointer-events-none absolute left-0 top-0 z-50 flex flex-col items-center justify-end"
        style={{
          transform: `translate3d(${data.fromX}px, ${data.fromY}px, 0) translate3d(-50%, -82%, 0)`,
        }}
      >
        {stage === 'draw_aim' && (
          <div
            aria-hidden="true"
            className="slap-burst-pop pointer-events-none absolute -top-8 left-1/2 z-40 whitespace-nowrap rounded-lg border-2 border-[#111] bg-[#fde047] px-2 py-0.5 font-display text-[11px] font-black uppercase tracking-wider text-[#111] shadow-lg"
          >
            CLICK-CLACK!
          </div>
        )}

        <div
          className={`relative z-20 flex items-end justify-center ${
            isFiring ? 'shooter-recoil-body' : ''
          }`}
          style={
            isFiring
              ? ({
                  '--recoil-x': shooterFacesRight ? '-9px' : '9px',
                  '--recoil-rot': shooterFacesRight ? '-8deg' : '8deg',
                } as CSSProperties)
              : undefined
          }
        >
          {data.shooterArt ? (
            <img
              src={data.shooterArt}
              alt=""
              className="piece-3d-img h-[108px] w-auto select-none object-contain"
              style={shooterFlip ? { transform: 'scaleX(-1)' } : undefined}
            />
          ) : (
            <div
              className="rounded-xl border-2 bg-[#141824]/95 px-3 py-2 text-3xl shadow-2xl"
              style={{ borderColor: data.shooterColor }}
            >
              {data.shooterIcon}
            </div>
          )}

          {/* Drawn Chrome & Gold Pistol pointing straight toward the victim */}
          {gunVisible && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-[40%] z-30 ${
                stage === 'draw_aim'
                  ? 'gun-draw-in'
                  : isFiring
                    ? 'gun-recoil-kick'
                    : ''
              }`}
              style={
                shooterFacesRight
                  ? { left: '52%' }
                  : { right: '52%' }
              }
            >
              <ChromePistolSvg facingRight={shooterFacesRight} />

              {/* Blazing Muzzle Flash starburst */}
              {isFiring && (
                <div
                  className="muzzle-flash-pop absolute top-[28%] z-40 flex h-12 w-12 items-center justify-center rounded-full"
                  style={{
                    left: shooterFacesRight ? '104%' : '-4%',
                    background:
                      'radial-gradient(circle, #ffffff 0%, #fef08a 35%, #f97316 68%, transparent 100%)',
                    boxShadow: '0 0 26px #fb923c, 0 0 42px #fde047',
                  }}
                >
                  <span className="text-xl leading-none">💥</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Shooter Pedestal */}
        <div aria-hidden="true" className="relative z-10 -mt-2.5 flex w-14 flex-col items-center">
          <span
            className="piece-3d-pedestal-top block h-[9px] w-full rounded-full"
            style={{
              background: `radial-gradient(ellipse at 35% 30%, #ffffffbb 0%, ${data.shooterColor} 58%, #0f172a 100%)`,
              boxShadow: `0 0 14px ${data.shooterColor}`,
            }}
          />
          <span className="piece-3d-pedestal-rim -mt-[4px] block h-[5px] w-[96%] rounded-full" />
        </div>
      </div>

      {/* VICTIM (Sweats -> Gets Shot -> Staggers -> Hilariously Flops Flat & Lays Down on Kill!) */}
      <div
        className="piece-3d-stage pointer-events-none absolute left-0 top-0 z-50 flex flex-col items-center justify-end"
        style={{
          transform: `translate3d(${data.toX}px, ${data.toY}px, 0) translate3d(-50%, -82%, 0)`,
        }}
      >
        {/* Crosshair Target Lock during aim */}
        {stage === 'draw_aim' && (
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

        {/* Nervous sweat badge during aim */}
        {stage === 'draw_aim' && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#38bdf8]/75 bg-[#0f172a]/95 px-2 py-0.5 text-xs font-black text-[#e0f2fe] shadow"
          >
            😰 ❗
          </span>
        )}

        {/* Impact burst on hit */}
        {(stage === 'fire' || stage === 'impact') && (
          <div
            aria-hidden="true"
            className={`slap-burst-pop pointer-events-none absolute left-1/2 top-[24%] z-40 whitespace-nowrap rounded-xl border-2 border-[#111] px-2.5 py-1 font-display text-sm font-black uppercase tracking-wider text-[#fef08a] shadow-2xl ${
              data.killed ? 'bg-[#991b1b]' : 'bg-[#dc2626]'
            }`}
          >
            {data.killed ? '💀 WASTED!' : `💥 HIT! ${data.newShots}/${GAME_CONFIG.MAX_SHOTS}`}
          </div>
        )}

        {/* Hilarious flying sneakers, cap & cash on death flop */}
        {data.killed && (stage === 'impact' || stage === 'flop') && (
          <div aria-hidden="true" className="pointer-events-none absolute bottom-12 left-1/2 z-30">
            {DEATH_PROPS.map((prop, idx) => (
              <span
                key={idx}
                className="death-prop-fly absolute left-0 top-0 text-xl drop-shadow-md"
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
        )}

        {/* White dashed chalk outline fading in under the flattened body */}
        {isDeadFlopped && (
          <div
            aria-hidden="true"
            className="chalk-outline-fade pointer-events-none absolute bottom-[-8px] left-1/2 z-10 h-11 w-28 rounded-[999px] border-2 border-dashed border-white/85 bg-black/35 shadow-[0_0_16px_rgba(255,255,255,0.35)]"
            style={{
              marginLeft: shooterFacesRight ? '18px' : '-18px',
            }}
          />
        )}

        {/* Victim Figure */}
        <div
          ref={targetFigRef}
          className={`relative z-20 flex items-end justify-center ${victimMotionClass}`}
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
          {data.targetArt ? (
            <img
              src={data.targetArt}
              alt=""
              className="piece-3d-img h-[108px] w-auto select-none object-contain"
              style={targetFlip ? { transform: 'scaleX(-1)' } : undefined}
            />
          ) : (
            <div
              className="rounded-xl border-2 bg-[#141824]/95 px-3 py-2 text-3xl shadow-2xl"
              style={{ borderColor: data.targetColor }}
            >
              {data.targetIcon}
            </div>
          )}

          {/* Big cartoon X_X knocked-out tag stuck on their head when dead */}
          {isDeadFlopped && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[6%] z-30 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#111] bg-black/90 px-1.5 py-0.5 font-mono text-[10px] font-black tracking-widest text-[#f87171] shadow"
            >
              X_X
            </span>
          )}
        </div>

        {/* Orbiting stars & R.I.P. tombstone + rising ghost once laid out flat! */}
        {isLaidOut && (
          <>
            <span
              aria-hidden="true"
              className="dizzy-star-orbit pointer-events-none absolute bottom-10 z-30 text-sm"
              style={{ left: shooterFacesRight ? '72%' : '18%' }}
            >
              💫
            </span>
            <span
              aria-hidden="true"
              className="ghost-float-up pointer-events-none absolute bottom-8 left-1/2 z-40 text-3xl drop-shadow-[0_0_10px_rgba(255,255,255,0.85)]"
            >
              👻
            </span>
            <div
              aria-hidden="true"
              className="celebrate-card pointer-events-none absolute -top-4 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-t-xl rounded-b-sm border-2 border-slate-400 bg-slate-800 px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-wider text-slate-100 shadow-xl"
            >
              🪦 R.I.P.
            </div>
          </>
        )}

        {/* Victim Pedestal */}
        <div
          aria-hidden="true"
          className={`relative z-10 -mt-2.5 flex w-14 flex-col items-center ${
            isDeadFlopped ? 'opacity-40' : ''
          }`}
        >
          <span
            className="piece-3d-pedestal-top block h-[9px] w-full rounded-full"
            style={{
              background: `radial-gradient(ellipse at 35% 30%, #ffffffbb 0%, ${data.targetColor} 58%, #0f172a 100%)`,
              boxShadow: `0 0 14px ${data.targetColor}`,
            }}
          />
          <span className="piece-3d-pedestal-rim -mt-[4px] block h-[5px] w-[96%] rounded-full" />
        </div>
      </div>

      {bubblePortal}
    </>
  );
}
