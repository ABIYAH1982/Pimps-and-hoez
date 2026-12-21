import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Bell,
  BellRing,
  Check,
  Copy,
  Crown,
  LogIn,
  LogOut,
  MessageSquare,
  Play,
  Plus,
  Share2,
  Trash2,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { COORDS, SIDE_ACCENT, SIDES, START_SQUARE } from '../game/config';
import { CREW_THEMES, CREW_THEME_META, getPieceArtwork } from '../game/pieceArt';
import {
  buildInviteUrl,
  createOnlineRoom,
  deleteOnlineRoom,
  fetchOnlineRoomOnce,
  hostStartOnlineMatch,
  hostUpdateLobbyConfig,
  joinOnlineRoom,
  leaveOnlineRoom,
  normalizeRoomCode,
  updateMyLobbySeat,
  type OnlineGameRoom,
} from '../game/multiplayer';
import type { CrewTheme, Side } from '../game/types';
import { sfx } from '../game/sound';
import { signInWithGoogle, signOutUser } from '../firebase';
import type { NotificationStatus } from '../hooks/useTurnNotifications';

interface OnlineMultiplayerModalProps {
  user: User | null;
  authReady: boolean;
  myRooms: OnlineGameRoom[];
  activeRoom: OnlineGameRoom | null;
  pendingInviteCode: string | null;
  notificationPermission: NotificationStatus;
  onRequestNotifications: () => Promise<NotificationStatus>;
  onSelectRoom: (room: OnlineGameRoom) => void;
  onClearInviteCode: () => void;
  onStartDraft: (room: OnlineGameRoom) => void;
  onClose: () => void;
  onToast: (msg: string, tone?: 'success' | 'info') => void;
}

