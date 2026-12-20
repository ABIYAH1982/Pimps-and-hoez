import { useEffect, useState } from 'react';
import type { CarCustomization } from '../game/customization';
import type { Coord, CrewTheme, Role, Side } from '../game/types';
import { PimpMobileCar } from './PimpMobileCar';

export interface CarBoardingData {
  pieceId: number;
  name: string;
  role: Role;
  icon: string;
  color: string;
  side: Side;
  coord: Coord;
  fromX: number;
  fromY: number;
  carX: number;
  carY: number;
  artwork?: string | null;
  artworkFaces?: 'left' | 'right';
  crewTheme?: CrewTheme;
  carCustom?: CarCustomization;
}

const BOARD_LINES = [
  "Aight, let's roll!",
  'Whip is shining — hop in!',
  'Drop top ready!',
  'Catch me across town!',
];

interface CarBoardingOverlayProps {
  data: CarBoardingData;
  onComplete: () => void;
}

/**
 * Smooth 4-stage boarding cinema right on the character's quadrant:
 * 1. Pull up: custom Pimp Mobile rolls in next to the character's square with headlights & neon glow.
 * 2. Walk: character struts over to the car door facing it.
 * 3. Hop in: character gets in with a gold sparkle burst, hydraulic bounce & dialogue bubble.
 * 4. Ready: tinted windows shimmer & engine idles before smoothly returning to Draw Card.
 */
