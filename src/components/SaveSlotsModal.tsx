import { useEffect, useState } from 'react';
import { FolderOpen, Save, Trash2, X } from 'lucide-react';
import { SAVE_SLOT_NUMBERS } from '../game/saveGame';
import type { SavedGameMeta, SaveSlotNumber, SaveSlotsMetaMap } from '../game/saveGame';
import type { GameState } from '../game/types';

interface SaveSlotsModalProps {
  initialTab: 'save' | 'load';
  currentGame: GameState;
  slotMetas: SaveSlotsMetaMap;
  autoSaveMeta?: SavedGameMeta | null;
  onSaveToSlot: (slot: SaveSlotNumber, slotName: string) => void;
  onLoadFromSlot: (slot: SaveSlotNumber) => void;
  onLoadAutoSave?: () => void;
  onDeleteSlot: (slot: SaveSlotNumber) => void;
  onClose: () => void;
}

export function SaveSlotsModal({
  initialTab,
  currentGame,
  slotMetas,
  autoSaveMeta,
  onSaveToSlot,
  onLoadFromSlot,
  onLoadAutoSave,
  onDeleteSlot,
  onClose,
}: SaveSlotsModalProps) {
  const [tab, setTab] = useState<'save' | 'load'>(initialTab);
  const [slotNames, setSlotNames] = useState<Record<SaveSlotNumber, string>>(() => ({
    1: slotMetas[1]?.slotName ?? '',
    2: slotMetas[2]?.slotName ?? '',
    3: slotMetas[3]?.slotName ?? '',
  }));

  useEffect(() => {
    setSlotNames((prev) => ({
      1: slotMetas[1]?.slotName ?? prev[1] ?? '',
      2: slotMetas[2]?.slotName ?? prev[2] ?? '',
      3: slotMetas[3]?.slotName ?? prev[3] ?? '',
    }));
  }, [slotMetas]);

  const activePlayer = currentGame.players[currentGame.turnIndex] ?? currentGame.players[0];
  const humanPlayer = currentGame.players.find((p) => !p.isCpu) ?? currentGame.players[0];
  const humanShort =
    (humanPlayer?.name ?? 'You').replace(/\s*\([^)]*\)\s*$/, '').trim() || 'You';
  const savedCount = SAVE_SLOT_NUMBERS.reduce((acc, s) => acc + (slotMetas[s] ? 1 : 0), 0);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Save and Load Slots"
    >
      <div className="flex max-h-[92vh] w-full max-w-[540px] flex-col overflow-hidden rounded-[16px] border border-[#f5b942]/65 bg-[#161923] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2f3447] bg-[#1b1f2d] px-4 py-3">
          <div>
            <h2 className="font-display text-lg font-black tracking-tight text-white">
              {tab === 'save' ? '💾 Save Game (3 Slots)' : '📂 Load Saved Game (3 Slots)'}
            </h2>
            <p className="text-[11px] font-semibold text-[#98a0b8]">
              {tab === 'save'
                ? `Current: Round ${currentGame.round} · Turn ${currentGame.turn} · ${activePlayer?.name ?? 'Player'}`
                : `${savedCount} of 3 slots saved on this device`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Save Slots"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#2f3447] bg-[#1f2330] text-[#f3f5fa] hover:border-[#f5b942]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid shrink-0 grid-cols-2 gap-2 border-b border-[#2f3447] bg-[#12151e] px-4 py-2.5">
          <button
            type="button"
            onClick={() => setTab('save')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border text-xs font-black uppercase tracking-wide transition-colors ${
              tab === 'save'
                ? 'border-[#f5b942] bg-[#f5b942]/20 text-[#fde047]'
                : 'border-[#2f3447] bg-[#191d2b] text-[#98a0b8] hover:text-white'
            }`}
          >
            <Save className="h-4 w-4" />
            <span>Save to Slot</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('load')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border text-xs font-black uppercase tracking-wide transition-colors ${
              tab === 'load'
                ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#7dd3fc]'
                : 'border-[#2f3447] bg-[#191d2b] text-[#98a0b8] hover:text-white'
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            <span>Load Slot ({savedCount})</span>
          </button>
        </div>

        {/* Slots List */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
          {tab === 'load' && autoSaveMeta && !SAVE_SLOT_NUMBERS.some((s) => slotMetas[s]?.isAutoSave) && (
            <div className="rounded-xl border border-[#eab308]/60 bg-gradient-to-r from-[#2a220e] via-[#1c1a17] to-[#141724] p-3 shadow-md">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#eab308] px-2 py-0.5 font-mono text-[10px] font-black uppercase text-[#111]">
                      ⚡ Turn Auto-Save
                    </span>
                    <span className="truncate text-sm font-black text-[#fef08a]">
                      {autoSaveMeta.slotName || `Auto-Save · Rd ${autoSaveMeta.round}`}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#cbd5e1]">
                    <span className="font-mono font-bold text-[#fde047]">
                      Round {autoSaveMeta.round} · Turn {autoSaveMeta.turn}
                    </span>
                    <span>·</span>
                    <span className="truncate">{autoSaveMeta.activePlayerName}&apos;s turn</span>
                    <span>·</span>
                    <span>{autoSaveMeta.deckCount} cards left</span>
                    <span>·</span>
                    <span className="text-[#a1a1aa]">{autoSaveMeta.dateStr}</span>
                  </div>
                </div>
              </div>
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (onLoadAutoSave) {
                      onLoadAutoSave();
                    }
                  }}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#f59e0b] to-[#eab308] px-4 text-xs font-black uppercase tracking-wide text-[#111] shadow transition-all hover:brightness-110 active:scale-[0.98]"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Resume Auto-Saved Game</span>
                </button>
              </div>
            </div>
          )}

          {SAVE_SLOT_NUMBERS.map((slot) => {
            const meta = slotMetas[slot];
            const placeholderName =
              humanShort.toLowerCase() !== 'you'
                ? `${humanShort} · Rd ${currentGame.round}`
                : `Slot ${slot} · Rd ${currentGame.round}`;

            return (
              <div
                key={slot}
                className={`rounded-xl border p-3 transition-colors ${
                  meta
                    ? 'border-[#f5b942]/45 bg-[#111521]'
                    : 'border-[#2f3447] bg-[#0e111a]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-black uppercase text-[#111] ${
                          meta?.isAutoSave ? 'bg-[#eab308]' : 'bg-[#f5b942]'
                        }`}
                      >
                        Slot {slot}
                      </span>
                      {meta?.isAutoSave && (
                        <span className="rounded-md border border-[#eab308]/70 bg-[#eab308]/20 px-1.5 py-0.5 font-mono text-[10px] font-black uppercase text-[#fde047]">
                          ⚡ Auto-Save
                        </span>
                      )}
                      {meta ? (
                        <span className="truncate text-sm font-black text-white">
                          {meta.slotName}
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-[#64748b]">
                          Empty Slot
                        </span>
                      )}
                    </div>

                    {meta ? (
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#cbd5e1]">
                        <span className="font-mono font-bold text-[#fde047]">
                          Round {meta.round} · Turn {meta.turn}
                        </span>
                        <span>·</span>
                        <span className="truncate">{meta.activePlayerName}&apos;s turn</span>
                        <span>·</span>
                        <span>{meta.deckCount} cards left</span>
                        <span>·</span>
                        <span className="text-[#94a3b8]">{meta.dateStr}</span>
                      </div>
                    ) : (
                      <div className="mt-1 text-[11px] text-[#64748b]">
                        No saved game stored in Slot {slot} yet.
                      </div>
                    )}
                  </div>

                  {meta && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSlot(slot);
                        setSlotNames((prev) => ({ ...prev, [slot]: '' }));
                      }}
                      title={`Clear Slot ${slot}`}
                      aria-label={`Clear Slot ${slot}`}
                      className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-[9px] border border-[#ef4444]/40 bg-[#2a1216] text-[#fca5a5] hover:border-[#ef4444] hover:bg-[#3f161d]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {tab === 'save' ? (
                  <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      maxLength={32}
                      value={slotNames[slot]}
                      onChange={(e) =>
                        setSlotNames((prev) => ({ ...prev, [slot]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          onSaveToSlot(slot, slotNames[slot]);
                        }
                      }}
                      placeholder={`Name Slot ${slot} (e.g. ${placeholderName})`}
                      className="min-h-[44px] flex-1 rounded-[10px] border border-[#2f3447] bg-[#181c29] px-3 text-xs font-bold text-white placeholder-[#64748b] focus:border-[#f5b942] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => onSaveToSlot(slot, slotNames[slot])}
                      className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[10px] px-4 text-xs font-black uppercase tracking-wide transition-all active:scale-[0.98] ${
                        meta
                          ? 'border border-[#f5b942] bg-[#3b2c12] text-[#fde047] hover:bg-[#4d3917]'
                          : 'bg-[#2ecc71] text-[#091810] hover:brightness-110'
                      }`}
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{meta ? `Overwrite Slot ${slot}` : `Save to Slot ${slot}`}</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-2.5">
                    <button
                      type="button"
                      disabled={!meta}
                      onClick={() => onLoadFromSlot(slot)}
                      className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] px-4 text-xs font-black uppercase tracking-wide transition-all active:scale-[0.98] ${
                        meta
                          ? 'bg-[#38bdf8] text-[#081523] hover:brightness-110'
                          : 'cursor-not-allowed border border-[#2f3447] bg-[#171b27] text-[#64748b]'
                      }`}
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>{meta ? `Load "${meta.slotName}"` : `Slot ${slot} Empty`}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#2f3447] bg-[#1b1f2d] px-4 py-3">
          <span className="text-[11px] font-semibold text-[#94a3b8]">
            Auto-save uses an open slot; manual saves stay locked until overwritten.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[10px] border border-[#2f3447] bg-[#242938] px-4 py-2 text-xs font-extrabold text-white hover:border-[#f5b942]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
