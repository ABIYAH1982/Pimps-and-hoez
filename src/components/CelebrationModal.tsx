import { useEffect } from 'react';

interface CelebrationModalProps {
  title: string;
  items: string[];
  accentColor?: string;
  buttonLabel?: string;
  subtitle?: string;
  variant?: 'crew' | 'job';
  autoCloseMs?: number;
  onContinue: () => void;
}

const CREW_BALLOONS = [
  { left: '6%', delay: '0s', emoji: '🎈' },
  { left: '20%', delay: '0.7s', emoji: '🎉' },
  { left: '38%', delay: '1.2s', emoji: '🎈' },
  { left: '58%', delay: '0.4s', emoji: '🥳' },
  { left: '76%', delay: '1.0s', emoji: '🎈' },
  { left: '90%', delay: '0.2s', emoji: '🎊' },
];

const JOB_BALLOONS = [
  { left: '3%', delay: '0s', emoji: '🎈' },
  { left: '12%', delay: '0.5s', emoji: '🎉' },
  { left: '22%', delay: '0.9s', emoji: '🎈' },
  { left: '32%', delay: '0.2s', emoji: '🥳' },
  { left: '43%', delay: '1.3s', emoji: '🎈' },
  { left: '55%', delay: '0.6s', emoji: '🎊' },
  { left: '66%', delay: '1.0s', emoji: '🎈' },
  { left: '76%', delay: '0.3s', emoji: '💵' },
  { left: '85%', delay: '0.8s', emoji: '🎈' },
  { left: '93%', delay: '0.1s', emoji: '🍾' },
];

const CREW_SPARKS = [
  { left: '16%', top: '20%', color: '#f5b942', delay: '0s' },
  { left: '84%', top: '18%', color: '#ff5c8a', delay: '0.5s' },
  { left: '24%', top: '76%', color: '#38bdf8', delay: '0.9s' },
  { left: '78%', top: '74%', color: '#34d399', delay: '0.3s' },
  { left: '50%', top: '12%', color: '#c084fc', delay: '1.1s' },
];

const JOB_SPARKS = [
  { left: '10%', top: '15%', color: '#f5b942', delay: '0s' },
  { left: '88%', top: '14%', color: '#ff5c8a', delay: '0.35s' },
  { left: '18%', top: '42%', color: '#34d399', delay: '0.7s' },
  { left: '84%', top: '46%', color: '#38bdf8', delay: '0.2s' },
  { left: '16%', top: '78%', color: '#c084fc', delay: '0.95s' },
  { left: '82%', top: '80%', color: '#facc15', delay: '0.5s' },
  { left: '40%', top: '10%', color: '#4ade80', delay: '0.6s' },
  { left: '62%', top: '12%', color: '#f472b6', delay: '1.1s' },
  { left: '48%', top: '88%', color: '#fde047', delay: '0.8s' },
];

const JOB_TWINKLES = [
  { left: '8%', top: '26%', delay: '0.1s', emoji: '✨' },
  { left: '92%', top: '28%', delay: '0.45s', emoji: '✨' },
  { left: '22%', top: '14%', delay: '0.75s', emoji: '🌟' },
  { left: '78%', top: '12%', delay: '0.25s', emoji: '🌟' },
  { left: '14%', top: '62%', delay: '0.9s', emoji: '💫' },
  { left: '88%', top: '66%', delay: '0.55s', emoji: '💫' },
  { left: '34%', top: '84%', delay: '0.35s', emoji: '✨' },
  { left: '68%', top: '85%', delay: '0.85s', emoji: '✨' },
  { left: '50%', top: '6%', delay: '0.15s', emoji: '⭐' },
  { left: '28%', top: '50%', delay: '1.0s', emoji: '✨' },
  { left: '74%', top: '48%', delay: '0.65s', emoji: '✨' },
];

const CONFETTI = Array.from({ length: 20 }, (_, i) => ({
  left: `${(i * 5 + 2) % 98}%`,
  delay: `${(i * 0.22) % 2.4}s`,
  color: ['#f5b942', '#4ade80', '#38bdf8', '#f472b6', '#c084fc', '#fde047'][i % 6],
}));

