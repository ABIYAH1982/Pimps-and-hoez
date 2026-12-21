import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageSquare,
  PlusSquare,
  Share2,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ModalDialog } from './ModalDialog';

interface PWAInstallButtonProps {
  modalZIndexClass?: string;
}

export function PWAInstallButton({ modalZIndexClass = 'z-40' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isEmbedded, directUrl, promptInstall } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable && !isEmbedded) {
      await promptInstall();
      return;
    }
    setCopied(false);
    setShowGuide(true);
  };

  const handleCopyDirectUrl = async () => {
    try {
      await navigator.clipboard.writeText(directUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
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
          zIndexClass={modalZIndexClass}
          title={
            isEmbedded
              ? 'Open Direct Link to Install'
              : isIOS
                ? 'Install on iPhone / iPad'
                : 'Install on Your Phone'
          }
          onClose={() => setShowGuide(false)}
          actions={[{ label: 'Got It', variant: 'primary', onClick: () => setShowGuide(false) }]}
        >
          {isEmbedded ? (
            <div className="space-y-3 text-xs leading-relaxed text-[#d3d9eb]">
              <p>
                You are viewing this inside an <strong className="text-white">ai.studio</strong>{' '}
                wrapper frame, so Chrome says{' '}
                <strong className="text-[#fca5a5]">&ldquo;This app cannot be installed.&rdquo;</strong>
              </p>
              <p>
                Open the <strong className="text-white">direct app link</strong> below in a full
                browser tab first—then tap <strong className="text-white">Install App</strong> or
                Chrome&apos;s <strong className="text-white">⋮ → Add to Home screen → Install</strong>:
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <a
                  href={directUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#f59e0b] to-[#fde047] px-3 py-2 text-xs font-extrabold text-[#111] shadow-sm transition hover:brightness-105"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Open Direct Installable Link</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyDirectUrl}
                  className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[10px] border border-[#2f3447] bg-[#10131c] px-3 py-1.5 text-xs font-bold text-[#e5e9f5] transition hover:border-[#f5b942]/50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#69f0ae]" />
                      <span className="text-[#69f0ae]">Direct Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Direct App Link</span>
                    </>
                  )}
                </button>
              </div>
              <p className="break-all rounded-[8px] border border-[#262b3d] bg-[#0b0e15] px-2.5 py-1.5 font-mono text-[10px] text-[#98a0b8]">
                {directUrl}
              </p>
            </div>
          ) : isIOS ? (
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

export function ShareAppButton({ modalZIndexClass = 'z-40' }: PWAInstallButtonProps) {
  const { directUrl } = usePWAInstall();
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareText = `Tap this link to open and install Pimps & Hoes on your phone:`;
  const smsHref = `sms:?&body=${encodeURIComponent(`${shareText} ${directUrl}`)}`;

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Pimps & Hoes — Custom Board Edition',
          text: shareText,
          url: directUrl,
        });
        return;
      } catch (err) {
        // If the user cancelled the native share sheet, don't pop the fallback modal
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }
    setCopied(false);
    setShowShareModal(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(directUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1 rounded-[8px] border border-[#38bdf8]/55 bg-[#38bdf8]/15 px-2.5 py-1 text-[11px] font-bold text-[#7dd3fc] transition-colors hover:bg-[#38bdf8]/25"
        aria-label="Text or share installable app link"
      >
        <Share2 className="h-3.5 w-3.5" />
        <span>Text Link</span>
      </button>

      {showShareModal && (
        <ModalDialog
          zIndexClass={modalZIndexClass}
          title="Text Installable App Link"
          onClose={() => setShowShareModal(false)}
          actions={[{ label: 'Close', variant: 'secondary', onClick: () => setShowShareModal(false) }]}
        >
          <div className="space-y-3 text-xs leading-relaxed text-[#d3d9eb]">
            <p>
              Send this <strong className="text-white">direct app link</strong> (not the{' '}
              <span className="text-[#98a0b8]">ai.studio</span> wrapper) so when she taps it, she
              can install <strong className="text-white">Pimps &amp; Hoes</strong> straight to her
              Home Screen:
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={smsHref}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#38bdf8] to-[#69f0ae] px-3 py-2 text-xs font-extrabold text-[#0b0e15] shadow-sm transition hover:brightness-105"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Open in Text Messages</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[10px] border border-[#2f3447] bg-[#10131c] px-3 py-1.5 text-xs font-bold text-[#e5e9f5] transition hover:border-[#38bdf8]/50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#69f0ae]" />
                    <span className="text-[#69f0ae]">Direct Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Direct App Link</span>
                  </>
                )}
              </button>
            </div>
            <p className="break-all rounded-[8px] border border-[#262b3d] bg-[#0b0e15] px-2.5 py-1.5 font-mono text-[10px] text-[#98a0b8]">
              {directUrl}
            </p>
          </div>
        </ModalDialog>
      )}
    </>
  );
}
