import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { sfx } from '../game/sound';

interface IntroSplashScreenProps {
  onStartGame: () => void;
}

const GOLD_DUST = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: `${5 + ((idx * 37) % 90)}%`,
  top: `${18 + ((idx * 23) % 72)}%`,
  size: idx % 3 === 0 ? 5 : idx % 2 === 0 ? 3.5 : 2.5,
  delay: `${(idx * 0.24).toFixed(2)}s`,
  duration: `${3.4 + (idx % 4) * 0.7}s`,
  dx: `${(idx % 2 === 0 ? 1 : -1) * (10 + (idx % 5) * 6)}px`,
  color: idx % 4 === 0 ? '#ffffff' : idx % 3 === 0 ? '#f9a8d4' : '#fde047',
}));

const TITLE_GLINTS = [
  { left: '8%', top: '12%', delay: '0.1s', size: 'text-xl' },
  { left: '26%', top: '68%', delay: '0.45s', size: 'text-lg' },
  { left: '48%', top: '6%', delay: '0.25s', size: 'text-2xl' },
  { left: '72%', top: '20%', delay: '0.6s', size: 'text-xl' },
  { left: '89%', top: '62%', delay: '0.35s', size: 'text-2xl' },
  { left: '16%', top: '44%', delay: '0.8s', size: 'text-base' },
  { left: '63%', top: '76%', delay: '0.15s', size: 'text-lg' },
  { left: '82%', top: '8%', delay: '0.9s', size: 'text-lg' },
];

