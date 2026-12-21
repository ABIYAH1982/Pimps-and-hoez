import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { BellRing, FolderOpen, Play, Sparkles, Users } from 'lucide-react';
import { sfx } from '../game/sound';
import { PWAInstallButton, ShareAppButton } from './PWAInstallButton';
import type { SavedGameMeta } from '../game/saveGame';

interface IntroSplashScreenProps {
  pendingInviteCode?: string | null;
  onlineYourTurnCount?: number;
  savedGameMeta?: SavedGameMeta | null;
  savedSlotCount?: number;
  skipIntroAnimation?: boolean;
  onResumeGame: () => void;
  onLoadGame: () => void;
  onStartGame: () => void;
  onOpenOnline: () => void;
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

const MONEY_RAIN_ITEMS = Array.from({ length: 44 }, (_, idx) => {
  const symbols = ['💵', '💸', '💰', '💲', '$', '$$$', '💵', '💸', '💰', '100'];
  const colors = [
    '#22c55e',
    '#4ade80',
    '#86efac',
    '#facc15',
    '#fde047',
    '#10b981',
    '#34d399',
  ];
  const sizes = ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl'];
  const left = `${((idx * 2.27 + (idx % 3) * 0.6) % 98).toFixed(1)}%`;
  const duration = `${(3.4 + (idx % 6) * 0.45).toFixed(2)}s`;
  const delay = `${(-(idx * 0.16)).toFixed(2)}s`;
  const dx = `${(idx % 2 === 0 ? 1 : -1) * (14 + (idx % 5) * 8)}px`;
  const rot = `${(idx % 2 === 0 ? 1 : -1) * (160 + (idx % 6) * 40)}deg`;
  const op = 0.45 + (idx % 5) * 0.1;

  return {
    id: idx,
    symbol: symbols[idx % symbols.length],
    left,
    duration,
    delay,
    dx,
    rot,
    op,
    size: sizes[idx % sizes.length],
    color: colors[idx % colors.length],
  };
});

const ICON_CORNER_GLINTS = [
  { left: '-8px', top: '-8px', delay: '0.2s', size: 'text-2xl' },
  { right: '-8px', top: '-8px', delay: '0.7s', size: 'text-xl' },
  { left: '-8px', bottom: '-8px', delay: '0.4s', size: 'text-xl' },
  { right: '-8px', bottom: '-8px', delay: '0.9s', size: 'text-2xl' },
  { left: '46%', top: '-12px', delay: '0.35s', size: 'text-lg' },
];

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

export function IntroSplashScreen({
  pendingInviteCode,
  onlineYourTurnCount = 0,
  savedGameMeta,
  savedSlotCount = 0,
  skipIntroAnimation = false,
  onResumeGame,
  onLoadGame,
  onStartGame,
  onOpenOnline,
}: IntroSplashScreenProps) {
  const [showIcon, setShowIcon] = useState(skipIntroAnimation);
  const [showTitle, setShowTitle] = useState(skipIntroAnimation);
  const [showStartPopup, setShowStartPopup] = useState(skipIntroAnimation);
  const [showSkipHint, setShowSkipHint] = useState(skipIntroAnimation);
  const [celebrating, setCelebrating] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (skipIntroAnimation) {
      setShowIcon(true);
      setShowTitle(true);
      setShowStartPopup(true);
      setShowSkipHint(true);
      return;
    }
    const timers: number[] = [];
    // 0.0s - 0.55s: Pure black screen
    timers.push(window.setTimeout(() => setShowIcon(true), 550));
    // 1.4s: Allow optional quick-skip for returning players
    timers.push(window.setTimeout(() => setShowSkipHint(true), 1400));
    // 2.0s: Big glittery "PIMPS & HOES" slowly fades in from the back and zooms close!
    timers.push(window.setTimeout(() => setShowTitle(true), pendingInviteCode ? 1200 : 2000));
    // If joining via an invite link, bring up the Start / Join card quickly (2.6s) instead of 10.2s
    timers.push(
      window.setTimeout(() => setShowStartPopup(true), pendingInviteCode ? 2600 : 10200),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [pendingInviteCode, skipIntroAnimation]);

  const handleResumeClick = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setCelebrating(true);
    sfx.jobHooray();
    window.setTimeout(() => sfx.victory(), 280);
    window.setTimeout(() => setFadingOut(true), 1350);
    window.setTimeout(() => onResumeGame(), 1800);
  };

