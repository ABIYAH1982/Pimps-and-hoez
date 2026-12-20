const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

// Rotations that orient face `N` forward with a slight 3/4 3D isometric angle so adjacent faces remain visible
const TARGET_ROTATION: Record<number, { x: number; y: number }> = {
  1: { x: -16, y: 18 },
  2: { x: 74, y: 18 },
  3: { x: -16, y: -72 },
  4: { x: -16, y: 108 },
  5: { x: -106, y: 18 },
  6: { x: -16, y: 198 },
};

function CubeFace({
  value,
  faceTransform,
  highlight,
}: {
  value: number;
  faceTransform: string;
  highlight?: boolean;
}) {
  const pips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1];
  return (
    <div
      className={`die-3d-face border ${
        highlight ? 'border-[#f5b942]' : 'border-[#94a3b8]/70'
      }`}
      style={{ transform: faceTransform }}
    >
      {pips.map(([x, y], idx) => (
        <span
          key={idx}
          className={`absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[inset_0_1.5px_2px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.85)] ${
            value === 1 ? 'bg-[#b91c1c]' : 'bg-[#0f172a]'
          }`}
          style={{ left: `${x}%`, top: `${y}%` }}
        />
      ))}
    </div>
  );
}

export function Dice3D({
  value,
  rolling,
  highlight,
}: {
  value: number;
  rolling?: boolean;
  highlight?: boolean;
}) {
  const safeVal = Math.min(6, Math.max(1, value || 1));
  const rot = TARGET_ROTATION[safeVal] ?? TARGET_ROTATION[1];
  const half = 24; // 48px cube -> 24px translateZ

  return (
    <div
      className="die-3d-scene relative flex h-14 w-14 shrink-0 items-center justify-center"
      aria-label={`3D Die showing ${safeVal}`}
    >
      {/* Contact Shadow under 3D Cube */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-0.5 h-2.5 w-11 rounded-full blur-[3px] transition-opacity ${
          rolling ? 'bg-black/45 opacity-60' : 'bg-black/75 opacity-85'
        }`}
      />

      <div
        className={`die-3d-cube h-12 w-12 ${rolling ? 'die-3d-rolling' : ''}`}
        style={
          !rolling
            ? {
                transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
              }
            : undefined
        }
      >
        <CubeFace value={1} highlight={highlight} faceTransform={`translateZ(${half}px)`} />
        <CubeFace value={6} highlight={highlight} faceTransform={`rotateY(180deg) translateZ(${half}px)`} />
        <CubeFace value={3} highlight={highlight} faceTransform={`rotateY(90deg) translateZ(${half}px)`} />
        <CubeFace value={4} highlight={highlight} faceTransform={`rotateY(-90deg) translateZ(${half}px)`} />
        <CubeFace value={5} highlight={highlight} faceTransform={`rotateX(90deg) translateZ(${half}px)`} />
        <CubeFace value={2} highlight={highlight} faceTransform={`rotateX(-90deg) translateZ(${half}px)`} />
      </div>
    </div>
  );
}
