import type { ReactNode } from 'react';
import type { ModalAction } from '../game/types';

interface ModalDialogProps {
  title: string;
  description?: string;
  children?: ReactNode;
  actions: ModalAction[];
  onClose?: () => void;
  zIndexClass?: string;
}

const VARIANT_CLASSES: Record<NonNullable<ModalAction['variant']>, string> = {
  primary: 'bg-amber-400 text-slate-950 hover:bg-amber-300',
  secondary: 'border border-slate-700 bg-[#1b2130] text-slate-100 hover:border-slate-500',
  danger: 'bg-rose-600 text-white hover:bg-rose-500',
  success: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
};

export function ModalDialog({
  title,
  description,
  children,
  actions,
  onClose,
  zIndexClass = 'z-40',
}: ModalDialogProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-modal-title"
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs`}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#141926] p-5 shadow-2xl">
        <h2 id="game-modal-title" className="font-display text-lg font-bold text-white">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{description}</p>
        )}
        {children && <div className="mt-3 text-sm text-slate-200">{children}</div>}
        <div className="mt-5 flex flex-col gap-2">
          {actions.map((action, idx) => (
            <button
              key={`${action.label}-${idx}`}
              type="button"
              onClick={action.onClick}
              className={`w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                VARIANT_CLASSES[action.variant ?? 'primary']
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