  const handleLoadClick = () => {
    sfx.gain();
    onLoadGame();
  };

  const handleStartClick = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setCelebrating(true);
    sfx.jobHooray();
    window.setTimeout(() => sfx.victory(), 280);
    window.setTimeout(() => setFadingOut(true), 1350);
    window.setTimeout(() => onStartGame(), 1800);
  };

  const handleOnlineClick = () => {
    sfx.gain();
    onOpenOnline();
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

      {/* Raining Money from the sky across the black home screen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {MONEY_RAIN_ITEMS.map((item) => (
          <span
            key={item.id}
            className={`money-rain-bill pointer-events-none absolute select-none font-black leading-none drop-shadow-[0_2px_10px_rgba(34,197,94,0.4)] ${item.size}`}
            style={
              {
                left: item.left,
                top: '-70px',
                color: item.color,
                '--m-dur': item.duration,
                '--m-del': item.delay,
                '--m-dx': item.dx,
                '--m-rot': item.rot,
                '--m-op': item.op,
              } as CSSProperties
            }
          >
            {item.symbol}
          </span>
        ))}
      </div>

      {/* Top Skip control (appears after intro begins so black->icon hits cleanly) */}
      <div className="relative z-20 flex h-10 w-full items-center justify-end px-4 pt-1.5 shrink-0">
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

      {/* Center Stage: Enlarged Shiny App Icon + Big Glittery "PIMPS & HOES" */}
      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-4 py-1 text-center min-h-0">
        {/* Pimps & Hoes App Icon with Royal Light Rays Behind & Specular Gloss Sheen */}
        <div className="relative flex items-center justify-center shrink-0">
          {showIcon && (
            <>
              {/* Rotating radiant light rays burst behind the icon */}
              <div
                aria-hidden="true"
                className="icon-backlight-spin pointer-events-none absolute h-64 w-64 rounded-full opacity-70 sm:h-80 sm:w-80 md:h-96 md:w-96"
                style={{
                  background:
                    'conic-gradient(from 0deg at 50% 50%, rgba(250,204,21,0.4) 0deg 15deg, transparent 15deg 30deg, rgba(234,179,8,0.32) 30deg 45deg, transparent 45deg 60deg, rgba(250,204,21,0.4) 60deg 75deg, transparent 75deg 90deg, rgba(234,179,8,0.32) 90deg 105deg, transparent 105deg 120deg, rgba(250,204,21,0.4) 120deg 135deg, transparent 135deg 150deg, rgba(234,179,8,0.32) 150deg 165deg, transparent 165deg 180deg, rgba(250,204,21,0.4) 180deg 195deg, transparent 195deg 210deg, rgba(234,179,8,0.32) 210deg 225deg, transparent 225deg 240deg, rgba(250,204,21,0.4) 240deg 255deg, transparent 255deg 270deg, rgba(234,179,8,0.32) 270deg 285deg, transparent 285deg 300deg, rgba(250,204,21,0.4) 300deg 315deg, transparent 315deg 330deg, rgba(234,179,8,0.32) 330deg 345deg, transparent 345deg 360deg)',
                }}
              />

              {/* Pulsating golden & royal purple halo backlight */}
              <div
                aria-hidden="true"
                className="intro-halo-pulse pointer-events-none absolute h-56 w-56 rounded-full sm:h-72 sm:w-72 md:h-84 md:w-84"
                style={{
                  background:
                    'radial-gradient(circle, rgba(250,204,21,0.72) 0%, rgba(234,179,8,0.45) 36%, rgba(168,85,247,0.26) 58%, transparent 76%)',
                }}
              />

              {/* Icon Container with specular golden rim, gloss sweep and sparkles */}
              <div className="intro-icon-pop relative z-10 overflow-hidden rounded-[34px] border-[3.5px] border-[#facc15] bg-[#0c0e14] shadow-[0_0_55px_rgba(250,204,21,0.85),0_0_95px_rgba(245,158,11,0.5),inset_0_0_24px_rgba(254,240,138,0.45)]">
                <img
                  src="/pwa-512x512.png"
                  alt="Pimps & Hoes"
                  className="h-44 w-44 select-none object-cover sm:h-56 sm:w-56 md:h-64 md:w-64"
                />

                {/* Animated specular gloss sheen sweeping across the icon like the letters */}
                <div
                  aria-hidden="true"
                  className="icon-gloss-sweep pointer-events-none absolute inset-0 w-[55%] bg-gradient-to-r from-transparent via-white/55 to-transparent shadow-[0_0_25px_rgba(255,255,255,0.7)]"
                />

                {/* Glass dome highlight reflection on top half */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[48%] rounded-t-[30px] bg-gradient-to-b from-white/35 via-white/10 to-transparent"
                />

                {/* Subtle luxury ambient bottom reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-[#facc15]/20 to-transparent"
                />
              </div>

              {/* Twinkling diamond glints on icon corners */}
              <div aria-hidden="true" className="pointer-events-none absolute -inset-2 z-20">
                {ICON_CORNER_GLINTS.map((cg, idx) => (
                  <span
                    key={idx}
                    className={`sparkle-twinkle absolute leading-none text-[#fef08a] drop-shadow-[0_0_12px_rgba(254,240,138,0.95)] ${cg.size}`}
                    style={{
                      left: cg.left,
                      top: cg.top,
                      right: cg.right,
                      bottom: cg.bottom,
                      animationDelay: cg.delay,
                    }}
                  >
                    ✦
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Big Glittery Words Fading In From The Back & Zooming Closer To Screen */}
        <div className="relative mt-2.5 sm:mt-4 flex min-h-[96px] sm:min-h-[120px] w-full max-w-[560px] flex-col items-center justify-center shrink-0">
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
                className="intro-glitter-text font-display text-[38px] font-black uppercase leading-[0.92] tracking-wider sm:text-[56px]"
                style={{
                  WebkitTextStroke: '1px rgba(254, 240, 138, 0.35)',
                }}
              >
                PIMPS
                <br />
                <span className="text-[28px] sm:text-[42px]">&amp;</span> HOES
              </h1>

              <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#f5b942]/45 bg-[#191308]/80 px-3 py-0.5 text-[10px] font-black uppercase tracking-[0.22em] text-[#fde047] shadow-lg backdrop-blur-xs">
                <Sparkles className="h-3 w-3" />
                <span>Custom Board Edition</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom "RESUME / START GAME" Pop-Up (Concise, Non-Overlapping Layout) */}
      <div className="relative z-20 flex w-full shrink-0 items-end justify-center px-3 pb-3 sm:pb-5">
        {showStartPopup && !celebrating && (
          <div className="intro-start-popup w-full max-w-[400px] space-y-1.5 sm:space-y-2 rounded-[20px] border-2 border-[#facc15]/85 bg-gradient-to-b from-[#1b1710]/95 to-[#0b0c12]/98 p-2.5 sm:p-3 text-center shadow-[0_12px_40px_rgba(245,185,66,0.4)] backdrop-blur-md">
            {/* 1. Resume Game (Primary Gold) */}
            <button
              type="button"
              onClick={handleResumeClick}
              className="group relative flex min-h-[46px] sm:min-h-[50px] w-full items-center justify-center gap-2 overflow-hidden rounded-[13px] bg-gradient-to-r from-[#f59e0b] via-[#fde047] to-[#f59e0b] px-4 py-1.5 text-base sm:text-lg font-black uppercase tracking-wider text-[#111] shadow-[0_6px_20px_rgba(250,204,21,0.45)] transition-transform hover:brightness-110 active:scale-[0.98]"
            >
              <Play className="h-4 w-4 sm:h-5 sm:w-5 fill-current shrink-0" />
              <div className="flex flex-col items-center leading-tight">
                <span>Resume Game</span>
                {savedGameMeta && (
                  <span className="font-mono text-[10px] sm:text-[11px] font-bold text-[#111]/85 truncate max-w-[320px]">
                    Rd {savedGameMeta.round} · {savedGameMeta.humanPlayerName} ({savedGameMeta.dateStr})
                  </span>
                )}
              </div>
            </button>

            {/* Row 2: Concise 2-Column Grid for Load Game and Start vs AI */}
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
              {/* 2. Load Game */}
              <button
                type="button"
                onClick={handleLoadClick}
                className="flex min-h-[38px] sm:min-h-[42px] w-full items-center justify-center gap-1.5 rounded-[12px] border border-[#38bdf8]/75 bg-gradient-to-r from-[#0d2238] to-[#102d4a] px-2.5 py-1 text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#7dd3fc] shadow-md transition-colors hover:border-[#38bdf8] hover:bg-[#13375a] active:scale-[0.98]"
              >
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#38bdf8]" />
                <span className="truncate">
                  Load Game{savedSlotCount > 0 ? ` (${savedSlotCount})` : ''}
                </span>
              </button>

              {/* 3. Start Game vs AI */}
              <button
                type="button"
                onClick={handleStartClick}
                className="flex min-h-[38px] sm:min-h-[42px] w-full items-center justify-center gap-1.5 rounded-[12px] border border-[#f5b942]/60 bg-[#1e2332] px-2.5 py-1 text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#fde047] shadow-md transition-colors hover:border-[#f5b942] hover:bg-[#282f44] active:scale-[0.98]"
              >
                <Play className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Start vs AI</span>
              </button>
            </div>

            {/* Row 3: Host Multiplayer */}
            <button
              type="button"
              onClick={handleOnlineClick}
              className={`flex min-h-[38px] sm:min-h-[42px] w-full items-center justify-center gap-2 rounded-[12px] border-2 px-3 py-1 text-xs sm:text-sm font-black uppercase tracking-wide shadow-md transition-transform hover:brightness-110 active:scale-[0.98] ${
                pendingInviteCode
                  ? 'border-[#4ade80] bg-gradient-to-r from-[#22c55e] via-[#4ade80] to-[#22c55e] text-[#07180c]'
                  : onlineYourTurnCount > 0
                    ? 'border-[#4ade80] bg-gradient-to-r from-[#14532d] via-[#15803d] to-[#14532d] text-white'
                    : 'border-[#38bdf8]/80 bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#0ea5e9] text-[#071522]'
              }`}
            >
              {onlineYourTurnCount > 0 && !pendingInviteCode ? (
                <BellRing className="h-3.5 w-3.5 shrink-0 animate-bounce" />
              ) : (
                <Users className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">
                {pendingInviteCode
                  ? `Join (${pendingInviteCode})`
                  : onlineYourTurnCount > 0
                    ? `Host Multiplayer (${onlineYourTurnCount} Turn!)`
                    : 'Host Multiplayer / Join'}
              </span>
            </button>

            {/* Row 4: Install App & Text Link */}
            <div className="flex items-center justify-center gap-2 pt-0.5">
              <PWAInstallButton modalZIndexClass="z-[120]" />
              <ShareAppButton modalZIndexClass="z-[120]" />
            </div>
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