export function CarBoardingOverlay({ data, onComplete }: CarBoardingOverlayProps) {
  const [stage, setStage] = useState<'pullup' | 'walk' | 'board' | 'ready'>('pullup');
  const [line] = useState(
    () => BOARD_LINES[Math.floor(Math.random() * BOARD_LINES.length)],
  );

  useEffect(() => {
    const t1 = window.setTimeout(() => setStage('walk'), 380);
    const t2 = window.setTimeout(() => setStage('board'), 1120);
    const t3 = window.setTimeout(() => setStage('ready'), 1640);
    const t4 = window.setTimeout(() => onComplete(), 2180);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [onComplete]);

  const dx = data.carX - data.fromX;
  // Car parks facing outward/toward center for a clean silhouette
  const flipCar = dx < 0;
  const carEntryOffsetX = flipCar ? -96 : 96;
  const carPosX = stage === 'pullup' ? data.carX + carEntryOffsetX : data.carX;

  const naturalFace = data.artworkFaces ?? 'left';
  const flipChar =
    (naturalFace === 'left' && dx > 6) || (naturalFace === 'right' && dx < -6);

  const pieceX = stage === 'walk' || stage === 'board' || stage === 'ready' ? data.carX : data.fromX;
  const pieceY = stage === 'walk' || stage === 'board' || stage === 'ready' ? data.carY : data.fromY;

  const showBubble = stage === 'board' || stage === 'ready';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-50 overflow-visible">
      {/* Custom Pimp Mobile rolling up & parking */}
      <div
        className="absolute left-0 top-0 flex flex-col items-center justify-end"
        style={{
          willChange: 'transform',
          transform: `translate3d(${carPosX}px, ${data.carY}px, 0) translate3d(-50%, -62%, 0)`,
          transition: 'transform 460ms cubic-bezier(0.18, 0.88, 0.3, 1)',
        }}
      >
        <div
          className={`relative flex items-end justify-center ${
            stage === 'board' ? 'car-hydraulic-dip' : stage === 'ready' ? 'car-drive-bounce' : ''
          }`}
          style={{
            transform: flipCar
              ? 'perspective(540px) rotateY(8deg) rotateX(4deg) scaleX(-1)'
              : 'perspective(540px) rotateY(-8deg) rotateX(4deg)',
          }}
        >
          {/* Rolling tire smoke puffs while pulling up */}
          {stage === 'pullup' && (
            <>
              <span className="exhaust-puff absolute bottom-2.5 -left-2 h-3.5 w-3.5 rounded-full bg-slate-200/75 blur-[2px]" />
              <span
                className="exhaust-puff absolute bottom-3 -left-4 h-2.5 w-2.5 rounded-full bg-slate-100/60 blur-[2px]"
                style={{ animationDelay: '0.12s' }}
              />
            </>
          )}

          {/* Soft golden idle exhaust puff once boarded */}
          {stage === 'ready' && (
            <span className="exhaust-puff absolute bottom-2.5 -left-2 h-3 w-3 rounded-full bg-amber-100/55 blur-[2px]" />
          )}

          <PimpMobileCar
            theme={data.crewTheme}
            custom={data.carCustom}
            className="h-[60px] w-auto sm:h-[70px]"
          />

          {/* Glowing headlights */}
          <span
            className="pointer-events-none absolute -right-12 bottom-3 h-8 w-16 rounded-r-full opacity-80 blur-[5px] transition-opacity duration-300"
            style={{
              background:
                'linear-gradient(90deg, rgba(254,240,138,0.92) 0%, rgba(254,240,138,0) 100%)',
              opacity: stage === 'ready' ? 1 : 0.72,
            }}
          />
        </div>

        {/* Road neon underglow */}
        <span
          className="piece-3d-pedestal-top -mt-1.5 h-[8px] w-36 rounded-full opacity-90"
          style={{
            backgroundColor: data.color,
            boxShadow: `0 0 22px ${data.color}`,
          }}
        />

        {/* Gold sparkle ring on boarding */}
        {stage === 'board' && (
          <span
            className="car-door-spark-ring pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 rounded-full border-2 border-[#fde047]"
            style={{ boxShadow: '0 0 24px rgba(250,204,21,0.85)' }}
          />
        )}

        {/* Dialogue bubble floating above the parked whip */}
        {showBubble && (
          <div className="bubble-pop absolute -top-11 left-1/2 z-40 whitespace-nowrap rounded-xl border border-[#f5b942] bg-[#121623]/95 px-2.5 py-1 text-[11px] font-black text-[#fde047] shadow-[0_8px_24px_rgba(0,0,0,0.85)]">
            {line}
          </div>
        )}

        <span
          className="mt-1.5 whitespace-nowrap rounded-lg border bg-[#121623]/95 px-2.5 py-0.5 font-mono text-[10px] font-black text-[#7dd3fc] shadow-lg"
          style={{ borderColor: data.color }}
        >
          {stage === 'pullup'
            ? `Pulling up on ${data.side}…`
            : stage === 'walk'
              ? `${data.name} walking to car…`
              : `${data.name} boarded! Draw card to drive`}
        </span>
      </div>

      {/* Character walking from tile straight to the open car door */}
      {stage !== 'ready' && (
        <div
          className="absolute left-0 top-0 flex flex-col items-center justify-end"
          style={{
            willChange: 'transform, opacity',
            transform: `translate3d(${pieceX}px, ${pieceY}px, 0) translate3d(-50%, -84%, 0)`,
            transition:
              stage === 'walk'
                ? 'transform 680ms cubic-bezier(0.25, 0.85, 0.35, 1)'
                : 'none',
          }}
        >
          <div
            className={
              stage === 'board'
                ? 'car-hop-in'
                : stage === 'walk'
                  ? 'piece-walk-stride'
                  : 'piece-idle-bob'
            }
          >
            {data.artwork ? (
              <img
                src={data.artwork}
                alt=""
                className="piece-3d-img h-[96px] w-auto select-none object-contain sm:h-[106px]"
                style={flipChar ? { transform: 'scaleX(-1)' } : undefined}
              />
            ) : (
              <span className="text-3xl leading-none drop-shadow">{data.icon}</span>
            )}
          </div>
          {stage !== 'board' && (
            <span
              className="piece-3d-pedestal-top -mt-2 h-[8px] w-11 rounded-full"
              style={{
                background: `radial-gradient(ellipse at 35% 30%, #ffffffaa 0%, ${data.color} 58%, #0f172a 100%)`,
                boxShadow: `0 0 12px ${data.color}`,
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
