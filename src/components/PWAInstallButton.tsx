import { useState } from 'react';
import { Download, Share2, PlusSquare } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ModalDialog } from './ModalDialog';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await promptInstall();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1 rounded-[8px] border border-[#f5b942]/55 bg-[#f5b942]/15 px-2.5 py-1 text-[11px] font-bold text-[#f5b942] transition-colors hover:bg-[#f5b942]/25"
        aria-label="Install app on your phone"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <ModalDialog
          title={isIOS ? 'Install on iPhone / iPad' : 'Install on Your Phone'}
          onClose={() => setShowGuide(false)}
          actions={[{ label: 'Got It', variant: 'primary', onClick: () => setShowGuide(false) }]}
        >
          {isIOS ? (
            <div className="space-y-3 text-xs leading-relaxed text-[#d3d9eb]">
              <p>Add Pimps &amp; Hoes to your Home Screen to play full-screen and offline:</p>
              <ol className="space-y-2 rounded-[10px] border border-[#2f3447] bg-[#10131c] p-3">
                <li className="flex items-start gap-2">
                  <Share2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
                  <span>
                    1. Open this link in <strong className="text-white">Safari</strong> and tap the{' '}
                    <strong className="text-white">Share</strong> button.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <PlusSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#f5b942]" />
                  <span>
                    2. Scroll down and tap{' '}
                    <strong className="text-white">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="pl-6">
                  3. Tap <strong className="text-white">Add</strong> in the top corner.
                </li>
              </ol>
            </div>
          ) : (
            <div className="space-y-3 text-xs leading-relaxed text-[#d3d9eb]">
              <p>
                Open the published game link directly in <strong className="text-white">Chrome</strong>{' '}
                (Android) or <strong className="text-white">Safari</strong> (iPhone) to install it on
                your home screen:
              </p>
              <ul className="space-y-2 rounded-[10px] border border-[#2f3447] bg-[#10131c] p-3">
                <li>
                  <strong className="text-[#69f0ae]">Android (Chrome):</strong> Tap the{' '}
                  <strong className="text-white">⋮ menu</strong> in the top-right, then tap{' '}
                  <strong className="text-white">Install app</strong> or{' '}
                  <strong className="text-white">Add to Home screen</strong>.
                </li>
                <li>
                  <strong className="text-[#38bdf8]">iPhone (Safari):</strong> Tap{' '}
                  <strong className="text-white">Share</strong>, then tap{' '}
                  <strong className="text-white">Add to Home Screen</strong>.
                </li>
              </ul>
              <p className="text-[11px] text-[#98a0b8]">
                Once installed, it launches full-screen with its own icon and works offline.
              </p>
            </div>
          )}
        </ModalDialog>
      )}
    </>
  );
}
