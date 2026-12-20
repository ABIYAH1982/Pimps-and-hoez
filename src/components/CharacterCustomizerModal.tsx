import { useEffect, useRef, useState } from 'react';
import { Dices, X } from 'lucide-react';
import {
  generateTenCharacterNames,
  pickUniqueRandomCharacterName,
} from '../game/customization';
import { ROLE_META } from '../game/config';
import { CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import { sfx } from '../game/sound';
import type { CrewTheme, Role, Side } from '../game/types';

interface CharacterCustomizerModalProps {
  mode: 'buy' | 'edit';
  crewTheme: CrewTheme;
  role: Role;
  side: Side;
  cost?: number;
  initialName?: string;
  existingCrewNames?: string[];
  onConfirm: (result: { customName: string }) => void;
  onCancel: () => void;
}

export function CharacterCustomizerModal({
  mode,
  crewTheme,
  role,
  side,
  cost,
  initialName = '',
  existingCrewNames = [],
  onConfirm,
  onCancel,
}: CharacterCustomizerModalProps) {
  const [suggestedNames, setSuggestedNames] = useState<string[]>(() =>
    generateTenCharacterNames(role, crewTheme),
  );
  const [customName, setCustomName] = useState(() => {
    if (initialName.trim()) return initialName;
    if (mode === 'buy') {
      return pickUniqueRandomCharacterName(role, crewTheme, existingCrewNames);
    }
    return '';
  });

  const [kbViewport, setKbViewport] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const sync = () => {
      setKbViewport({
        top: Math.max(0, Math.round(vv.offsetTop)),
        left: Math.max(0, Math.round(vv.offsetLeft)),
        width: Math.round(vv.width),
        height: Math.round(vv.height),
      });
    };
    sync();
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
    };
  }, []);

  const themeMeta = CREW_THEME_META[crewTheme];
  const roleMeta = ROLE_META[role];
  const art = getPieceArtwork(crewTheme, role);
  const isKeyboardTight = kbViewport !== null && kbViewport.height < 540;
  const overlayStyle = kbViewport
    ? {
        top: `${kbViewport.top}px`,
        left: `${kbViewport.left}px`,
        width: `${kbViewport.width}px`,
        height: `${kbViewport.height}px`,
        right: 'auto',
      }
    : undefined;

  const handleRerollNames = () => {
    sfx.draw();
    setSuggestedNames(generateTenCharacterNames(role, crewTheme));
  };

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 flex h-dvh items-center justify-center bg-black/90 p-2.5 backdrop-blur-xs"
      style={overlayStyle}
      role="dialog"
      aria-modal="true"
      aria-label={`Name ${roleMeta.label}`}
    >
      <div className="flex max-h-full w-full max-w-[580px] flex-col overflow-hidden rounded-[18px] border-2 border-[#f5b942]/70 bg-[#131722] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2f3447] bg-[#191d2b] px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="rounded px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white"
                style={{ backgroundColor: themeMeta.borderHex }}
              >
                {themeMeta.shortLabel} Crew
              </span>
              <span className="rounded bg-[#262c3f] px-2 py-0.5 font-mono text-[10px] font-bold text-[#fde047]">
                {roleMeta.label} · {side} Side
              </span>
            </div>
            <h2 className="mt-1 font-display text-lg font-black leading-tight text-white">
              {mode === 'buy'
                ? `Name Your New ${roleMeta.label}`
                : `Rename ${customName.trim() || roleMeta.label}`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close naming popup"
            className="shrink-0 rounded-[9px] border border-[#2f3447] bg-[#1f2330] p-2 text-[#f3f5fa] hover:border-[#f5b942]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Original 3D Cutout Spotlight (compacts smoothly when mobile keyboard opens) */}
        <div
          className={`relative flex shrink-0 flex-col items-center justify-end border-b border-[#2f3447] px-4 ${
            isKeyboardTight ? 'pb-2 pt-2' : 'pb-3 pt-4'
          }`}
          style={{
            background: `radial-gradient(circle at 50% 42%, ${themeMeta.bgTint} 0%, #0d1018 75%)`,
          }}
        >
          <div className="piece-3d-stage flex flex-col items-center justify-end">
            {art ? (
              <img
                src={art}
                alt={roleMeta.label}
                className={`piece-3d-img relative z-10 w-auto select-none object-contain transition-all ${
                  isKeyboardTight ? 'h-[72px]' : 'h-[138px] sm:h-[154px]'
                }`}
              />
            ) : (
              <span className={isKeyboardTight ? 'text-4xl leading-none' : 'text-6xl leading-none'}>
                {roleMeta.icon}
              </span>
            )}
            <div className="-mt-2 flex w-20 flex-col items-center" aria-hidden="true">
              <span
                className="piece-3d-pedestal-top block h-[10px] w-full rounded-full"
                style={{
                  background: `radial-gradient(ellipse at 35% 30%, #ffffffaa 0%, ${themeMeta.borderHex} 60%, #0f172a 100%)`,
                  boxShadow: `0 0 18px ${themeMeta.borderHex}aa`,
                }}
              />
              <span className="piece-3d-pedestal-rim -mt-[4px] block h-[6px] w-[96%] rounded-full" />
            </div>
          </div>

          <div className="mt-1.5 font-display text-base font-black text-white">
            {customName.trim() || `${themeMeta.shortLabel} ${roleMeta.label}`}
          </div>
        </div>

        {/* Name Input & 10 Generated Names */}
        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5">
          <div>
            <label className="mb-1.5 block text-xs font-black uppercase tracking-wide text-[#fde047]">
              {mode === 'buy'
                ? 'Type a Name or Keep the Random Name'
                : 'Enter Custom Name'}
            </label>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                enterKeyHint="done"
                maxLength={24}
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                onFocus={() => {
                  window.setTimeout(() => {
                    inputRef.current?.scrollIntoView({
                      block: 'center',
                      behavior: 'smooth',
                    });
                  }, 120);
                }}
                placeholder={`Name your ${roleMeta.label}...`}
                className="min-h-[46px] min-w-0 flex-1 rounded-xl border border-[#2f3447] bg-[#0e121c] px-3.5 text-base font-bold text-white placeholder-[#64748b] focus:border-[#f5b942] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  sfx.draw();
                  setCustomName(
                    pickUniqueRandomCharacterName(role, crewTheme, [
                      ...existingCrewNames,
                      customName,
                    ]),
                  );
                }}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border border-[#38bdf8]/60 bg-[#132535] px-3 text-xs font-extrabold text-[#7dd3fc] hover:bg-[#1a344b]"
              >
                <Dices className="h-3.5 w-3.5" />
                <span>Random</span>
              </button>
              {customName && (
                <button
                  type="button"
                  onClick={() => setCustomName('')}
                  className="min-h-[44px] rounded-xl border border-[#2f3447] bg-[#1f2433] px-3 text-xs font-bold text-[#cbd5e1] hover:border-[#f5b942]"
                >
                  Clear
                </button>
              )}
            </div>
            {mode === 'buy' && (
              <p className="mt-1 text-[11px] font-semibold text-[#98a0b8]">
                Pre-filled with a random name — customize it, tap one below, or leave blank for a random name.
              </p>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wide text-[#cbd5e1]">
                10 Generated Names ({themeMeta.shortLabel} · {roleMeta.short})
              </span>
              <button
                type="button"
                onClick={handleRerollNames}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#38bdf8]/60 bg-[#132535] px-2.5 py-1 text-[11px] font-extrabold text-[#7dd3fc] hover:bg-[#1a344b]"
              >
                <Dices className="h-3.5 w-3.5" />
                <span>New 10 Names</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {suggestedNames.map((n) => {
                const selected = customName.trim() === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      sfx.draw();
                      setCustomName(n);
                    }}
                    className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-center text-xs font-extrabold transition-all active:scale-[0.97] ${
                      selected
                        ? 'border-[#f5b942] bg-[#f5b942]/20 text-[#fde047] shadow'
                        : 'border-[#2f3447] bg-[#1b202e] text-white hover:border-[#64748b]'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#2f3447] bg-[#191d2b] px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-[#2f3447] bg-[#242938] px-4 py-2 text-xs font-extrabold text-white hover:border-[#f5b942]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              const resolvedName =
                customName.trim() ||
                (mode === 'buy'
                  ? pickUniqueRandomCharacterName(role, crewTheme, existingCrewNames)
                  : '');
              onConfirm({ customName: resolvedName });
            }}
            className="min-h-[44px] flex-1 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] px-4 py-2 text-sm font-black uppercase tracking-wide text-[#052e16] shadow-lg transition-transform hover:brightness-110 active:scale-[0.98] sm:flex-none sm:px-6"
          >
            {mode === 'buy' && cost !== undefined
              ? `Hire ${roleMeta.label} ($${cost.toLocaleString()})`
              : 'Save Name'}
          </button>
        </div>
      </div>
    </div>
  );
}