const CELEBRATION_CONFETTI = Array.from({ length: 34 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 29) % 100}%`,
  delay: `${(idx % 9) * 0.09}s`,
  duration: `${1.8 + (idx % 4) * 0.35}s`,
  color: ['#facc15', '#f472b6', '#38bdf8', '#4ade80', '#fb923c', '#ffffff'][idx % 6],
}));

const CELEBRATION_BURSTS = Array.from({ length: 16 }, (_, idx) => {
  const angle = (idx / 16) * Math.PI * 2;
  const dist = 105 + (idx % 3) * 48;
  return {
    id: idx,
    bx: `${Math.round(Math.cos(angle) * dist)}px`,
    by: `${Math.round(Math.sin(angle) * dist)}px`,
    br: `${(idx % 2 === 0 ? 1 : -1) * (140 + (idx % 4) * 45)}deg`,
    emoji: ['✨', '💰', '👑', '🎉', '💎', '🔥', '🎲', '⭐'][idx % 8],
    delay: `${(idx % 4) * 0.04}s`,
  };
});

export function IntroSplashScreen({ onStartGame }: IntroSplashScreenProps) {
  const [showIcon, setShowIcon] = useState(false);
  const [showTitle, setShowTitle] = useState(false);
  const [showStartPopup, setShowStartPopup] = useState(false);
  const [showSkipHint, setShowSkipHint] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    const timers: number[] = [];
    // 0.0s - 0.55s: Pure black screen
    timers.push(window.setTimeout(() => setShowIcon(true), 550));
    // 1.4s: Allow optional quick-skip for returning players
    timers.push(window.setTimeout(() => setShowSkipHint(true), 1400));
    // 2.0s - 10.0s: Big glittery "PIMPS & HOES" slowly fades in from the back and zooms close!
    timers.push(window.setTimeout(() => setShowTitle(true), 2000));
    // 10.2s: Bottom "START GAME" popup rises cleanly into view (icon stays prominent for 10+ sec)
    timers.push(window.setTimeout(() => setShowStartPopup(true), 10200));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleStartClick = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setCelebrating(true);
    sfx.jobHooray();
    window.setTimeout(() => sfx.victory(), 280);
    window.setTimeout(() => setFadingOut(true), 1350);
    window.setTimeout(() => onStartGame(), 1800);
  };

  const handleRevealNow = () => {
    setShowIcon(true);
    setShowTitle(true);
    setShowStartPopup(true);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-black transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Pimps and Hoes"
    >
      {/* Subtle luxury gold ambient radial vignette (pure black edges) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: showIcon ? 1 : 0,
          background:
            'radial-gradient(circle at 50% 42%, rgba(245,185,66,0.18) 0%, rgba(168,85,247,0.08) 34%, rgba(0,0,0,0.96) 72%, #000000 100%)',
        }}
      />

      {/* Ambient drifting gold & diamond dust motes */}
      {showIcon && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {GOLD_DUST.map((mote) => (
            <span
              key={mote.id}
              className="intro-dust-float absolute rounded-full"
              style={
                {
                  left: mote.left,
                  top: mote.top,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  backgroundColor: mote.color,
                  boxShadow: `0 0 ${mote.size * 3}px ${mote.color}`,
                  animationDelay: mote.delay,
                  animationDuration: mote.duration,
                  '--dx': mote.dx,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Top Skip control (subtle, only appears after intro begins so black->icon hits cleanly) */}
      <div className="relative z-20 flex h-12 w-full items-center justify-end px-4 pt-2">
        {showSkipHint && !showStartPopup && !celebrating && (
          <button
            type="button"
            onClick={handleRevealNow}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold tracking-wide text-white/65 backdrop-blur-xs transition-colors hover:border-[#f5b942]/50 hover:text-[#fde047]"
          >
            Skip →
          </button>
        )}
      </div>

      {/* Center Stage: App Icon + Big Glittery Zooming "PIMPS & HOES" */}
      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-5 pb-6 text-center">
        {/* Pimps & Hoes App Icon with Royal Golden Halo */}
        <div className="relative flex items-center justify-center">
          {showIcon && (
            <>
              <div
                aria-hidden="true"
                className="intro-halo-pulse pointer-events-none absolute h-52 w-52 rounded-full sm:h-64 sm:w-64"
                style={{
                  background:
                    'radial-gradient(circle, rgba(250,204,21,0.42) 0%, rgba(236,72,153,0.18) 48%, transparent 74%)',
                }}
              />
              <div className="intro-icon-pop relative z-10 overflow-hidden rounded-[32px] border-[3px] border-[#facc15]/85 bg-[#0c0e14] shadow-[0_0_55px_rgba(245,185,66,0.6)]">
                <img
                  src="/pwa-512x512.png"
                  alt="Pimps & Hoes"
                  className="h-36 w-36 select-none object-cover sm:h-44 sm:w-44"
                />
                {/* Diagonal gloss sheen across the icon */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-transparent"
                />
              </div>
            </>
          )}
        </div>

        {/* Big Glittery Words Fading In From The Back & Zooming Closer To Screen */}
        <div className="relative mt-6 flex min-h-[120px] w-full max-w-[660px] flex-col items-center justify-center sm:min-h-[144px]">
          {showTitle && (
            <div className="intro-title-zoom relative inline-flex flex-col items-center">
              {/* Twinkling diamond glints dancing across the glittery letters */}
              <div aria-hidden="true" className="pointer-events-none absolute -inset-4 z-20">
                {TITLE_GLINTS.map((g, i) => (
                  <span
                    key={i}
                    className={`sparkle-twinkle absolute leading-none text-white drop-shadow-[0_0_10px_rgba(254,240,138,0.95)] ${g.size}`}
                    style={{
                      left: g.left,
                      top: g.top,
                      animationDelay: g.delay,
                    }}
                  >
                    ✦
                  </span>
                ))}
              </div>

              <h1
                className="intro-glitter-text font-display text-[46px] font-black uppercase leading-[0.94] tracking-wider sm:text-[68px]"
                style={{
                  WebkitTextStroke: '1px rgba(254, 240, 138, 0.35)',
                }}
              >
                PIMPS
                <br />
                <span className="text-[36px] sm:text-[52px]">&amp;</span> HOES
              </h1>

              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#f5b942]/45 bg-[#191308]/80 px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-[#fde047] shadow-lg backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Custom Board Edition</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom "START GAME" Pop-Up */}
      <div className="relative z-20 flex min-h-[142px] w-full items-end justify-center px-4 pb-8 sm:pb-10">
        {showStartPopup && !celebrating && (
          <div className="intro-start-popup w-full max-w-[360px] rounded-[22px] border-2 border-[#facc15]/80 bg-gradient-to-b from-[#1e1a12]/95 to-[#0d0f16]/98 p-3.5 text-center shadow-[0_18px_50px_rgba(245,185,66,0.38)] backdrop-blur-md">
            <button
              type="button"
              onClick={handleStartClick}
              className="group relative flex min-h-[54px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-[15px] bg-gradient-to-r from-[#f59e0b] via-[#fde047] to-[#f59e0b] px-6 text-lg font-black uppercase tracking-wider text-[#111] shadow-[0_8px_24px_rgba(250,204,21,0.5)] transition-transform hover:brightness-110 active:scale-[0.97]"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Start Game</span>
            </button>
          </div>
        )}

        {celebrating && (
          <div className="celebrate-card rounded-2xl border-2 border-[#facc15] bg-[#1b160c]/95 px-6 py-3 text-center shadow-[0_0_40px_rgba(250,204,21,0.6)]">
            <div className="shiny-card-text font-display text-2xl font-black uppercase tracking-wider">
              🎉 Let&apos;s Roll! 🎉
            </div>
          </div>
        )}
      </div>

      {/* Explosive Celebration Overlay when START GAME is tapped */}
      {celebrating && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        >
          {/* Golden radial burst flash */}
          <div
            className="firework-pop absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(254,240,138,0.55) 0%, rgba(245,158,11,0.28) 45%, transparent 72%)',
            }}
          />

          {/* Center emoji firework burst */}
          <div className="absolute left-1/2 top-1/2">
            {CELEBRATION_BURSTS.map((b) => (
              <span
                key={b.id}
                className="intro-burst-out absolute left-0 top-0 text-3xl"
                style={
                  {
                    '--bx': b.bx,
                    '--by': b.by,
                    '--br': b.br,
                    animationDelay: b.delay,
                  } as CSSProperties
                }
              >
                {b.emoji}
              </span>
            ))}
          </div>

          {/* Rising celebratory balloons */}
          {['🎈', '🎉', '🎈', '👑', '🎈', '💎'].map((emoji, idx) => (
            <span
              key={idx}
              className="balloon-float absolute bottom-[-40px] text-4xl drop-shadow-lg"
              style={{
                left: `${10 + idx * 15}%`,
                animationDelay: `${idx * 0.14}s`,
                animationDuration: '2.2s',
              }}
            >
              {emoji}
            </span>
          ))}

          {/* Falling colorful confetti */}
          {CELEBRATION_CONFETTI.map((c) => (
            <span
              key={c.id}
              className="confetti-fall absolute top-[-20px] h-3 w-2 rounded-[2px]"
              style={{
                left: c.left,
                backgroundColor: c.color,
                animationDelay: c.delay,
                animationDuration: c.duration,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