function formatTimeAgo(atMs?: number): string {
  if (!atMs) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - atMs) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function OnlineMultiplayerModal({
  user,
  authReady,
  myRooms,
  activeRoom,
  pendingInviteCode,
  notificationPermission,
  onRequestNotifications,
  onSelectRoom,
  onClearInviteCode,
  onStartDraft,
  onClose,
  onToast,
}: OnlineMultiplayerModalProps) {
  const [tab, setTab] = useState<'games' | 'host' | 'join'>(() =>
    pendingInviteCode ? 'join' : 'host',
  );
  const [roomNameInput, setRoomNameInput] = useState('');
  const [playerNameInput, setPlayerNameInput] = useState(
    () => user?.displayName?.split(' ')[0] || '',
  );
  const [maxPlayers, setMaxPlayers] = useState<number>(2);
  const [fillWithAi, setFillWithAi] = useState<boolean>(false);
  const [joinCodeInput, setJoinCodeInput] = useState(pendingInviteCode || '');
  const [invitePreview, setInvitePreview] = useState<OnlineGameRoom | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [editingName, setEditingName] = useState('');

  useEffect(() => {
    if (user && !playerNameInput) {
      setPlayerNameInput(user.displayName?.split(' ')[0] || user.email?.split('@')[0] || 'Player');
    }
  }, [user, playerNameInput]);

  useEffect(() => {
    if (pendingInviteCode) {
      setJoinCodeInput(pendingInviteCode);
      setTab('join');
    }
  }, [pendingInviteCode]);

  // Fetch invite preview whenever signed in & viewing a valid 4+ char code
  useEffect(() => {
    const clean = normalizeRoomCode(joinCodeInput);
    if (!user || clean.length < 4 || activeRoom) {
      setInvitePreview(null);
      return;
    }
    let cancelled = false;
    fetchOnlineRoomOnce(clean)
      .then((room) => {
        if (!cancelled) setInvitePreview(room);
      })
      .catch(() => {
        if (!cancelled) setInvitePreview(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user, joinCodeInput, activeRoom]);

  const mySeat = useMemo(
    () =>
      activeRoom && user
        ? activeRoom.seats.find((s) => s.uid === user.uid && !s.isCpu) ?? null
        : null,
    [activeRoom, user],
  );

  useEffect(() => {
    if (mySeat) {
      setEditingName(mySeat.displayName);
    }
  }, [mySeat]);

  const isHost = Boolean(activeRoom && user && activeRoom.hostUid === user.uid);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      sfx.gain();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (!/popup-closed-by-user/i.test(msg)) {
        setErrorMsg(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCreateRoom = async () => {
    if (!user) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const created = await createOnlineRoom({
        user,
        roomName:
          roomNameInput.trim() ||
          `${(playerNameInput.trim() || user.displayName?.split(' ')[0] || 'My').slice(0, 20)} Night Game`,
        maxPlayers,
        fillWithAi,
        hostDisplayName: playerNameInput.trim() || undefined,
      });
      sfx.upgrade();
      onSelectRoom(created);
      onToast(`Room "${created.name}" created! Send the invite link to play together.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not create online game.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (codeOverride?: string) => {
    if (!user) return;
    const clean = normalizeRoomCode(codeOverride ?? joinCodeInput);
    if (clean.length < 4) {
      setErrorMsg('Enter the 6-character Game Code from your invite.');
      return;
    }
    setErrorMsg(null);
    setBusy(true);
    try {
      const joined = await joinOnlineRoom(
        clean,
        user,
        playerNameInput.trim() || undefined,
      );
      sfx.jobHooray();
      onClearInviteCode();
      onSelectRoom(joined);
      onToast(`Joined "${joined.name}"!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not join that game.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyInvite = async (room: OnlineGameRoom) => {
    const url = buildInviteUrl(room.roomId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(true);
      sfx.gain();
      onToast('Invite link copied! Text it to your wife or friends.');
      window.setTimeout(() => setCopiedCode(false), 2400);
    } catch {
      onToast(`Share code: ${room.roomId}`, 'info');
    }
  };

  const handleNativeShare = async (room: OnlineGameRoom) => {
    const url = buildInviteUrl(room.roomId);
    const text = `Join my Pimps & Hoes game "${room.name}"! Tap the link or enter code ${room.roomId}:`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Pimps & Hoes · ${room.name}`,
          text,
          url,
        });
        return;
      } catch {
        // User cancelled or share unsupported -> fallback to copy
      }
    }
    await handleCopyInvite(room);
  };

  const handlePickCrew = async (crew: CrewTheme) => {
    if (!activeRoom || !user) return;
    setErrorMsg(null);
    try {
      sfx.draw();
      await updateMyLobbySeat(activeRoom.roomId, user, { crewTheme: crew });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not claim crew.');
    }
  };

  const handlePickSide = async (side: Side) => {
    if (!activeRoom || !user) return;
    setErrorMsg(null);
    try {
      sfx.draw();
      await updateMyLobbySeat(activeRoom.roomId, user, {
        side,
        startCoord: START_SQUARE[side].Pimp,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not pick side.');
    }
  };

  const handleSaveName = async () => {
    if (!activeRoom || !user || !editingName.trim()) return;
    try {
      await updateMyLobbySeat(activeRoom.roomId, user, {
        displayName: editingName.trim(),
      });
      onToast('Updated your player name!');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update name.');
    }
  };

  const handleStartMatch = async () => {
    if (!activeRoom || !user) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const started = await hostStartOnlineMatch(activeRoom, user);
      sfx.victory();
      onSelectRoom(started);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not start match.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeaveOrDelete = async () => {
    if (!activeRoom || !user) return;
    setBusy(true);
    try {
      if (isHost) {
        await deleteOnlineRoom(activeRoom.roomId);
        onToast(`Closed "${activeRoom.name}"`, 'info');
      } else {
        await leaveOnlineRoom(activeRoom.roomId, user);
        onToast(`Left "${activeRoom.name}"`, 'info');
      }
      onSelectRoom(null as unknown as OnlineGameRoom);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const smsHref = activeRoom
    ? `sms:?&body=${encodeURIComponent(
        `Join my Pimps & Hoes game "${activeRoom.name}"! Tap here: ${buildInviteUrl(activeRoom.roomId)} (Code: ${activeRoom.roomId})`,
      )}`
    : '#';

  return (
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center bg-black/88 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Online Multiplayer Lobby"
    >
      <div className="flex max-h-[92vh] w-full max-w-[660px] flex-col overflow-hidden rounded-[18px] border-2 border-[#f5b942]/75 bg-[#131723] shadow-[0_24px_70px_rgba(0,0,0,0.9)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2f3447] bg-[#191d2b] px-4 py-3">
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#38bdf8]">
              <Wifi className="h-3.5 w-3.5" />
              <span>Online Multiplayer · Play From Anywhere</span>
            </div>
            <h2 className="font-display text-lg font-extrabold text-white">
              {activeRoom ? activeRoom.name : 'Host, Join, or Resume Match'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={() => void signOutUser()}
                title={`Signed in as ${user.displayName || user.email}`}
                className="inline-flex items-center gap-1 rounded-[8px] border border-[#2f3447] bg-[#1f2330] px-2.5 py-1.5 text-[11px] font-bold text-[#cbd5e1] hover:border-[#ef4444]/60 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close online lobby"
              className="rounded-[8px] border border-[#2f3447] bg-[#1f2330] p-1.5 text-[#f3f5fa] hover:border-[#f5b942]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
          {/* Notification Banner */}
          {notificationPermission !== 'unsupported' && notificationPermission !== 'granted' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f5b942]/45 bg-[#231d10] px-3 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-[#fde68a]">
                <BellRing className="h-4 w-4 shrink-0 text-[#f5b942]" />
                <span>
                  {notificationPermission === 'denied'
                    ? 'Turn notifications are blocked in browser settings. Enable them in Site Settings to get turn alerts.'
                    : 'Enable Turn Alerts so you & your wife get notified when turns finish hours later!'}
                </span>
              </div>
              {notificationPermission !== 'denied' && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await onRequestNotifications();
                    if (res === 'granted') {
                      sfx.jobHooray();
                      onToast('Turn notifications enabled!');
                    }
                  }}
                  className="shrink-0 rounded-lg bg-[#f5b942] px-3 py-1.5 text-[11px] font-black uppercase text-[#111] hover:brightness-110"
                >
                  Enable Alerts
                </button>
              )}
            </div>
          )}

          {notificationPermission === 'granted' && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-950/35 px-3 py-1.5 text-[11px] font-bold text-emerald-300">
              <Bell className="h-3.5 w-3.5 shrink-0" />
              <span>Turn Notifications Active — alerts only fire when you&apos;re away from the app.</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-red-400/60 bg-red-950/60 px-3 py-2 text-xs font-bold text-red-200">
              {errorMsg}
            </div>
          )}

          {/* Auth Gate */}
          {!authReady ? (
            <div className="py-10 text-center text-sm text-[#98a0b8]">Connecting to online server…</div>
          ) : !user ? (
            <div className="rounded-2xl border border-[#2f3447] bg-[#181d2b] p-5 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f5b942]/50 bg-[#251f12] text-[#f5b942]">
                <Users className="h-7 w-7" />
              </div>
              <h3 className="font-display text-lg font-extrabold text-white">
                Sign In to Play Online Together
              </h3>
              <p className="mx-auto mt-1.5 max-w-[420px] text-xs leading-relaxed text-[#98a0b8]">
                Sign in with Google so you and your wife can host named games, join via text invite from anywhere (home Wi-Fi or work), and keep slow 5-hour games alive.
              </p>
              {pendingInviteCode && (
                <div className="mt-3 inline-block rounded-lg border border-[#38bdf8]/50 bg-[#122638] px-3 py-1.5 font-mono text-xs font-black text-[#7dd3fc]">
                  Invite Code Ready: {pendingInviteCode}
                </div>
              )}
              <div className="mt-4">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogleSignIn}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f59e0b] via-[#fde047] to-[#f59e0b] px-6 py-2.5 text-sm font-black uppercase tracking-wide text-[#111] shadow-lg transition-transform hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{busy ? 'Signing in…' : 'Sign In with Google'}</span>
                </button>
              </div>
            </div>
          ) : activeRoom && activeRoom.status === 'lobby' ? (
            /* ==================== ROOM LOBBY VIEW ==================== */
            <div className="space-y-3">
              {/* Invite Share Box */}
              <div className="rounded-2xl border border-[#38bdf8]/50 bg-gradient-to-r from-[#132236] via-[#172033] to-[#1e1830] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-wider text-[#7dd3fc]">
                      Room Code · Send to Wife / Friends
                    </div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="font-mono text-2xl font-black tracking-[0.22em] text-[#fde047]">
                        {activeRoom.roomId}
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10.5px] font-bold text-[#e2e8f0]">
                        {activeRoom.participantUids.length}/{activeRoom.maxPlayers} Joined
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleNativeShare(activeRoom)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#38bdf8] px-3 py-1.5 text-[11px] font-black uppercase text-[#09131d] hover:brightness-110"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Send Invite</span>
                    </button>
                    <a
                      href={smsHref}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#4ade80]/60 bg-emerald-950/80 px-3 py-1.5 text-[11px] font-black uppercase text-emerald-200 hover:bg-emerald-900"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>Text SMS</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyInvite(activeRoom)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#f5b942]/60 bg-[#251f12] px-3 py-1.5 text-[11px] font-black uppercase text-[#fde047] hover:bg-[#342b17]"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedCode ? 'Copied' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Host Settings */}
              {isHost && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2f3447] bg-[#171b28] px-3 py-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-[#cbd5e1]">Seats:</span>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <button
                        key={n}
                        type="button"
                        disabled={n < activeRoom.participantUids.length}
                        onClick={() => void hostUpdateLobbyConfig(activeRoom.roomId, { maxPlayers: n })}
                        className={`rounded-md border px-2 py-1 font-mono text-[11px] font-black ${
                          activeRoom.maxPlayers === n
                            ? 'border-[#f5b942] bg-[#f5b942]/20 text-[#fde047]'
                            : 'border-[#2f3447] bg-[#1f2433] text-[#98a0b8] disabled:opacity-35'
                        }`}
                      >
                        {n}P
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col items-start gap-1 sm:items-end">
                    <label className="flex cursor-pointer items-center gap-2 font-bold text-[#d3d9eb]">
                      <input
                        type="checkbox"
                        checked={activeRoom.fillWithAi}
                        onChange={(e) =>
                          void hostUpdateLobbyConfig(activeRoom.roomId, { fillWithAi: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#f5b942]"
                      />
                      <span>Fill empty seats with AI</span>
                    </label>
                    {activeRoom.fillWithAi && activeRoom.seats.length < activeRoom.maxPlayers && (
                      <span className="text-[10.5px] font-bold text-[#4ade80]">
                        +{activeRoom.maxPlayers - activeRoom.seats.length} AI bot{activeRoom.maxPlayers - activeRoom.seats.length === 1 ? '' : 's'} will join on Start Game!
                      </span>
                    )}
                    {activeRoom.fillWithAi && activeRoom.seats.length >= activeRoom.maxPlayers && (
                      <span className="text-[10.5px] font-bold text-[#fde047]">
                        All {activeRoom.maxPlayers} seats full — pick a higher seat count to add AI bots.
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Seats List */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {Array.from({ length: activeRoom.maxPlayers }).map((_, idx) => {
                  const seat = activeRoom.seats[idx];
                  if (!seat) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="flex items-center justify-between rounded-xl border border-dashed border-[#343b52] bg-[#111520] px-3 py-2.5 text-xs text-[#64748b]"
                      >
                        <span>Seat {idx + 1} · {activeRoom.fillWithAi ? 'Auto-fills with AI on start' : 'Waiting for invitee…'}</span>
                        <span>{activeRoom.fillWithAi ? '🤖' : '⏳'}</span>
                      </div>
                    );
                  }
                  const isMe = seat.uid === user.uid;
                  return (
                    <div
                      key={seat.uid + idx}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${
                        isMe ? 'border-[#f5b942] bg-[#241e12]' : 'border-[#2f3447] bg-[#181d2b]'
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#23293c] text-lg">
                        🎲
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                          <span className="truncate">{seat.displayName}</span>
                          {seat.uid === activeRoom.hostUid && (
                            <Crown className="h-3.5 w-3.5 shrink-0 text-[#f5b942]" />
                          )}
                          {isMe && (
                            <span className="rounded bg-[#38bdf8]/20 px-1.5 py-0.5 font-mono text-[9px] font-black text-[#7dd3fc]">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-[#94a3b8]">
                          Joined · Ready to roll dice
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-center text-[11px] font-semibold text-[#98a0b8]">
                Characters, sides, and turn order are decided after starting the game by rolling the dice.
              </p>

              {/* My Display Name in Lobby */}
              {mySeat && (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#2f3447] bg-[#171b28] p-3">
                  <label className="text-[11px] font-black uppercase tracking-wide text-[#98a0b8]">
                    Your Display Name:
                  </label>
                  <input
                    type="text"
                    maxLength={28}
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="min-w-[140px] flex-1 rounded-lg border border-[#2f3447] bg-[#10131c] px-2.5 py-1.5 text-xs font-bold text-white focus:border-[#f5b942] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSaveName()}
                    className="rounded-lg border border-[#f5b942]/60 bg-[#272013] px-3 py-1.5 text-[11px] font-black text-[#fde047] hover:bg-[#352b18]"
                  >
                    Save
                  </button>
                </div>
              )}

              {/* Lobby Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleLeaveOrDelete()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/50 bg-red-950/50 px-3.5 py-2.5 text-xs font-black uppercase text-red-200 hover:bg-red-900/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{isHost ? 'Cancel Room' : 'Leave Game'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectRoom(null as unknown as OnlineGameRoom)}
                    className="rounded-xl border border-[#2f3447] bg-[#1b2030] px-3.5 py-2.5 text-xs font-bold text-[#cbd5e1] hover:text-white"
                  >
                    Switch Room
                  </button>
                  {isHost ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        onStartDraft(activeRoom);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#4ade80] px-5 py-2.5 text-xs font-black uppercase tracking-wide text-[#07180c] shadow-lg hover:brightness-110 disabled:opacity-50"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Start Game</span>
                    </button>
                  ) : (
                    <div className="rounded-xl border border-[#38bdf8]/40 bg-[#122032] px-4 py-2.5 text-xs font-bold text-[#7dd3fc]">
                      Waiting for {activeRoom.hostName} to start…
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* ==================== HOME TABS: HOST / JOIN / MY GAMES ==================== */
            <div className="space-y-3">
              {/* Sub-tabs */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#2f3447] bg-[#10131c] p-1">
                <button
                  type="button"
                  onClick={() => setTab('host')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-black uppercase transition ${
                    tab === 'host'
                      ? 'bg-[#f5b942] text-[#111]'
                      : 'text-[#98a0b8] hover:text-white'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Host Game</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('join')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-black uppercase transition ${
                    tab === 'join'
                      ? 'bg-[#38bdf8] text-[#09131d]'
                      : 'text-[#98a0b8] hover:text-white'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Join Invite</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('games')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-black uppercase transition ${
                    tab === 'games'
                      ? 'bg-[#4ade80] text-[#07180c]'
                      : 'text-[#98a0b8] hover:text-white'
                  }`}
                >
                  <span>My Games ({myRooms.length})</span>
                </button>
              </div>

              {/* HOST TAB */}
              {tab === 'host' && (
                <div className="space-y-3 rounded-2xl border border-[#2f3447] bg-[#171b28] p-4">
                  <div>
                    <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#f5b942]">
                      Name Your Game
                    </label>
                    <input
                      type="text"
                      maxLength={55}
                      value={roomNameInput}
                      onChange={(e) => setRoomNameInput(e.target.value)}
                      placeholder="e.g. Friday Night Hustle, Us vs The World"
                      className="w-full rounded-xl border border-[#2f3447] bg-[#10131c] px-3 py-2.5 text-sm font-bold text-white placeholder:text-[#55607c] focus:border-[#f5b942] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#cbd5e1]">
                        Your Display Name
                      </label>
                      <input
                        type="text"
                        maxLength={28}
                        value={playerNameInput}
                        onChange={(e) => setPlayerNameInput(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-[#2f3447] bg-[#10131c] px-3 py-2 text-sm font-bold text-white focus:border-[#f5b942] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#cbd5e1]">
                        Total Players (1 to 8)
                      </label>
                      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setMaxPlayers(n)}
                            className={`rounded-xl border py-2 font-mono text-xs font-black ${
                              maxPlayers === n
                                ? 'border-[#f5b942] bg-[#f5b942]/20 text-[#fde047]'
                                : 'border-[#2f3447] bg-[#10131c] text-[#98a0b8]'
                            }`}
                          >
                            {n}P
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#2f3447] bg-[#111520] px-3 py-2.5 text-xs font-bold text-[#d3d9eb]">
                    <input
                      type="checkbox"
                      checked={fillWithAi}
                      onChange={(e) => setFillWithAi(e.target.checked)}
                      className="h-4 w-4 accent-[#f5b942]"
                    />
                    <span>
                      Fill empty seats with AI bots (great for mixing humans &amp; AIs up to 8 players!)
                    </span>
                  </label>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleCreateRoom()}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f59e0b] via-[#fde047] to-[#f59e0b] px-5 py-2.5 text-sm font-black uppercase tracking-wide text-[#111] shadow-lg hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{busy ? 'Creating Room…' : 'Host Game & Invite Players'}</span>
                  </button>
                </div>
              )}

              {/* JOIN INVITE TAB */}
              {tab === 'join' && (
                <div className="space-y-3 rounded-2xl border border-[#2f3447] bg-[#171b28] p-4">
                  <div>
                    <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#38bdf8]">
                      Enter Invite Code
                    </label>
                    <input
                      type="text"
                      maxLength={24}
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                      placeholder="e.g. K7P9M2"
                      className="w-full rounded-xl border border-[#2f3447] bg-[#10131c] px-3 py-2.5 font-mono text-lg font-black uppercase tracking-[0.2em] text-[#fde047] placeholder:tracking-normal placeholder:text-[#55607c] focus:border-[#38bdf8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#cbd5e1]">
                      Your Display Name
                    </label>
                    <input
                      type="text"
                      maxLength={28}
                      value={playerNameInput}
                      onChange={(e) => setPlayerNameInput(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[#2f3447] bg-[#10131c] px-3 py-2 text-sm font-bold text-white focus:border-[#38bdf8] focus:outline-none"
                    />
                  </div>

                  {invitePreview && (
                    <div className="rounded-xl border border-emerald-400/45 bg-emerald-950/35 px-3 py-2.5 text-xs">
                      <div className="font-extrabold text-white">{invitePreview.name}</div>
                      <div className="text-[#a7f3d0]">
                        Host: {invitePreview.hostName} · {invitePreview.participantUids.length}/
                        {invitePreview.maxPlayers} joined ({invitePreview.status})
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={busy || normalizeRoomCode(joinCodeInput).length < 4}
                    onClick={() => void handleJoinRoom()}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#38bdf8] px-5 py-2.5 text-sm font-black uppercase tracking-wide text-[#08131d] shadow-lg hover:brightness-110 active:scale-[0.98] disabled:opacity-45"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>{busy ? 'Joining…' : 'Join Online Game'}</span>
                  </button>
                </div>
              )}

              {/* MY ONLINE GAMES LIST (5-Hour Async Resume!) */}
              {tab === 'games' && (
                <div className="space-y-2">
                  {myRooms.length === 0 ? (
                    <div className="rounded-2xl border border-[#2f3447] bg-[#171b28] px-4 py-6 text-center text-xs text-[#98a0b8]">
                      No online games yet. Host a game and send the invite link to your wife or friends!
                    </div>
                  ) : (
                    myRooms.map((r) => {
                      const isMyTurn = r.status === 'active' && r.turnUid === user.uid;
                      const currentTurnName =
                        r.lastEvent?.nextTurnName ||
                        r.seats.find((s) => s.uid === r.turnUid)?.displayName ||
                        r.hostName;
                      const isRoomHost = r.hostUid === user.uid;
                      return (
                        <div
                          key={r.roomId}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 ${
                            isMyTurn
                              ? 'border-[#22c55e] bg-[#12261c]'
                              : 'border-[#2f3447] bg-[#171b28]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-sm font-extrabold text-white">
                                {r.name}
                              </span>
                              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-black text-[#fde047]">
                                {r.roomId}
                              </span>
                              {isMyTurn && (
                                <span className="rounded-full bg-[#22c55e] px-2 py-0.5 font-mono text-[9.5px] font-black uppercase text-[#07180c]">
                                  YOUR TURN!
                                </span>
                              )}
                              {r.status === 'lobby' && (
                                <span className="rounded-full bg-[#38bdf8]/20 px-2 py-0.5 font-mono text-[9.5px] font-black uppercase text-[#7dd3fc]">
                                  Lobby
                                </span>
                              )}
                              {r.status === 'finished' && (
                                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[9.5px] font-black uppercase text-amber-200">
                                  Finished
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 truncate text-[11px] text-[#98a0b8]">
                              {r.status === 'active'
                                ? `Rd ${r.round ?? 1} · ${isMyTurn ? 'Your move!' : `Waiting on ${currentTurnName}`} · ${formatTimeAgo(r.lastEvent?.atMs)}`
                                : r.status === 'lobby'
                                  ? `${r.participantUids.length}/${r.maxPlayers} joined · Host: ${r.hostName}`
                                  : `Final · ${formatTimeAgo(r.lastEvent?.atMs)}`}
                            </div>
                            {r.lastEvent?.message && (
                              <div className="mt-0.5 truncate text-[10.5px] text-[#cbd5e1]">
                                Last: {r.lastEvent.message}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            {isRoomHost && (
                              <button
                                type="button"
                                title="Delete this online room"
                                onClick={() => void deleteOnlineRoom(r.roomId)}
                                className="rounded-lg border border-red-400/40 bg-red-950/50 p-2 text-red-200 hover:bg-red-900"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                onSelectRoom(r);
                                if (r.status === 'active' || r.status === 'finished') {
                                  onClose();
                                }
                              }}
                              className="rounded-xl bg-[#f5b942] px-3.5 py-2 text-xs font-black uppercase text-[#111] hover:brightness-110"
                            >
                              {r.status === 'lobby' ? 'Open Lobby' : 'Open Match'}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
