import { useCallback, useEffect, useState } from 'react';

export type NotificationStatus = 'unsupported' | 'default' | 'granted' | 'denied';

function readPermission(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission as NotificationStatus;
}

export function useTurnNotifications(isMyTurn: boolean, roomName?: string | null) {
  const [permission, setPermission] = useState<NotificationStatus>(() => readPermission());

  useEffect(() => {
    const sync = () => setPermission(readPermission());
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('focus', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('focus', sync);
    };
  }, []);

  // Update browser tab title cleanly when waiting or when it's your turn
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isMyTurn) {
      document.title = roomName
        ? `🔔 YOUR TURN! · ${roomName} — Pimps & Hoes`
        : '🔔 YOUR TURN! — Pimps & Hoes';
    } else {
      document.title = roomName ? `${roomName} — Pimps & Hoes` : 'Pimps & Hoes';
    }
    return () => {
      document.title = 'Pimps & Hoes';
    };
  }, [isMyTurn, roomName]);

  const requestPermission = useCallback(async (): Promise<NotificationStatus> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      const next = result as NotificationStatus;
      setPermission(next);
      return next;
    } catch {
      const cur = readPermission();
      setPermission(cur);
      return cur;
    }
  }, []);

  const sendNotification = useCallback(
    async (opts: { title: string; body: string; tag?: string }) => {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;

      const options: NotificationOptions = {
        body: opts.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: opts.tag || 'pimps-and-hoes-turn',
        renotify: true,
      } as NotificationOptions;

      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          if (reg && typeof reg.showNotification === 'function') {
            await reg.showNotification(opts.title, options);
            return;
          }
        }
      } catch {
        // Fallback to window Notification below
      }

      try {
        new Notification(opts.title, options);
      } catch {
        // Ignore if browser restricts direct Notification constructor
      }
    },
    [],
  );

  return {
    permission,
    requestPermission,
    sendNotification,
  };
}
