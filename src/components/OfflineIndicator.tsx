import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-16 z-40 flex justify-center px-3"
    >
      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#f5b942]/50 bg-[#1f2330]/95 px-3 py-1.5 text-[11px] font-bold text-[#f5b942] shadow-lg backdrop-blur-sm">
        <WifiOff className="h-3.5 w-3.5" />
        <span>Offline mode — game still playable</span>
      </div>
    </div>
  );
}
