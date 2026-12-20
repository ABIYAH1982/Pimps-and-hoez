import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { GAME_CONFIG } from '../game/config';
import { sfx } from '../game/sound';
import type { FlyingPieceAnim, Role } from '../game/types';
import { PimpMobileCar } from './PimpMobileCar';

interface FlyingPieceProps {
  anim: FlyingPieceAnim & { durationMs?: number; role?: Role };
}

type CarPhase = 'boarding' | 'launch' | 'driving' | 'exiting';

export function FlyingPiece({ anim }: FlyingPieceProps) {
  const [arrived, setArrived] = useState(false);
  const [carPhase, setCarPhase] = useState<CarPhase>(() =>
    anim.carMode ? (anim.alreadyBoarded ? 'launch' : 'boarding') : 'driving',
  );

  useEffect(() => {
    setArrived(false);

    if (anim.carMode) {
      const startPhase: CarPhase = anim.alreadyBoarded ? 'launch' : 'boarding';
      setCarPhase(startPhase);
      const totalDuration = anim.durationMs ?? GAME_CONFIG.MOVE_ANIM_MS;
      const launchDelay = anim.alreadyBoarded ? 360 : 580;
      const exitReserve = 960;
      const driveMs = Math.max(1150, totalDuration - launchDelay - exitReserve);

      const tDrive = window.setTimeout(() => {
        setCarPhase('driving');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => setArrived(true));
        });
      }, launchDelay);

      const tExit = window.setTimeout(() => {
        setCarPhase('exiting');
        sfx.carArrival();
      }, launchDelay + driveMs);

      return () => {
        window.clearTimeout(tDrive);
        window.clearTimeout(tExit);
      };
    }

    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setArrived(true));
    });
    return () => cancelAnimationFrame(id);
  }, [anim]);

  const dx = anim.toX - anim.fromX;
  const dy = anim.toY - anim.fromY;
  const totalDuration = anim.durationMs ?? GAME_CONFIG.MOVE_ANIM_MS;
  const launchDelay = anim.alreadyBoarded ? 360 : 580;
  const exitReserve = 960;
  const driveDuration = Math.max(1150, totalDuration - launchDelay - exitReserve);

  if (anim.carMode) {
    const flipCar = dx < -12;
    const isDriving = carPhase === 'driving';
    const isExiting = carPhase === 'exiting';
    const dist = Math.hypot(dx, dy) || 1;
    // Gentle bank tilt following vertical travel angle (clamped for slick realism)
    const rawSlopeDeg = Math.atan2(dy, Math.abs(dx) + 80) * (180 / Math.PI);
    const slopeDeg = isDriving
      ? Math.max(-7, Math.min(7, flipCar ? -rawSlopeDeg : rawSlopeDeg))
      : 0;
    const naturalFace = anim.artworkFaces ?? 'left';
    const flipExitChar =
      (naturalFace === 'left' && dx > 16) || (naturalFace === 'right' && dx < -16);
    const showCharacterHoppingIn = carPhase === 'boarding';

    const carAnimClass =
      carPhase === 'launch'
        ? 'car-hydraulic-dip'
        : isDriving
          ? 'car-drive-bounce'
          : isExiting
            ? 'car-arrival-bounce'
            : '';

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-50 flex flex-col items-center justify-end"
        style={{
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          transform: arrived
            ? `translate3d(${anim.fromX + dx}px, ${anim.fromY + dy}px, 0) translate3d(-50%, -68%, 0)`
            : `translate3d(${anim.fromX}px, ${anim.fromY}px, 0) translate3d(-50%, -68%, 0)`,
          transition:
            isDriving || isExiting
              ? `transform ${driveDuration}ms cubic-bezier(0.24, 0.88, 0.28, 1)`
              : 'none',
        }}
      >
        <div className="piece-3d-stage relative flex flex-col items-center justify-end">
          {/* Phase 1 (direct Car Mode): piece hops into the parked car */}
          {showCharacterHoppingIn && (
            <div className="car-hop-in absolute -top-6 left-1/2 z-30 -translate-x-1/2">
              {anim.artwork ? (
                <img
                  src={anim.artwork}
                  alt=""
                  className="piece-3d-img h-[76px] w-auto select-none object-contain"
                />
              ) : (
                <span className="text-3xl leading-none drop-shadow">{anim.icon}</span>
              )}
            </div>
          )}

          {/* Arrival golden shockwave ring when car brakes onto the spot */}
          {isExiting && (
            <span
              className="car-door-spark-ring pointer-events-none absolute left-1/2 top-1/2 z-20 h-28 w-28 rounded-full border-2 border-[#fde047]"
              style={{ boxShadow: `0 0 28px ${anim.color}` }}
            />
          )}

          {/* Custom Crew Pimp Mobile */}
          <div
            className={isExiting ? 'car-pull-away-fade' : ''}
            style={
              isExiting
                ? ({ '--pull-dir': flipCar ? '-48px' : '48px' } as CSSProperties)
                : undefined
            }
          >
            <div
              className={`relative z-10 flex items-end justify-center ${carAnimClass}`}
              style={{
                transform: flipCar
                  ? `perspective(540px) rotateY(8deg) rotateX(4deg) rotate(${slopeDeg}deg) scaleX(-1)`
                  : `perspective(540px) rotateY(-8deg) rotateX(4deg) rotate(${slopeDeg}deg)`,
                transition: 'transform 280ms ease-out',
              }}
            >
              {/* Exhaust puffs + golden speed streaks while cruising */}
              {(isDriving || carPhase === 'launch') && (
                <>
                  <span className="exhaust-puff absolute bottom-2.5 -left-2 h-4 w-4 rounded-full bg-slate-100/75 blur-[2px]" />
                  <span
                    className="exhaust-puff absolute bottom-3.5 -left-4 h-3 w-3 rounded-full bg-amber-100/65 blur-[2px]"
                    style={{ animationDelay: '0.16s' }}
                  />
                  {dist > 40 && isDriving && (
                    <>
                      <span
                        className="car-speed-streak pointer-events-none absolute bottom-6 -left-10 h-[2px] w-14 rounded-full"
                        style={{
                          background: `linear-gradient(90deg, transparent, #fde047, #ffffff)`,
                        }}
                      />
                      <span
                        className="car-speed-streak pointer-events-none absolute bottom-10 -left-12 h-[1.5px] w-11 rounded-full"
                        style={{
                          animationDelay: '0.14s',
                          background: `linear-gradient(90deg, transparent, ${anim.color}, #ffffff)`,
                        }}
                      />
                    </>
                  )}
                </>
              )}

              {/* Subtle red taillight streak behind car while cruising */}
              {isDriving && (
                <span
                  className="pointer-events-none absolute -left-9 bottom-4 h-3.5 w-10 rounded-l-full opacity-80 blur-[4px]"
                  style={{
                    background:
                      'linear-gradient(270deg, rgba(239,68,68,0.9) 0%, rgba(239,68,68,0) 100%)',
                  }}
                />
              )}

              <PimpMobileCar
                theme={anim.crewTheme}
                custom={anim.carCustom}
                className="h-[66px] w-auto sm:h-[76px]"
              />

              {/* Bright warm headlight cone pointing forward */}
              <span
                className="pointer-events-none absolute -right-14 bottom-3 h-9 w-20 rounded-r-full opacity-85 blur-[5px]"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(254,240,138,0.95) 0%, rgba(254,240,138,0) 100%)',
                }}
              />
            </div>

            {/* 3D Road Neon Underglow Disc */}
            <span
              className="piece-3d-pedestal-top -mt-1.5 block h-[9px] w-40 rounded-full opacity-90"
              style={{
                backgroundColor: anim.color,
                boxShadow: `0 0 22px ${anim.color}`,
              }}
            />
          </div>

          {/* Phase 3 — Character steps/hops OUT of the car right onto the selected spot! */}
          {isExiting && (
            <div className="car-step-out pointer-events-none absolute bottom-1 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center justify-end">
              {anim.artwork ? (
                <img
                  src={anim.artwork}
                  alt=""
                  className="piece-3d-img h-[96px] w-auto select-none object-contain sm:h-[106px]"
                  style={flipExitChar ? { transform: 'scaleX(-1)' } : undefined}
                />
              ) : (
                <span className="text-3xl leading-none drop-shadow">{anim.icon}</span>
              )}
              <span
                className="piece-3d-pedestal-top -mt-2 block h-[9px] w-12 rounded-full"
                style={{
                  background: `radial-gradient(ellipse at 35% 30%, #ffffffcc 0%, ${anim.color} 58%, #0f172a 100%)`,
                  boxShadow: `0 0 16px ${anim.color}`,
                }}
              />
            </div>
          )}
        </div>

        <span
          className="mt-1.5 whitespace-nowrap rounded-lg border bg-[#121623]/95 px-2.5 py-0.5 font-mono text-[10px] font-black shadow-lg"
          style={{
            borderColor: isExiting ? '#fde047' : anim.color,
            color: isExiting ? '#fde047' : '#7dd3fc',
          }}
        >
          {isExiting
            ? `${anim.label} stepped out @ ${anim.destSide} ${anim.destCoord}`
            : carPhase === 'launch'
              ? `Revving up → ${anim.destSide} ${anim.destCoord}`
              : `${anim.label} → ${anim.destSide} ${anim.destCoord}`}
        </span>
      </div>
    );
  }

  const naturalFace = anim.artworkFaces ?? 'left';
  const flipX = (naturalFace === 'left' && dx > 16) || (naturalFace === 'right' && dx < -16);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-50 flex flex-col items-center justify-end"
      style={{
        willChange: 'transform',
        backfaceVisibility: 'hidden',
        transform: arrived
          ? `translate3d(${anim.fromX + dx}px, ${anim.fromY + dy}px, 0) translate3d(-50%, -82%, 0)`
          : `translate3d(${anim.fromX}px, ${anim.fromY}px, 0) translate3d(-50%, -82%, 0)`,
        transition: `transform ${totalDuration}ms cubic-bezier(0.25, 0.85, 0.35, 1)`,
      }}
    >
      {anim.artwork ? (
        <div className="piece-3d-stage flex flex-col items-center justify-end">
          <div className="piece-walk-stride relative z-20 flex items-end justify-center">
            <img
              src={anim.artwork}
              alt=""
              className="piece-3d-img h-[112px] w-auto select-none object-contain"
              style={flipX ? { transform: 'scaleX(-1)' } : undefined}
            />
          </div>
          {/* 3D Animated Figurine Pedestal */}
          <div className="walk-shadow-pulse relative z-10 -mt-2.5 flex w-14 flex-col items-center">
            <span
              className="piece-3d-pedestal-top block h-[9px] w-full rounded-full"
              style={{
                background: `radial-gradient(ellipse at 35% 30%, #ffffffbb 0%, ${anim.color} 58%, #0f172a 100%)`,
                boxShadow: `0 0 14px ${anim.color}`,
              }}
            />
            <span className="piece-3d-pedestal-rim -mt-[4px] block h-[5px] w-[96%] rounded-full" />
          </div>
        </div>
      ) : (
        <div
          className="piece-walk-stride flex flex-col items-center justify-center rounded-xl border-2 bg-[#141824]/95 px-3 py-2 shadow-2xl"
          style={{ borderColor: anim.color }}
        >
          <span className="text-2xl leading-none">{anim.icon}</span>
        </div>
      )}
      <span
        className="mt-1.5 whitespace-nowrap rounded-lg border bg-[#121623]/95 px-2.5 py-0.5 font-mono text-[10px] font-black text-amber-300 shadow-lg"
        style={{ borderColor: anim.color }}
      >
        {anim.label} → {anim.destSide} {anim.destCoord}
      </span>
    </div>
  );
}