export function CelebrationModal({
  title,
  items,
  accentColor = '#f5b942',
  buttonLabel = 'Continue',
  subtitle = 'Building the Empire!',
  variant = 'crew',
  autoCloseMs,
  onContinue,
}: CelebrationModalProps) {
  const isJob = variant === 'job';
  const balloons = isJob ? JOB_BALLOONS : CREW_BALLOONS;
  const sparks = isJob ? JOB_SPARKS : CREW_SPARKS;

  useEffect(() => {
    if (!autoCloseMs) return;
    const id = window.setTimeout(onContinue, autoCloseMs);
    return () => window.clearTimeout(id);
  }, [autoCloseMs, onContinue]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebrate-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-4 backdrop-blur-xs"
    >
      {/* Floating balloons, fireworks, confetti & sparkles */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {isJob &&
          CONFETTI.map((c, i) => (
            <span
              key={`conf-${i}`}
              style={{
                left: c.left,
                top: '-24px',
                backgroundColor: c.color,
                animationDelay: c.delay,
              }}
              className="confetti-fall absolute h-3.5 w-2 rounded-[2px] opacity-0 shadow"
            />
          ))}

        {balloons.map((b, i) => (
          <span
            key={`bal-${i}`}
            style={{ left: b.left, animationDelay: b.delay, bottom: '-2.5rem' }}
            className="balloon-float absolute select-none text-4xl sm:text-5xl"
          >
            {b.emoji}
          </span>
        ))}

        {sparks.map((s, i) => (
          <span
            key={`spark-${i}`}
            style={{
              left: s.left,
              top: s.top,
              borderColor: s.color,
              boxShadow: `0 0 36px ${s.color}`,
              animationDelay: s.delay,
            }}
            className={`firework-pop absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-dashed opacity-0 ${
              isJob ? 'h-28 w-28' : 'h-20 w-20'
            }`}
          />
        ))}

        {isJob &&
          JOB_TWINKLES.map((t, i) => (
            <span
              key={`tw-${i}`}
              style={{ left: t.left, top: t.top, animationDelay: t.delay }}
              className="sparkle-twinkle absolute select-none text-3xl opacity-0"
            >
              {t.emoji}
            </span>
          ))}
      </div>

      {/* Sparkling Celebration Card */}
      <div
        className={`celebrate-card relative z-10 w-full max-w-md overflow-hidden rounded-[22px] border-2 p-6 text-center shadow-2xl ${
          isJob
            ? 'bg-gradient-to-br from-[#2d1a46] via-[#13292f] to-[#1a2e16] shadow-[0_0_55px_rgba(74,222,128,0.38),0_0_25px_rgba(245,185,66,0.32)]'
            : 'bg-gradient-to-br from-[#2a1a3e] via-[#1c1f35] to-[#132b24]'
        }`}
        style={{ borderColor: isJob ? '#4ade80' : accentColor }}
      >
        <div className="mb-2 text-4xl sm:text-5xl" aria-hidden="true">
          {isJob ? '🎆🎈🥳🎆' : '🎆👑🍾'}
        </div>
        <h2
          id="celebrate-title"
          className={`font-display font-black uppercase tracking-tight ${
            isJob
              ? 'shiny-green-text text-3xl leading-tight sm:text-4xl'
              : 'text-2xl text-amber-300'
          }`}
        >
          {title}
        </h2>
        <p
          className={`mt-1.5 text-xs font-extrabold uppercase tracking-wider ${
            isJob ? 'text-[#fde047]' : 'text-emerald-300'
          }`}
        >
          {subtitle}
        </p>

        <div className="mt-4 space-y-2">
          {items.map((text, idx) => (
            <div
              key={idx}
              className={`rounded-xl border px-4 py-3 text-base font-black ${
                isJob
                  ? 'border-[#4ade80]/55 bg-black/40 text-white shadow-[inset_0_0_16px_rgba(74,222,128,0.16)]'
                  : 'border-amber-400/40 bg-black/30 text-sm text-white'
              }`}
            >
              {text}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-5 w-full rounded-xl bg-gradient-to-r from-amber-400 via-emerald-400 to-pink-400 px-5 py-3 text-sm font-black uppercase tracking-wide text-slate-950 shadow-lg transition-transform hover:brightness-110 active:scale-[0.98]"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}
