import { useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import {
  CAR_ORNAMENT_CATALOG,
  CAR_PAINT_CATALOG,
  CAR_RIM_CATALOG,
  CAR_RIM_COLORS,
  CAR_SECONDARY_COLORS,
  CAR_STRIPE_CATALOG,
  CAR_TINT_CATALOG,
  CAR_TRIM_CATALOG,
  CAR_UNDERGLOW_COLORS,
  createDefaultCarCustomization,
} from '../game/customization';
import type { CarCustomization } from '../game/customization';
import { GAME_CONFIG } from '../game/config';
import { CREW_THEME_META } from '../game/pieceArt';
import { sfx } from '../game/sound';
import type { CrewTheme } from '../game/types';
import { PIMP_MOBILE_STYLES, PimpMobileCar } from './PimpMobileCar';

type CarTabKey = 'paint' | 'rims' | 'tint' | 'extras' | 'plate';

const PLATE_PRESETS = [
  'BIGPIMP',
  '24KGOLD',
  'QUEEN1',
  'CASHVIP',
  'KINGPIN',
  'LOWRDR',
  'TOPBOSS',
  'MONEY',
];

interface CarCustomizerModalProps {
  mode: 'buy' | 'edit';
  crewTheme: CrewTheme;
  initialCustom?: CarCustomization;
  onConfirm: (carCustom: CarCustomization) => void;
  onCancel: () => void;
}

export function CarCustomizerModal({
  mode,
  crewTheme,
  initialCustom,
  onConfirm,
  onCancel,
}: CarCustomizerModalProps) {
  const [tab, setTab] = useState<CarTabKey>('paint');
  const [carCustom, setCarCustom] = useState<CarCustomization>(() =>
    initialCustom ? { ...initialCustom } : createDefaultCarCustomization(crewTheme),
  );

  const baseStyle = PIMP_MOBILE_STYLES[crewTheme] ?? PIMP_MOBILE_STYLES.North;
  const themeMeta = CREW_THEME_META[crewTheme];

  const handleRandomRide = () => {
    sfx.upgrade();
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setCarCustom({
      carName: carCustom.carName || '',
      plateText: pick(PLATE_PRESETS),
      paintId: pick(CAR_PAINT_CATALOG).id,
      stripeId: pick(CAR_STRIPE_CATALOG).id,
      secondaryColor: pick(CAR_SECONDARY_COLORS).hex,
      rimStyleId: pick(CAR_RIM_CATALOG).id,
      rimColorId: pick(CAR_RIM_COLORS).id,
      tintId: pick(CAR_TINT_CATALOG).id,
      trimId: pick(CAR_TRIM_CATALOG).id,
      ornamentId: pick(CAR_ORNAMENT_CATALOG).id,
      underglowColor: pick(CAR_UNDERGLOW_COLORS).hex,
    });
  };

  const tabs: Array<{ id: CarTabKey; label: string }> = [
    { id: 'paint', label: 'Paint & Stripes' },
    { id: 'rims', label: 'Rims (10)' },
    { id: 'tint', label: 'Tint & Trim' },
    { id: 'extras', label: 'Hood & Glow' },
    { id: 'plate', label: 'Name & Plate' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-2.5 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Customize Pimp Mobile"
    >
      <div className="flex max-h-[94vh] w-full max-w-[660px] flex-col overflow-hidden rounded-[18px] border-2 border-[#38bdf8]/75 bg-[#121622] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2f3447] bg-[#181e2d] px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="rounded px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white"
                style={{ backgroundColor: themeMeta.borderHex }}
              >
                {themeMeta.shortLabel} Garage
              </span>
              <span className="font-mono text-[10.5px] font-bold text-[#7dd3fc]">
                {baseStyle.modelName}
              </span>
            </div>
            <h2 className="mt-1 font-display text-lg font-black leading-tight text-white">
              {mode === 'buy' ? 'Build Your Custom Pimp Mobile' : 'Customize Your Ride'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close car customizer"
            className="rounded-[9px] border border-[#2f3447] bg-[#1f2330] p-2 text-[#f3f5fa] hover:border-[#38bdf8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Showroom Turntable */}
        <div className="relative flex shrink-0 flex-col items-center justify-center border-b border-[#2f3447] bg-gradient-to-b from-[#0b1524] via-[#111927] to-[#080b12] px-4 pb-3 pt-4">
          <button
            type="button"
            onClick={handleRandomRide}
            className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-[#38bdf8]/65 bg-[#112639] px-2.5 py-1.5 text-[11px] font-black text-[#7dd3fc] shadow hover:bg-[#193852] active:scale-[0.97]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Randomize</span>
          </button>

          <PimpMobileCar theme={crewTheme} custom={carCustom} className="h-24 w-auto sm:h-28" />

          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2">
            <span className="font-display text-sm font-black text-[#fde047]">
              {carCustom.carName?.trim() || baseStyle.modelName}
            </span>
            {carCustom.plateText?.trim() && (
              <span className="rounded border border-[#fbbf24] bg-[#fef9c3] px-2 py-0.5 font-mono text-[10px] font-black text-[#0f172a]">
                {carCustom.plateText.trim().toUpperCase()}
              </span>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#2f3447] bg-[#161b28] px-3 py-2">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  sfx.draw();
                  setTab(t.id);
                }}
                className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-extrabold transition-colors ${
                  active
                    ? 'border-[#38bdf8] bg-[#38bdf8] text-[#081523]'
                    : 'border-[#2f3447] bg-[#1f2433] text-[#cbd5e1] hover:border-[#4b5370]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3.5">
          {tab === 'paint' && (
            <>
              <div>
                <div className="mb-2 text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  Paint Job &amp; Finish
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {CAR_PAINT_CATALOG.map((p) => {
                    const selected = carCustom.paintId === p.id;
                    const swatchColor = p.bodyMid || baseStyle.bodyMid;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          sfx.draw();
                          setCarCustom((prev) => ({ ...prev, paintId: p.id }));
                        }}
                        className={`flex min-h-[50px] items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all active:scale-[0.98] ${
                          selected
                            ? 'border-[#38bdf8] bg-[#38bdf8]/18 text-white'
                            : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1] hover:border-[#4b5370]'
                        }`}
                      >
                        <span
                          className="h-6 w-6 shrink-0 rounded-full border border-white/40 shadow"
                          style={{
                            background: `linear-gradient(135deg, ${p.bodyTop || baseStyle.bodyTop}, ${swatchColor})`,
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-extrabold">{p.label}</div>
                          <div className="text-[10px] font-bold text-[#98a0b8]">{p.finish}</div>
                        </div>
                        {selected && <Check className="h-4 w-4 shrink-0 text-[#7dd3fc]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  Racing Stripes &amp; Graphics
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {CAR_STRIPE_CATALOG.map((st) => {
                    const selected = carCustom.stripeId === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          sfx.draw();
                          setCarCustom((prev) => ({ ...prev, stripeId: st.id }));
                        }}
                        className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all active:scale-[0.98] ${
                          selected
                            ? 'border-[#38bdf8] bg-[#38bdf8]/18 text-white'
                            : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1]'
                        }`}
                      >
                        <span className="text-lg">{st.icon}</span>
                        <span className="flex-1 truncate text-xs font-extrabold">{st.label}</span>
                      </button>
                    );
                  })}
                </div>

                {carCustom.stripeId !== 'none' && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {CAR_SECONDARY_COLORS.map((c) => {
                      const active = carCustom.secondaryColor.toLowerCase() === c.hex.toLowerCase();
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            sfx.draw();
                            setCarCustom((prev) => ({ ...prev, secondaryColor: c.hex }));
                          }}
                          className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-bold ${
                            active
                              ? 'border-[#38bdf8] bg-[#122638] text-[#7dd3fc]'
                              : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1]'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/40"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'rims' && (
            <>
              <div>
                <div className="mb-2 text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  10 Custom Rim Styles
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {CAR_RIM_CATALOG.map((rim) => {
                    const selected = carCustom.rimStyleId === rim.id;
                    return (
                      <button
                        key={rim.id}
                        type="button"
                        onClick={() => {
                          sfx.draw();
                          setCarCustom((prev) => ({ ...prev, rimStyleId: rim.id }));
                        }}
                        className={`flex min-h-[52px] items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all active:scale-[0.98] ${
                          selected
                            ? 'border-[#38bdf8] bg-[#38bdf8]/18 text-white'
                            : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1] hover:border-[#4b5370]'
                        }`}
                      >
                        <span className="text-lg">{rim.icon}</span>
                        <span className="flex-1 truncate text-xs font-extrabold">{rim.label}</span>
                        {selected && <Check className="h-4 w-4 shrink-0 text-[#7dd3fc]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  Rim Metallic / Candy Color
                </div>
                <div className="flex flex-wrap gap-2">
                  {CAR_RIM_COLORS.map((rc) => {
                    const active = carCustom.rimColorId === rc.id;
                    return (
                      <button
                        key={rc.id}
                        type="button"
                        onClick={() => {
                          sfx.draw();
                          setCarCustom((prev) => ({ ...prev, rimColorId: rc.id }));
                        }}
                        className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold ${
                          active
                            ? 'border-[#38bdf8] bg-[#122638] text-[#7dd3fc]'
                            : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white/40"
                          style={{ backgroundColor: rc.hex }}
                        />
                        <span>{rc.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'tint' && (
            <>
              <div>
                <div className="mb-2 text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  Window Tint Level &amp; Shade
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {CAR_TINT_CATALOG.map((t) => {
                    const selected = carCustom.tintId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          sfx.draw();
                          setCarCustom((prev) => ({ ...prev, tintId: t.id }));
                        }}
                        className={`flex min-h-[52px] items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all ${
                          selected
                            ? 'border-[#38bdf8] bg-[#38bdf8]/18 text-white'
                            : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1]'
                        }`}
                      >
                        <span
                          className="h-6 w-6 shrink-0 rounded border border-white/30"
                          style={{
                            background: `linear-gradient(135deg, ${t.topColor}, ${t.midColor})`,
                            opacity: Math.max(0.45, t.opacity),
                          }}
                        />
                        <span className="truncate text-xs font-extrabold">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  Bumpers &amp; Body Trim Finish
                </div>
                <div className="flex flex-wrap gap-2">
                  {CAR_TRIM_CATALOG.map((tr) => {
                    const active = carCustom.trimId === tr.id;
                    return (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => {
                          sfx.draw();
                          setCarCustom((prev) => ({ ...prev, trimId: tr.id }));
                        }}
                        className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-3 text-xs font-extrabold ${
                          active
                            ? 'border-[#38bdf8] bg-[#122638] text-[#7dd3fc]'
                            : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white/40"
                          style={{ backgroundColor: tr.hex }}
                        />
                        <span>{tr.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'extras' && (
            <>
              <div>
                <div className="mb-2 text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  Hood Ornament
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {CAR_ORNAMENT_CATALOG.map((o) => {
                    const selected = carCustom.ornamentId === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => {
                          sfx.draw();
                          setCarCustom((prev) => ({ ...prev, ornamentId: o.id }));
                        }}
                        className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all ${
                          selected
                            ? 'border-[#38bdf8] bg-[#38bdf8]/18 text-white'
                            : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1]'
                        }`}
                      >
                        <span className="text-lg">{o.icon}</span>
                        <span className="flex-1 truncate text-xs font-extrabold">{o.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  Neon Underglow
                </div>
                <div className="flex flex-wrap gap-2">
                  {CAR_UNDERGLOW_COLORS.map((u) => {
                    const active = carCustom.underglowColor === u.hex;
                    const swatch =
                      u.hex === 'faction'
                        ? baseStyle.accentHex
                        : u.hex === 'none'
                          ? '#1e293b'
                          : u.hex;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          sfx.draw();
                          setCarCustom((prev) => ({ ...prev, underglowColor: u.hex }));
                        }}
                        className={`flex min-h-[40px] items-center gap-2 rounded-xl border px-3 text-xs font-extrabold ${
                          active
                            ? 'border-[#38bdf8] bg-[#122638] text-[#7dd3fc]'
                            : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white/40"
                          style={{
                            backgroundColor: swatch,
                            boxShadow: u.hex !== 'none' ? `0 0 8px ${swatch}` : undefined,
                          }}
                        />
                        <span>{u.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'plate' && (
            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  Custom Car Name
                </label>
                <input
                  type="text"
                  maxLength={28}
                  value={carCustom.carName ?? ''}
                  onChange={(e) => setCarCustom((prev) => ({ ...prev, carName: e.target.value }))}
                  placeholder={baseStyle.modelName}
                  className="min-h-[44px] w-full rounded-xl border border-[#2f3447] bg-[#0e121c] px-3.5 text-sm font-bold text-white placeholder-[#64748b] focus:border-[#38bdf8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-black uppercase tracking-wide text-[#7dd3fc]">
                  Vanity License Plate (Max 8 Characters)
                </label>
                <input
                  type="text"
                  maxLength={8}
                  value={carCustom.plateText ?? ''}
                  onChange={(e) =>
                    setCarCustom((prev) => ({ ...prev, plateText: e.target.value.toUpperCase() }))
                  }
                  placeholder="BIGPIMP"
                  className="min-h-[44px] w-full rounded-xl border border-[#2f3447] bg-[#0e121c] px-3.5 font-mono text-sm font-black uppercase tracking-widest text-[#fde047] placeholder-[#64748b] focus:border-[#38bdf8] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PLATE_PRESETS.map((pl) => (
                    <button
                      key={pl}
                      type="button"
                      onClick={() => {
                        sfx.draw();
                        setCarCustom((prev) => ({ ...prev, plateText: pl }));
                      }}
                      className={`min-h-[36px] rounded-lg border px-2.5 font-mono text-[11px] font-black ${
                        carCustom.plateText?.toUpperCase() === pl
                          ? 'border-[#f5b942] bg-[#f5b942]/20 text-[#fde047]'
                          : 'border-[#2f3447] bg-[#1a1f2d] text-[#cbd5e1]'
                      }`}
                    >
                      {pl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#2f3447] bg-[#181e2d] px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-[#2f3447] bg-[#242938] px-4 py-2 text-xs font-extrabold text-white hover:border-[#38bdf8]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(carCustom)}
            className="min-h-[44px] flex-1 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#0284c7] px-4 py-2 text-sm font-black uppercase tracking-wide text-[#041423] shadow-lg transition-transform hover:brightness-110 active:scale-[0.98] sm:flex-none sm:px-6"
          >
            {mode === 'buy'
              ? `Buy Custom Ride ($${GAME_CONFIG.CAR_BUY_COST.toLocaleString()})`
              : 'Save Custom Ride'}
          </button>
        </div>
      </div>
    </div>
  );
}
