import { useMemo } from 'react';

interface BloodSplatOverlayProps {
  splatKey: number;
}

interface DropSpec {
  id: number;
  leftPct: number;
  topPct: number;
  scale: number;
  rotate: number;
  dripLen: number;
  delayMs: number;
}

export function BloodSplatOverlay({ splatKey }: BloodSplatOverlayProps) {
  const splats = useMemo<DropSpec[]>(() => {
    // Re-seed slightly on each splatKey so consecutive shots splat differently
    const seed = splatKey * 137;
    const pseudo = (n: number) => {
      const x = Math.sin(seed + n * 43.17) * 10000;
      return x - Math.floor(x);
    };
    return [
      {
        id: 1,
        leftPct: 16 + pseudo(1) * 18,
        topPct: 18 + pseudo(2) * 18,
        scale: 0.95 + pseudo(3) * 0.35,
        rotate: Math.round(pseudo(4) * 360),
        dripLen: 68 + Math.round(pseudo(5) * 65),
        delayMs: 0,
      },
      {
        id: 2,
        leftPct: 60 + pseudo(6) * 24,
        topPct: 14 + pseudo(7) * 22,
        scale: 0.85 + pseudo(8) * 0.4,
        rotate: Math.round(pseudo(9) * 360),
        dripLen: 75 + Math.round(pseudo(10) * 70),
        delayMs: 25,
      },
      {
        id: 3,
        leftPct: 36 + pseudo(11) * 28,
        topPct: 40 + pseudo(12) * 20,
        scale: 1.05 + pseudo(13) * 0.35,
        rotate: Math.round(pseudo(14) * 360),
        dripLen: 88 + Math.round(pseudo(15) * 65),
        delayMs: 10,
      },
      {
        id: 4,
        leftPct: 12 + pseudo(16) * 25,
        topPct: 62 + pseudo(17) * 18,
        scale: 0.8 + pseudo(18) * 0.3,
        rotate: Math.round(pseudo(19) * 360),
        dripLen: 55 + Math.round(pseudo(20) * 55),
        delayMs: 35,
      },
      {
        id: 5,
        leftPct: 64 + pseudo(21) * 24,
        topPct: 58 + pseudo(22) * 22,
        scale: 0.9 + pseudo(23) * 0.35,
        rotate: Math.round(pseudo(24) * 360),
        dripLen: 60 + Math.round(pseudo(25) * 65),
        delayMs: 20,
      },
    ];
  }, [splatKey]);

  return (
    <div
      key={splatKey}
      aria-hidden="true"
      className="blood-splat-overlay pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      {/* Red screen flash & crimson impact vignette */}
      <div
        className="blood-flash-vignette absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(220,38,38,0.12) 25%, rgba(153,27,27,0.58) 78%, rgba(80,7,7,0.85) 100%)',
        }}
      />

      {/* Jagged blood splatters & running streaks across the screen */}
      {splats.map((s) => (
        <div
          key={s.id}
          className="blood-splat-blob absolute"
          style={{
            left: `${s.leftPct}%`,
            top: `${s.topPct}%`,
            transform: `translate(-50%, -50%) scale(${s.scale})`,
            animationDelay: `${s.delayMs}ms`,
          }}
        >
          <svg
            width="150"
            height="190"
            viewBox="0 0 150 190"
            className="overflow-visible drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
          >
            <g transform={`rotate(${s.rotate} 68 68)`}>
              {/* Main organic splatter */}
              <path
                d="M68,20 C80,14 91,26 95,35 C106,30 120,40 112,53 C128,57 130,74 115,82 C126,95 113,112 97,104 C93,120 76,124 67,111 C54,126 36,115 41,99 C24,99 20,81 33,71 C19,61 27,42 42,46 C38,30 55,21 68,20 Z"
                fill="rgba(165, 11, 18, 0.9)"
              />
              {/* Darker wet core */}
              <path
                d="M68,36 C78,34 86,44 89,52 C97,52 103,64 96,74 C101,85 90,96 78,91 C71,100 57,96 55,84 C43,83 41,69 50,62 C44,51 55,39 68,36 Z"
                fill="rgba(110, 6, 12, 0.92)"
              />
              {/* Tiny flyaway droplets */}
              <circle cx="16" cy="28" r="5.5" fill="rgba(175, 14, 20, 0.88)" />
              <circle cx="126" cy="24" r="4.5" fill="rgba(175, 14, 20, 0.88)" />
              <circle cx="136" cy="96" r="6" fill="rgba(160, 12, 18, 0.86)" />
              <circle cx="18" cy="112" r="4.2" fill="rgba(180, 16, 22, 0.85)" />
              <circle cx="95" cy="130" r="3.5" fill="rgba(180, 16, 22, 0.85)" />
              <circle cx="40" cy="14" r="3.2" fill="rgba(185, 20, 24, 0.82)" />
              {/* Glossy wet highlight */}
              <ellipse cx="60" cy="54" rx="8" ry="3.5" transform="rotate(-25 60 54)" fill="rgba(255,175,175,0.28)" />
            </g>

            {/* Downward blood drips */}
            <rect
              x="54"
              y="72"
              width="7"
              height={s.dripLen}
              rx="3.5"
              fill="rgba(145, 9, 15, 0.9)"
              className="blood-drip-run"
            />
            <rect
              x="82"
              y="76"
              width="5"
              height={Math.round(s.dripLen * 0.72)}
              rx="2.5"
              fill="rgba(155, 10, 16, 0.88)"
              className="blood-drip-run"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
