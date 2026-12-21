import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Bell, BellRing, Home, Save, Users, Volume2, VolumeX, Wifi } from 'lucide-react';
import { auth } from './firebase';
import { BloodSplatOverlay } from './components/BloodSplatOverlay';
import { BoardQuadrants } from './components/BoardQuadrants';
import { BOSS_CONFRONTATION_TIMINGS, BossConfrontation } from './components/BossConfrontation';
import type { BossConfrontationData } from './components/BossConfrontation';
import { BuyShopModal } from './components/BuyShopModal';
import { CarBoardingOverlay } from './components/CarBoardingOverlay';
import type { CarBoardingData } from './components/CarBoardingOverlay';
import { CarCustomizerModal } from './components/CarCustomizerModal';
import { CarRideCharacterModal, CarRideSideModal } from './components/CarRideModals';
import { CardDeckStage } from './components/CardDeckStage';
import { CelebrationModal } from './components/CelebrationModal';
import { CharacterCustomizerModal } from './components/CharacterCustomizerModal';
import { DriveByModal } from './components/DriveByModal';
import { DriveByOverlay } from './components/DriveByOverlay';
import type { DriveByData, DriveByTargetSnap } from './components/DriveByOverlay';
import { FlyingPiece } from './components/FlyingPiece';
import { GameOverModal } from './components/GameOverModal';
import { IntroSplashScreen } from './components/IntroSplashScreen';
import { ModalDialog } from './components/ModalDialog';
import { MysteryCardsModal } from './components/MysteryCardsModal';
import { NewGameDraftModal } from './components/NewGameDraftModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnlineMultiplayerModal } from './components/OnlineMultiplayerModal';
import { PiecePickerModal } from './components/PiecePickerModal';
import { PIMP_MOBILE_STYLES, PimpMobileCar } from './components/PimpMobileCar';
import { useTurnNotifications } from './hooks/useTurnNotifications';
import {
  clearInviteRoomFromUrl,
  getInviteRoomFromUrl,
  hostStartOnlineMatchWithDraft,
  hydrateGameFromFirestore,
  sanitizeGameForFirestore,
  subscribeToMyOnlineRooms,
  subscribeToOnlineRoom,
  syncOnlineGameState,
  type OnlineGameRoom,
} from './game/multiplayer';
import { ShootOutsiderModal } from './components/ShootOutsiderModal';
import { ShootoutOverlay } from './components/ShootoutOverlay';
import type { ShootoutData } from './components/ShootoutOverlay';
import { StreetShowdownOverlay } from './components/StreetShowdownOverlay';
import type { StreetShowdownData } from './components/StreetShowdownOverlay';
import { SaveSlotsModal } from './components/SaveSlotsModal';
import { TaxiRideCharacterModal, TaxiRideSideModal } from './components/TakeCabModal';
import { TurfRadarModal } from './components/TurfRadarModal';
import { UpgradePieceModal } from './components/UpgradePieceModal';
import {
  countSavedSlots,
  deleteSaveSlot,
  getAllSavedSlotMetas,
  getAutoSaveMeta,
  getLatestSavedSlotMeta,
  loadAutoSaveGame,
  loadGameFromSlot,
  loadLatestSavedGame,
  saveAutoSaveGame,
  saveGameToSlot,
} from './game/saveGame';
import type { SaveSlotNumber, SaveSlotsMetaMap } from './game/saveGame';

const PieceArtPreviewModal = lazy(() =>
  import('./components/PieceArtPreviewModal').then((m) => ({ default: m.PieceArtPreviewModal })),
);
import {
  COORDS,
  GAME_CONFIG,
  ROLE_META,
  SIDE_ACCENT,
  SIDES,
  canRoleUseGun,
  getBuyCost,
  getUpgradeCost,
} from './game/config';
import { createDefaultPieceCustomization, getPieceDisplayName } from './game/customization';
import type { CarCustomization, PieceCustomization } from './game/customization';
import {
  advanceToNextTurn,
  applyCashDelta,
  applyTurfEarningsCut,
  applyTurfTakeoverTransfer,
  bookTaxiRideForPlayer,
  buyAk47ForPlayer,
  buyBulletAndShootTarget,
  buyBulletAndShootTargets,
  buyBulletForPlayer,
  buyCarForPlayer,
  buyGunForPlayer,
  buyPieceForPlayer,
  cancelTaxiRideForPlayer,
  checkWinner,
  chooseBestCpuMove,
  cloneState,
  createInitialGame,
  createInitialGameFromDraft,
  currentPlayer,
  drawCardIntoState,
  enterPostMoveOrAdvance,
  executeDriveByForPlayer,
  findAdjacentEvictionCoord,
  forfeitJobsForPieceOnSide,
  getAllActiveJobsForPlayer,
  getCarDestinations,
  getDriveByAvailability,
  getLegalDestinations,
  getShootableTargetsForPiece,
  getSquadArmory,
  hasAnyCarMoveForPlayer,
  hasAnyLegalMoveForPlayer,
  hasAnyTaxiMoveForPiece,
  piecesAt,
  playerPieces,
  resolveOutcomeOnSquare,
  runCpuPreDraw,
  shortPlayerName,
  syncLegacySquadArmory,
  updateCarCustomForPlayer,
  updatePieceLookForPlayer,
  upgradePieceForPlayer,
} from './game/engine';
import type { OutcomeFollowup } from './game/engine';
import { getNextBossLine, isCrewLossRole } from './game/bossLines';
import { getNextDeathLine, getNextSurviveHitLine } from './game/deathLines';
import { pickDriveByLaughLine, pickDriveByVictimLines } from './game/driveByLines';
import { getMysteryDeckEdition, shuffleMysteryCardsForVisit } from './game/mysteryOutcomes';
import { pickInitialAiNames } from './game/names';
import { CREW_THEME_META, getPieceArtMeta, getPieceArtwork } from './game/pieceArt';
import { checkTurfTollEvent, getCityTurfDominance, TURF_TOLL_RATES } from './game/turf';
import { setMuted, sfx, subscribeShotEffect } from './game/sound';
import type {
  Coord,
  DraftSlot,
  FlyingPieceAnim,
  GameState,
  ModalAction,
  MoveDest,
  Outcome,
  Piece,
  Role,
  Side,
} from './game/types';

function formatMoney(n: number): string {
  return n < 0 ? `-$${Math.abs(n).toLocaleString()}` : `$${n.toLocaleString()}`;
}

const AI_SCROLL_MS = 1450;
const AI_PAUSE_BEFORE_DRAW_MS = 1400;
const AI_MOVE_ANIM_MS = 2850;

interface CelebrationState {
  title: string;
  items: string[];
  accentColor: string;
  subtitle?: string;
  buttonLabel?: string;
  variant?: 'crew' | 'job';
  autoCloseMs?: number;
  onDone: () => void;
}

interface AiDrawPrompt {
  playerId: number;
  name: string;
  color: string;
  card: Coord;
  pieceId: number | null;
  dest: MoveDest | null;
  side: Side;
}

interface TileResultPopup {
  headline: string;
  subtext?: string;
  tone: 'gain' | 'loss' | 'alert' | 'neutral';
  buttonLabel?: string;
  autoFlash?: boolean;
  onDone: () => void;
}

interface TurfShiftPopup {
  side: Side;
  newOwnerName: string;
  newOwnerColor: string;
  newOwnerIsCpu: boolean;
  prevOwnerName: string | null;
  prevOwnerIsCpu: boolean;
  takeoverPaidAmount: number;
  crewCount: number;
  tollAmount: number;
}

export default function App() {
  const [aiCount, setAiCount] = useState<number>(3);
  const [game, setGame] = useState<GameState>(() => createInitialGame('East', 3));
  const [muted, setMutedState] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showArtPreview, setShowArtPreview] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [showNewGameDraft, setShowNewGameDraft] = useState(true);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [showShootModal, setShowShootModal] = useState(false);
  const [showDriveByModal, setShowDriveByModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showPiecePicker, setShowPiecePicker] = useState(false);
  const [usingCar, setUsingCar] = useState(false);
  const [ridingCarPieceId, setRidingCarPieceId] = useState<number | null>(null);
  const [showCarRideCharModal, setShowCarRideCharModal] = useState(false);
  const [showCarRideSideModal, setShowCarRideSideModal] = useState(false);
  const [showTaxiCharModal, setShowTaxiCharModal] = useState(false);
  const [showTaxiSideModal, setShowTaxiSideModal] = useState(false);
  const [carBoarding, setCarBoarding] = useState<CarBoardingData | null>(null);
  const [slotMetas, setSlotMetas] = useState<SaveSlotsMetaMap>(() => getAllSavedSlotMetas());
  const [saveFeedback, setSaveFeedback] = useState<boolean>(false);
  const [saveToast, setSaveToast] = useState<{ message: string; tone: 'success' | 'info' } | null>(null);
  const [saveSlotsModalTab, setSaveSlotsModalTab] = useState<'save' | 'load' | null>(null);
  const [showCheckMoneyModal, setShowCheckMoneyModal] = useState<boolean>(false);
  const [showMyJobsModal, setShowMyJobsModal] = useState<boolean>(false);
  const [showTurfRadar, setShowTurfRadar] = useState<boolean>(false);
  const [showActivePiecesModal, setShowActivePiecesModal] = useState<boolean>(false);
  const [streetShowdown, setStreetShowdown] = useState<StreetShowdownData | null>(null);
  const [skipIntroOnMenuReturn, setSkipIntroOnMenuReturn] = useState<boolean>(false);
  const [roundStandingsPopup, setRoundStandingsPopup] = useState<{
    roundCompleted: number;
    nextRound: number;
  } | null>(null);
  const [charCustomizer, setCharCustomizer] = useState<
    | { mode: 'buy'; role: 'HIT' | 'BG' | 'Pimp'; side: Side; cost: number }
    | { mode: 'edit'; piece: Piece }
    | null
  >(null);
  const [carCustomizerMode, setCarCustomizerMode] = useState<'buy' | 'edit' | null>(null);
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);
  const [turfShiftQueue, setTurfShiftQueue] = useState<TurfShiftPopup[]>([]);
  const [aiDrawPrompt, setAiDrawPrompt] = useState<AiDrawPrompt | null>(null);
  const [resultPopup, setResultPopup] = useState<TileResultPopup | null>(null);
  const [flyingAnim, setFlyingAnim] = useState<
    (FlyingPieceAnim & { durationMs?: number; role?: Role }) | null
  >(null);
  const [bossConfrontation, setBossConfrontation] = useState<{
    data: BossConfrontationData;
    camFollow: { tx: number; ty: number; scale: number; transitionMs: number } | null;
    after: () => void;
  } | null>(null);
  const [cryingPieceId, setCryingPieceId] = useState<number | null>(null);
  const [punchedPieceId, setPunchedPieceId] = useState<number | null>(null);
  const [shootout, setShootout] = useState<{
    data: ShootoutData;
    onFinish: () => void;
  } | null>(null);
  const [driveBy, setDriveBy] = useState<{
    data: DriveByData;
    onFinish: () => void;
  } | null>(null);
  const [boardShakeKey, setBoardShakeKey] = useState<number | null>(null);
  const [bloodSplatKey, setBloodSplatKey] = useState<number | null>(null);
  const [boardCamera, setBoardCamera] = useState<{
    tx: number;
    ty: number;
    scale: number;
    transitionMs: number;
  }>({ tx: 0, ty: 0, scale: 1, transitionMs: 560 });

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [myOnlineRooms, setMyOnlineRooms] = useState<OnlineGameRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<OnlineGameRoom | null>(null);
  const [showOnlineModal, setShowOnlineModal] = useState(false);
  const [onlineDraftRoom, setOnlineDraftRoom] = useState<OnlineGameRoom | null>(null);
  const [pendingInviteCode, setPendingInviteCode] = useState<string | null>(() =>
    getInviteRoomFromUrl(),
  );

  const cellRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const boardViewportRef = useRef<HTMLDivElement | null>(null);
  const boardStageRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const cardDeckWrapRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const bloodTimerRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const scrollDoneCallbackRef = useRef<(() => void) | null>(null);
  const userScrolledDuringAiTurnRef = useRef<boolean>(false);
  const gameRef = useRef<GameState>(game);
  const aiTurnStartedKeyRef = useRef<string | null>(null);
  const humanTurnScrollKeyRef = useRef<string | null>(null);
  const lastAutoSaveKeyRef = useRef<string | null>(null);
  const onlineRoomRef = useRef<OnlineGameRoom | null>(null);
  const activeRoomIdRef = useRef<string | null>(null);
  const showIntroRef = useRef<boolean>(showIntro);
  const showNewGameDraftRef = useRef<boolean>(showNewGameDraft);
  const showOnlineModalRef = useRef<boolean>(showOnlineModal);
  const aiCountRef = useRef<number>(aiCount);
  const streetShowdownRef = useRef<StreetShowdownData | null>(streetShowdown);
  const prevRoundRef = useRef<number>(game.round);
  const lastSyncedSeqRef = useRef<number>(-1);
  const isApplyingRemoteRef = useRef<boolean>(false);
  const suppressRemoteTurfTransferRef = useRef<boolean>(false);
  const syncPromiseRef = useRef<Promise<void>>(Promise.resolve());
  const lastOutgoingFingerprintRef = useRef<string>('');
  const lastRemoteTrailKeyRef = useRef<string | null>(null);
  const scheduleRef = useRef<(fn: () => void, ms: number) => void>(() => {});
  const scrollToQuadrantRef = useRef<
    (side: Side, durationMs?: number, onDone?: () => void, opts?: { aiAuto?: boolean }) => void
  >(() => {});
  const seenRoomEventSeqRef = useRef<Map<string, number>>(new Map());
  const roomsListSeededRef = useRef<boolean>(false);
  const isHumanTurnRef = useRef<boolean>(true);
  const prevTurfOwnersRef = useRef<
    Record<Side, { id: number; name: string; color: string; isCpu: boolean } | null>
  >({
    North: null,
    East: null,
    South: null,
    West: null,
  });
  const lastTurfOwnerBySideRef = useRef<
    Record<Side, { id: number; name: string; color: string; isCpu: boolean } | null>
  >({
    North: null,
    East: null,
    South: null,
    West: null,
  });
  const skipNextTurfPopupRef = useRef<boolean>(true);
  gameRef.current = game;
  onlineRoomRef.current = activeRoom;
  activeRoomIdRef.current = activeRoomId;
  showIntroRef.current = showIntro;
  showNewGameDraftRef.current = showNewGameDraft;
  showOnlineModalRef.current = showOnlineModal;
  aiCountRef.current = aiCount;
  streetShowdownRef.current = streetShowdown;

  const isMyOnlineTurnNow = Boolean(
    activeRoom &&
      activeRoom.status === 'active' &&
      authUser &&
      activeRoom.turnUid === authUser.uid,
  );
  const {
    permission: notificationPermission,
    requestPermission: requestNotificationPermission,
    sendNotification: sendTurnNotification,
  } = useTurnNotifications(isMyOnlineTurnNow, activeRoom?.name);

  const triggerToast = useCallback((message: string, tone: 'success' | 'info' = 'success') => {
    setSaveToast({ message, tone });
    window.setTimeout(() => {
      setSaveToast((current) => (current?.message === message ? null : current));
    }, 3200);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
      setAuthReady(true);
      if (!u) {
        setMyOnlineRooms([]);
        setActiveRoomId(null);
        setActiveRoom(null);
        roomsListSeededRef.current = false;
        seenRoomEventSeqRef.current.clear();
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !authUser) return;
    const uid = authUser.uid;
    return subscribeToMyOnlineRooms(uid, (rooms) => {
      setMyOnlineRooms(rooms);

      // Avoid blasting notifications for old events on initial page load
      if (!roomsListSeededRef.current) {
        roomsListSeededRef.current = true;
        for (const r of rooms) {
          if (r.lastEvent) seenRoomEventSeqRef.current.set(r.roomId, r.lastEvent.seq);
        }
        return;
      }

      for (const r of rooms) {
        const ev = r.lastEvent;
        if (!ev) continue;
        const prevSeq = seenRoomEventSeqRef.current.get(r.roomId) ?? -1;
        if (ev.seq <= prevSeq) continue;
        seenRoomEventSeqRef.current.set(r.roomId, ev.seq);

        if (ev.actorUid === uid || r.status !== 'active') continue;

        const isAppVisible = typeof document !== 'undefined' && !document.hidden;
        const isOnThisGameScreen =
          isAppVisible &&
          activeRoomIdRef.current === r.roomId &&
          !showIntroRef.current &&
          !showNewGameDraftRef.current &&
          !showOnlineModalRef.current;

        if (r.turnUid === uid) {
          if (!isOnThisGameScreen) {
            sfx.jobHooray();
            if (isAppVisible) {
              triggerToast(`Your turn in "${r.name}"! (${ev.actorName} moved)`);
            } else {
              void sendTurnNotification({
                title: `Your Turn! · ${r.name}`,
                body: `${ev.actorName}: ${ev.message}`,
                tag: `turn-${r.roomId}`,
              });
            }
          }
        } else if (!isAppVisible) {
          void sendTurnNotification({
            title: `${r.name} — Move Update`,
            body: `${ev.actorName}: ${ev.message}`,
            tag: `move-${r.roomId}`,
          });
        }
      }
    });
  }, [authReady, authUser, sendTurnNotification, triggerToast]);

  useEffect(() => {
    if (!authReady || !authUser || !activeRoomId) return;
    const unsub = subscribeToOnlineRoom(activeRoomId, (room) => {
      if (!room) {
        setActiveRoom(null);
        setActiveRoomId(null);
        triggerToast('Online room was closed by the host.', 'info');
        return;
      }
      setActiveRoom(room);

      if ((room.status === 'active' || room.status === 'finished') && room.gameState) {
        if (room.stateSeq !== lastSyncedSeqRef.current) {
          const isInitialRoomLoad = lastSyncedSeqRef.current === -1;
          const prevGame = gameRef.current;
          lastSyncedSeqRef.current = room.stateSeq;
          isApplyingRemoteRef.current = true;
          suppressRemoteTurfTransferRef.current = true;
          if (isInitialRoomLoad) {
            skipNextTurfPopupRef.current = true;
          }
          const hydrated = hydrateGameFromFirestore(room.gameState);
          if (isInitialRoomLoad) {
            prevRoundRef.current = hydrated.round;
          }
          lastOutgoingFingerprintRef.current = JSON.stringify(sanitizeGameForFirestore(hydrated));

          const tr = hydrated.lastTrail;
          const nextTrailKey = tr
            ? `${tr.fromSide}:${tr.fromCoord}->${tr.toSide}:${tr.toCoord}:${tr.pieceId}:${hydrated.round}:${hydrated.turn}`
            : null;
          const hasNewRemoteTrail =
            !isInitialRoomLoad &&
            Boolean(tr) &&
            nextTrailKey !== null &&
            nextTrailKey !== lastRemoteTrailKeyRef.current;

          if (isInitialRoomLoad) {
            lastRemoteTrailKeyRef.current = nextTrailKey;
          }

          setShowIntro(false);
          setShowNewGameDraft(false);
          setShowBuyModal(false);
          setShowShootModal(false);
          setShowDriveByModal(false);
          setShowUpgradeModal(false);
          setShowPiecePicker(false);
          setShowCarRideSideModal(false);
          setShowTaxiSideModal(false);
          setShowOnlineModal((wasOpen) => (room.status === 'active' && isInitialRoomLoad ? false : wasOpen));
          setGame(hydrated);

          // Scroll camera & replay move animations for remote online turns just like AI turns
          if (room.status === 'active') {
            const nextTurnPlayer = hydrated.players[hydrated.turnIndex];
            const nextTurnPieces = nextTurnPlayer
              ? hydrated.pieces.filter((pc) => pc.ownerId === nextTurnPlayer.id)
              : [];
            const nextTurnSide: Side | null = nextTurnPlayer
              ? (nextTurnPieces[0]?.side ?? nextTurnPlayer.homeSide)
              : null;

            if (hasNewRemoteTrail && tr) {
              lastRemoteTrailKeyRef.current = nextTrailKey;
              const movedPiece =
                hydrated.pieces.find((pc) => pc.id === tr.pieceId) ??
                prevGame.pieces.find((pc) => pc.id === tr.pieceId);
              const movedOwner = movedPiece
                ? (hydrated.players.find((pl) => pl.id === movedPiece.ownerId) ??
                   prevGame.players.find((pl) => pl.id === movedPiece.ownerId))
                : undefined;
              const bannerTxt = `${hydrated.lastOutcomeBanner?.label ?? ''} ${hydrated.logs[0]?.message ?? ''}`;
              const isTaxiMove = /taxi/i.test(bannerTxt);
              const isCarMove = isTaxiMove || /drove the car|cruised in whip/i.test(bannerTxt);
              const durationMs = isCarMove ? 2000 : 1200;

              const runRemoteTrailAnim = () => {
                const fromEl = cellRefs.current.get(`${tr.fromSide}:${tr.fromCoord}`);
                const toEl = cellRefs.current.get(`${tr.toSide}:${tr.toCoord}`);
                const stageEl = boardStageRef.current;
                if (fromEl && toEl && stageEl && movedPiece && movedOwner) {
                  const stageRect = stageEl.getBoundingClientRect();
                  const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
                  const r1 = fromEl.getBoundingClientRect();
                  const r2 = toEl.getBoundingClientRect();
                  const artMeta = getPieceArtMeta(movedOwner.crewTheme ?? tr.toSide, movedPiece.role);
                  const baseLabel = getPieceDisplayName(movedPiece, ROLE_META[movedPiece.role].label);
                  setFlyingAnim({
                    pieceId: movedPiece.id,
                    icon: ROLE_META[movedPiece.role].icon,
                    label: isTaxiMove ? `🚕 ${baseLabel}` : baseLabel,
                    color: isTaxiMove ? '#facc15' : movedOwner.color,
                    fromX: (r1.left + r1.width / 2 - stageRect.left) / cssScale,
                    fromY: (r1.top + r1.height / 2 - stageRect.top) / cssScale,
                    toX: (r2.left + r2.width / 2 - stageRect.left) / cssScale,
                    toY: (r2.top + r2.height / 2 - stageRect.top) / cssScale,
                    destSide: tr.toSide,
                    destCoord: tr.toCoord,
                    artwork: artMeta?.src ?? null,
                    artworkFaces: artMeta?.faces,
                    customization: movedPiece.customization,
                    carMode: isCarMove && !isTaxiMove,
                    carCustom: isCarMove && !isTaxiMove ? movedOwner.carCustom : undefined,
                    crewTheme: movedOwner.crewTheme ?? tr.toSide,
                    role: movedPiece.role,
                    durationMs,
                  });
                  if (tr.fromSide !== tr.toSide) {
                    scheduleRef.current(() => scrollToQuadrantRef.current(tr.toSide, 850), 300);
                  }
                  scheduleRef.current(() => {
                    setFlyingAnim(null);
                    if (nextTurnSide && hydrated.turnIndex !== prevGame.turnIndex) {
                      scrollToQuadrantRef.current(nextTurnSide, 700);
                    }
                  }, durationMs + 180);
                } else if (nextTurnSide && hydrated.turnIndex !== prevGame.turnIndex) {
                  scrollToQuadrantRef.current(nextTurnSide, 750);
                }
              };

              scrollToQuadrantRef.current(tr.fromSide, 550, runRemoteTrailAnim);
            } else if (
              nextTurnSide &&
              (isInitialRoomLoad || hydrated.turnIndex !== prevGame.turnIndex)
            ) {
              scheduleRef.current(() => scrollToQuadrantRef.current(nextTurnSide, 700), 180);
            }
          }
        }
      }
    });
    return unsub;
  }, [activeRoomId, authReady, authUser, triggerToast]);

  useEffect(() => {
    const unsubscribe = subscribeShotEffect(() => {
      if (bloodTimerRef.current !== null) {
        window.clearTimeout(bloodTimerRef.current);
      }
      setBloodSplatKey((prev) => (prev ?? 0) + 1);
      bloodTimerRef.current = window.setTimeout(() => {
        setBloodSplatKey(null);
        bloodTimerRef.current = null;
      }, 1900);
    });
    return () => {
      unsubscribe();
      if (bloodTimerRef.current !== null) {
        window.clearTimeout(bloodTimerRef.current);
      }
    };
  }, []);

  // Ensure initial auto-save exists if the device has no saved game yet
  useEffect(() => {
    if (!loadLatestSavedGame()) {
      saveAutoSaveGame(game, aiCount);
      setSlotMetas(getAllSavedSlotMetas());
    }
  }, []); // Run once on mount

  // Auto-save after every turn transition
  useEffect(() => {
    // Only auto-save local games (online rooms sync authoritative state via Firestore)
    if (activeRoom || game.phase === 'GAME_OVER') return;
    if (game.phase !== 'NEED_DRAW') return;

    const activeP = game.players[game.turnIndex];
    if (!activeP) return;

    const turnKey = `r${game.round}-t${game.turn}-idx${game.turnIndex}-p${activeP.turnsTaken}-d${game.deck?.length ?? 0}`;
    if (lastAutoSaveKeyRef.current === turnKey) return;
    lastAutoSaveKeyRef.current = turnKey;

    saveAutoSaveGame(game, aiCount);
    setSlotMetas(getAllSavedSlotMetas());
  }, [game, aiCount, activeRoom]);

  // Trigger auto-save if player accidentally closes, refreshes, or backgrounds the app
  useEffect(() => {
    const performEmergencyAutoSave = () => {
      const current = gameRef.current;
      if (
        onlineRoomRef.current ||
        current.phase === 'GAME_OVER' ||
        showIntroRef.current ||
        showNewGameDraftRef.current
      ) {
        return;
      }
      saveAutoSaveGame(current, aiCountRef.current);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        performEmergencyAutoSave();
      }
    };

    window.addEventListener('beforeunload', performEmergencyAutoSave);
    window.addEventListener('pagehide', performEmergencyAutoSave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('beforeunload', performEmergencyAutoSave);
      window.removeEventListener('pagehide', performEmergencyAutoSave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Detect end of each round (deck exhausted & round number incremented) to show 1st–Last cash standings
  useEffect(() => {
    if (showIntro || showNewGameDraft || game.phase === 'GAME_OVER') {
      prevRoundRef.current = game.round;
      return;
    }
    if (game.round > prevRoundRef.current) {
      const completed = prevRoundRef.current;
      prevRoundRef.current = game.round;
      sfx.jobHooray();
      setRoundStandingsPopup({
        roundCompleted: completed,
        nextRound: game.round,
      });
    } else if (game.round < prevRoundRef.current) {
      prevRoundRef.current = game.round;
    }
  }, [game.round, game.phase, showIntro, showNewGameDraft]);

  // Detect anytime a side's turf dominance shifts to a new owner (takeover or first lock-down)
  useEffect(() => {
    const cityDom = getCityTurfDominance(game.pieces, game.players);
    const snapshot = {
      North: cityDom.North.owner
        ? {
            id: cityDom.North.owner.id,
            name: shortPlayerName(cityDom.North.owner),
            color: cityDom.North.owner.color,
            isCpu: cityDom.North.owner.isCpu,
          }
        : null,
      East: cityDom.East.owner
        ? {
            id: cityDom.East.owner.id,
            name: shortPlayerName(cityDom.East.owner),
            color: cityDom.East.owner.color,
            isCpu: cityDom.East.owner.isCpu,
          }
        : null,
      South: cityDom.South.owner
        ? {
            id: cityDom.South.owner.id,
            name: shortPlayerName(cityDom.South.owner),
            color: cityDom.South.owner.color,
            isCpu: cityDom.South.owner.isCpu,
          }
        : null,
      West: cityDom.West.owner
        ? {
            id: cityDom.West.owner.id,
            name: shortPlayerName(cityDom.West.owner),
            color: cityDom.West.owner.color,
            isCpu: cityDom.West.owner.isCpu,
          }
        : null,
    };

    if (showIntro || showNewGameDraft || skipNextTurfPopupRef.current) {
      prevTurfOwnersRef.current = snapshot;
      lastTurfOwnerBySideRef.current = { ...snapshot };
      skipNextTurfPopupRef.current = false;
      return;
    }

    // Clear any stale last-owner reference if that player has been eliminated
    for (const s of ['North', 'East', 'South', 'West'] as const) {
      const remembered = lastTurfOwnerBySideRef.current[s];
      if (remembered && game.players[remembered.id]?.eliminated) {
        lastTurfOwnerBySideRef.current[s] = null;
      }
    }

    const shifts: TurfShiftPopup[] = [];
    const takeoverTransfers: Array<{ side: Side; prevOwnerId: number; newOwnerId: number }> = [];

    for (const s of ['North', 'East', 'South', 'West'] as const) {
      const curr = snapshot[s];
      const prev = prevTurfOwnersRef.current[s];
      if (curr && curr.id !== prev?.id) {
        const displaced = lastTurfOwnerBySideRef.current[s];
        const displacedAlive =
          displaced &&
          displaced.id !== curr.id &&
          !game.players[displaced.id]?.eliminated &&
          !game.players[curr.id]?.eliminated;

        const paidAmount = displacedAlive ? cityDom[s].tollAmount : 0;
        if (displacedAlive && displaced && game.phase !== 'GAME_OVER') {
          takeoverTransfers.push({
            side: s,
            prevOwnerId: displaced.id,
            newOwnerId: curr.id,
          });
        }

        shifts.push({
          side: s,
          newOwnerName: curr.name,
          newOwnerColor: curr.color,
          newOwnerIsCpu: curr.isCpu,
          prevOwnerName: displaced && displaced.id !== curr.id ? displaced.name : null,
          prevOwnerIsCpu: displaced && displaced.id !== curr.id ? displaced.isCpu : true,
          takeoverPaidAmount: paidAmount,
          crewCount: cityDom[s].crewCount,
          tollAmount: cityDom[s].tollAmount,
        });

        lastTurfOwnerBySideRef.current[s] = curr;
      }
    }

    prevTurfOwnersRef.current = snapshot;

    const shouldSkipLocalTransfer = suppressRemoteTurfTransferRef.current;
    suppressRemoteTurfTransferRef.current = false;

    if (!shouldSkipLocalTransfer && takeoverTransfers.length > 0 && game.phase !== 'GAME_OVER') {
      setGame((prevState) => {
        if (prevState.phase === 'GAME_OVER') return prevState;
        const d = cloneState(prevState);
        for (const tf of takeoverTransfers) {
          applyTurfTakeoverTransfer(d, tf.prevOwnerId, tf.newOwnerId, tf.side);
        }
        return d;
      });
    }

    if (shifts.length > 0) {
      setTurfShiftQueue((q) => [...q, ...shifts]);
    }
  }, [game.pieces, game.players, game.phase, showIntro, showNewGameDraft]);

  const cancelScroll = useCallback((invokeDone = false) => {
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
    const pendingDone = scrollDoneCallbackRef.current;
    scrollDoneCallbackRef.current = null;
    if (invokeDone && pendingDone) {
      pendingDone();
    }
  }, []);

  // Yield auto-scroll immediately if the user starts scrolling during a CPU turn
  useEffect(() => {
    const handleUserScrollGesture = () => {
      const g = gameRef.current;
      const active = g ? g.players[g.turnIndex] : null;
      if (active?.isCpu) {
        userScrolledDuringAiTurnRef.current = true;
        cancelScroll(true);
      }
    };
    window.addEventListener('wheel', handleUserScrollGesture, { passive: true });
    window.addEventListener('touchmove', handleUserScrollGesture, { passive: true });
    return () => {
      window.removeEventListener('wheel', handleUserScrollGesture);
      window.removeEventListener('touchmove', handleUserScrollGesture);
    };
  }, [cancelScroll]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    cancelScroll(false);
  }, [cancelScroll]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  const smoothScrollToY = useCallback(
    (rawTargetY: number, durationMs: number, onDone?: () => void, opts?: { aiAuto?: boolean }) => {
      if (opts?.aiAuto && userScrolledDuringAiTurnRef.current) {
        if (onDone) onDone();
        return;
      }
      cancelScroll(false);
      const startY = window.scrollY;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const targetY = Math.max(0, Math.min(rawTargetY, maxScroll));
      const distance = targetY - startY;

      if (Math.abs(distance) < 6 || durationMs <= 0) {
        if (onDone) onDone();
        return;
      }

      scrollDoneCallbackRef.current = onDone ?? null;
      const startTime = performance.now();
      const easeInOutCubic = (t: number) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const step = (now: number) => {
        if (opts?.aiAuto && userScrolledDuringAiTurnRef.current) {
          cancelScroll(true);
          return;
        }
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        window.scrollTo(0, startY + distance * easeInOutCubic(progress));
        if (progress < 1) {
          scrollRafRef.current = requestAnimationFrame(step);
        } else {
          scrollRafRef.current = null;
          const cb = scrollDoneCallbackRef.current;
          scrollDoneCallbackRef.current = null;
          if (cb) cb();
        }
      };

      scrollRafRef.current = requestAnimationFrame(step);
    },
    [cancelScroll],
  );

  const smoothScrollToEl = useCallback(
    (el: HTMLElement | null, durationMs: number, offsetPx = 110, onDone?: () => void) => {
      if (!el) {
        cancelScroll();
        if (onDone) onDone();
        return;
      }
      const targetRect = el.getBoundingClientRect();
      smoothScrollToY(window.scrollY + targetRect.top - offsetPx, durationMs, onDone);
    },
    [cancelScroll, smoothScrollToY],
  );

  const registerCellRef = useCallback((key: string, el: HTMLButtonElement | null) => {
    if (el) cellRefs.current.set(key, el);
    else cellRefs.current.delete(key);
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
  };

  const scrollToTop = useCallback(
    (durationMs = 800, opts?: { aiAuto?: boolean }) => {
      smoothScrollToY(0, durationMs, undefined, opts);
    },
    [smoothScrollToY],
  );

  const scrollToDrawCard = useCallback(
    (durationMs = 850) => {
      const panelEl = document.getElementById('draw-card-panel');
      const deckEl = cardDeckWrapRef.current;
      const focusEl = deckEl ?? panelEl;
      if (!focusEl || !panelEl) {
        smoothScrollToY(0, durationMs);
        return;
      }
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 78;
      const topRect = deckEl ? deckEl.getBoundingClientRect() : panelEl.getBoundingClientRect();
      const bottomRect = panelEl.getBoundingClientRect();

      const topAbs = window.scrollY + topRect.top;
      const bottomAbs = window.scrollY + bottomRect.bottom;
      const comboCenterAbs = (topAbs + bottomAbs) / 2;

      // Center BOTH the Pimps & Hoes card deck and enlarged Buy/Upgrade buttons in the safe
      // viewport area between the sticky header and floating bottom bar.
      const bottomReserve = 68;
      const safeCenterY =
        headerHeight + Math.max(120, (window.innerHeight - headerHeight - bottomReserve) / 2);
      const desiredY = comboCenterAbs - safeCenterY;
      const maxScrollKeepingDeckVisible = topAbs - (headerHeight + 12);

      smoothScrollToY(Math.min(desiredY, maxScrollKeepingDeckVisible), durationMs);
    },
    [smoothScrollToY],
  );

  const scrollToPlayersAndDraw = useCallback(() => {
    userScrolledDuringAiTurnRef.current = false;
    scrollToDrawCard(550);
  }, [scrollToDrawCard]);

  const scrollToQuadrant = useCallback(
    (side: Side, durationMs = 550, onDone?: () => void, opts?: { aiAuto?: boolean }) => {
      if (opts?.aiAuto && userScrolledDuringAiTurnRef.current) {
        if (onDone) onDone();
        return;
      }
      const el = document.getElementById(`quad-${side}`);
      if (!el) {
        cancelScroll(false);
        if (onDone) onDone();
        return;
      }
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 92;
      const elRect = el.getBoundingClientRect();
      const elTopAbs = window.scrollY + elRect.top;
      const elCenterAbs = elTopAbs + elRect.height / 2;

      const bottomReserve = 96;
      const safeHeight = Math.max(200, window.innerHeight - headerHeight - bottomReserve);
      const safeCenterY = headerHeight + safeHeight / 2;
      const desiredY = elCenterAbs - safeCenterY;
      // Only clamp to keep the header banner visible when the entire quadrant fits inside the safe viewport.
      // For tall quadrants (e.g. West with jobs on mobile/laptop screens), avoid pushing row D behind the bottom bar.
      const maxScrollKeepingTopVisible = elTopAbs - (headerHeight + 6);
      const targetY =
        elRect.height <= safeHeight ? Math.min(desiredY, maxScrollKeepingTopVisible) : desiredY;

      smoothScrollToY(targetY, durationMs, onDone, opts);
    },
    [cancelScroll, smoothScrollToY],
  );
  scheduleRef.current = schedule;
  scrollToQuadrantRef.current = scrollToQuadrant;

  const scrollToCell = useCallback(
    (
      side: Side,
      coord: Coord,
      durationMs = 420,
      onDone?: () => void,
      opts?: { aiAuto?: boolean },
    ) => {
      if (opts?.aiAuto && userScrolledDuringAiTurnRef.current) {
        if (onDone) onDone();
        return;
      }
      const el = cellRefs.current.get(`${side}:${coord}`);
      if (!el) {
        scrollToQuadrant(side, durationMs, onDone, opts);
        return;
      }
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 92;
      const bottomReserve = 104;
      const topClearance = headerHeight + 18;
      const bottomLimit = window.innerHeight - bottomReserve;
      const rect = el.getBoundingClientRect();

      // Already comfortably visible (with room for Boss head/pedestal and floating bottom bar)
      if (rect.top >= topClearance + 24 && rect.bottom <= bottomLimit - 12) {
        if (onDone) onDone();
        return;
      }

      const cellCenterAbs = window.scrollY + rect.top + rect.height / 2;
      const safeCenterY = topClearance + Math.max(120, (bottomLimit - topClearance) / 2);
      smoothScrollToY(cellCenterAbs - safeCenterY, durationMs, onDone, opts);
    },
    [scrollToQuadrant, smoothScrollToY],
  );

  const finishCpuTurnAfterResult = useCallback(() => {
    setGame((prev) => {
      const d = cloneState(prev);
      advanceToNextTurn(d);
      return d;
    });
  }, []);

  const computeBoardCamera = useCallback(
    (focusLocalX: number, focusLocalY: number, scale: number, transitionMs: number) => {
      const stageEl = boardStageRef.current;
      const viewportEl = boardViewportRef.current;
      if (!stageEl || !viewportEl) return null;
      const stageRect = stageEl.getBoundingClientRect();
      const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
      const stageW = stageEl.offsetWidth || stageRect.width / cssScale;
      const stageH = stageEl.offsetHeight || stageRect.height / cssScale;
      const viewportRect = viewportEl.getBoundingClientRect();

      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 84;
      const bottomReserve = 96;
      const safeCenterY =
        headerHeight + Math.max(120, (window.innerHeight - headerHeight - bottomReserve) / 2);
      const anchorX = viewportRect.width / 2;
      const anchorY = Math.max(
        70,
        Math.min(stageH - 70, safeCenterY - viewportRect.top),
      );

      const minTx = Math.min(0, stageW * (1 - scale));
      const minTy = Math.min(0, stageH * (1 - scale));
      return {
        tx: Math.max(minTx, Math.min(0, anchorX - scale * focusLocalX)),
        ty: Math.max(minTy, Math.min(0, anchorY - scale * focusLocalY)),
        scale,
        transitionMs,
      };
    },
    [],
  );

  const launchShootout = useCallback(
    (
      snapshot: GameState,
      shooter: Piece,
      target: Piece,
      onFinish: () => void,
    ) => {
      const shooterOwner = snapshot.players[shooter.ownerId];
      const targetOwner = snapshot.players[target.ownerId];
      const shooterEl = cellRefs.current.get(`${shooter.side}:${shooter.coord}`);
      const targetEl = cellRefs.current.get(`${target.side}:${target.coord}`);
      const stageEl = boardStageRef.current;

      if (!shooterOwner || !targetOwner || !shooterEl || !targetEl || !stageEl) {
        onFinish();
        return;
      }

      const stageRect = stageEl.getBoundingClientRect();
      const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
      const sr = shooterEl.getBoundingClientRect();
      const tr = targetEl.getBoundingClientRect();
      const fromX = (sr.left + sr.width / 2 - stageRect.left) / cssScale;
      const fromY = (sr.top + sr.height / 2 - stageRect.top) / cssScale;
      const toX = (tr.left + tr.width / 2 - stageRect.left) / cssScale;
      const toY = (tr.top + tr.height / 2 - stageRect.top) / cssScale;

      const shooterArt = getPieceArtMeta(shooterOwner.crewTheme ?? shooter.side, shooter.role);
      const targetArt = getPieceArtMeta(targetOwner.crewTheme ?? target.side, target.role);
      const newShots = (target.shots || 0) + 1;
      const killed = newShots >= GAME_CONFIG.MAX_SHOTS;

      const midX = (fromX + toX) / 2;
      const midY = (fromY + toY) / 2;
      const span = Math.hypot(toX - fromX, toY - fromY);
      const zoomScale = span > 260 ? 1.18 : 1.32;
      const cam = computeBoardCamera(midX, midY, zoomScale, 520);
      if (cam) {
        requestAnimationFrame(() => setBoardCamera(cam));
      }

      setShootout({
        data: {
          shooterPieceId: shooter.id,
          targetPieceId: target.id,
          shooterLabel: getPieceDisplayName(shooter, ROLE_META[shooter.role].label),
          shooterIcon: ROLE_META[shooter.role].icon,
          shooterColor: shooterOwner.color,
          shooterArt: shooterArt?.src ?? null,
          shooterFaces: shooterArt?.faces ?? 'left',
          targetLabel: getPieceDisplayName(target, ROLE_META[target.role].label),
          targetIcon: ROLE_META[target.role].icon,
          targetColor: targetOwner.color,
          targetArt: targetArt?.src ?? null,
          targetFaces: targetArt?.faces ?? 'left',
          fromX,
          fromY,
          toX,
          toY,
          newShots,
          killed,
          line: killed ? getNextDeathLine() : getNextSurviveHitLine(),
        },
        onFinish,
      });
    },
    [computeBoardCamera],
  );

  const launchDriveBy = useCallback(
    (
      snapshot: GameState,
      shooter: Piece,
      targetSide: Side,
      targets: Piece[],
      onFinish: () => void,
    ) => {
      const shooterOwner = snapshot.players[shooter.ownerId];
      const shooterEl = cellRefs.current.get(`${shooter.side}:${shooter.coord}`);
      const stageEl = boardStageRef.current;

      if (!shooterOwner || !shooterEl || !stageEl || targets.length !== 3) {
        onFinish();
        return;
      }

      const stageRect = stageEl.getBoundingClientRect();
      const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
      const sr = shooterEl.getBoundingClientRect();
      const fromX = (sr.left + sr.width / 2 - stageRect.left) / cssScale;
      const fromY = (sr.top + sr.height / 2 - stageRect.top) / cssScale;

      const victimLines = pickDriveByVictimLines(targets.length);
      const targetSnaps: DriveByTargetSnap[] = [];

      for (let i = 0; i < targets.length; i++) {
        const tgt = targets[i];
        const targetOwner = snapshot.players[tgt.ownerId];
        const targetEl = cellRefs.current.get(`${tgt.side}:${tgt.coord}`);
        if (!targetOwner || !targetEl) {
          onFinish();
          return;
        }
        const tr = targetEl.getBoundingClientRect();
        const x = (tr.left + tr.width / 2 - stageRect.left) / cssScale;
        const y = (tr.top + tr.height / 2 - stageRect.top) / cssScale;
        const targetArt = getPieceArtMeta(targetOwner.crewTheme ?? tgt.side, tgt.role);
        const newShots = (tgt.shots || 0) + 1;
        targetSnaps.push({
          pieceId: tgt.id,
          label: getPieceDisplayName(tgt, ROLE_META[tgt.role].label),
          icon: ROLE_META[tgt.role].icon,
          color: targetOwner.color,
          art: targetArt?.src ?? null,
          faces: targetArt?.faces ?? 'left',
          x,
          y,
          coord: tgt.coord,
          newShots,
          killed: newShots >= GAME_CONFIG.MAX_SHOTS,
          line: victimLines[i] ?? getNextDeathLine(),
        });
      }

      const shooterArt = getPieceArtMeta(shooterOwner.crewTheme ?? shooter.side, shooter.role);
      const avgX = targetSnaps.reduce((s, t) => s + t.x, 0) / targetSnaps.length;
      const avgY = targetSnaps.reduce((s, t) => s + t.y, 0) / targetSnaps.length;
      const targetCam = computeBoardCamera(avgX, avgY, 1.15, 760);
      if (targetCam) {
        requestAnimationFrame(() => setBoardCamera(targetCam));
      }

      setDriveBy({
        data: {
          shooterPieceId: shooter.id,
          shooterLabel: getPieceDisplayName(shooter, ROLE_META[shooter.role].label),
          shooterIcon: ROLE_META[shooter.role].icon,
          shooterColor: shooterOwner.color,
          shooterArt: shooterArt?.src ?? null,
          shooterFaces: shooterArt?.faces ?? 'left',
          shooterTheme: shooterOwner.crewTheme ?? shooter.side,
          carCustom: shooterOwner.carCustom,
          fromSide: shooter.side,
          fromCoord: shooter.coord,
          fromX,
          fromY,
          targetSide,
          targets: targetSnaps,
          laughLine: pickDriveByLaughLine(),
        },
        onFinish,
      });
    },
    [computeBoardCamera],
  );

  const applyFollowupToState = useCallback(
    (
      draft: GameState,
      followup: OutcomeFollowup,
      isCpu: boolean,
      playerId: number,
      landedInfo: {
        pieceId: number;
        side: Side;
        coord: Coord;
        roleLabel: string;
        role: string;
        cashBefore: number;
        outcome: Outcome;
        fromMysteryReveal?: boolean;
      },
    ) => {
      if (draft.phase === 'GAME_OVER') return;
      const p = draft.players[playerId];
      const who = shortPlayerName(p);
      const outcome = landedInfo.outcome;
      const cashDelta = p.cash - landedInfo.cashBefore;

      if (followup.kind === 'POSITION_BG' && !isCpu) {
        draft.phase = 'POSITIONING_BG';
        draft.positioningBg = {
          playerId: followup.playerId,
          side: followup.side,
          bgIds: followup.bgIds,
          selectedBgId: followup.bgIds[0],
        };
        return;
      }

      if (followup.kind === 'PLACE_FREE_HIT' && !isCpu) {
        draft.phase = 'PLACING_FREE_HIT';
        draft.placingFreeHit = {
          playerId: followup.playerId,
          side: followup.side,
          pieceName: followup.pieceName,
        };
        schedule(() => {
          const el = document.getElementById(`quad-${followup.side}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 180);
        return;
      }

      if (followup.kind === 'MODAL' && !isCpu) {
        draft.phase = 'AWAITING_CHOICE';
        draft.modal = {
          title: followup.title,
          description: followup.description,
          actions: followup.actions.map(
            (act): ModalAction => ({
              label: act.label,
              variant: act.variant,
              onClick: () => {
                setGame((prev) => {
                  const next = cloneState(prev);
                  act.apply(next);
                  return next;
                });
              },
            }),
          ),
        };
        return;
      }

      const rawLabel = (draft.lastOutcomeBanner?.label ?? outcome?.label ?? 'Resolved').trim();
      const isAlreadyHeldJob =
        outcome?.type === 'job' && /already held/i.test(rawLabel);
      const isNegativeJobTrait =
        outcome?.type === 'job' &&
        (outcome.val < 0 || /fall in love|drug habit/i.test(rawLabel));
      const isGoodJob = outcome?.type === 'job' && !isNegativeJobTrait && !isAlreadyHeldJob;

      // Build bold, punchy headline WITHOUT "Pimp landed on A3" clutter
      const boldHeadline = (() => {
        if (outcome?.type === 'nothing') return 'Nothing Happened';
        if (outcome?.type === 'payday') {
          return cashDelta > 0
            ? `PAYDAY! +$${cashDelta.toLocaleString()}`
            : 'PAYDAY! ($0)';
        }
        if (outcome?.type === 'rob_all') {
          return cashDelta < 0
            ? `ROBBED ALL! -$${Math.abs(cashDelta).toLocaleString()}`
            : 'ROBBED! ($0 Cash)';
        }
        if (outcome?.type === 'rob_half') {
          return cashDelta < 0
            ? `ROBBED HALF! -$${Math.abs(cashDelta).toLocaleString()}`
            : 'ROBBED! ($0 Cash)';
        }
        if (outcome?.type === 'cash' && cashDelta !== 0) {
          return cashDelta > 0
            ? `${rawLabel} (+$${cashDelta.toLocaleString()})`
            : `${rawLabel} (-$${Math.abs(cashDelta).toLocaleString()})`;
        }
        if (cashDelta !== 0) {
          return cashDelta > 0
            ? `${rawLabel} +$${cashDelta.toLocaleString()}`
            : `${rawLabel} -$${Math.abs(cashDelta).toLocaleString()}`;
        }
        return rawLabel;
      })();

      const tone: TileResultPopup['tone'] =
        cashDelta > 0 || isGoodJob || outcome?.type === 'free_hit'
          ? 'gain'
          : cashDelta < 0 ||
              isNegativeJobTrait ||
              outcome?.type === 'get_shot' ||
              outcome?.type === 'lose_turn' ||
              outcome?.type === 'rob_all' ||
              outcome?.type === 'rob_half' ||
              outcome?.type === 'tax'
            ? 'loss'
            : 'neutral';

      const finishTurn = () => {
        if (isCpu) {
          finishCpuTurnAfterResult();
        } else {
          setGame((prev) => {
            const next = cloneState(prev);
            enterPostMoveOrAdvance(next, next.players[playerId]);
            return next;
          });
        }
      };

      const turfCutNote = draft.lastOutcomeBanner?.turfCutNote;

      const showResult = () => {
        // Huge sparkly balloons + fireworks celebration when landing on a good Job space!
        if (isGoodJob) {
          sfx.jobHooray();
          setCelebration({
            title: isCpu ? `HOORAY! ${who} Got a Job!` : 'HOORAY! You Got a Job!',
            subtitle: '✨ Paid Upfront & Every 4 Turns — Pop the Champagne! ✨',
            items: [
              rawLabel,
              ...(cashDelta > 0
                ? [
                    `Paid Upfront: +$${cashDelta.toLocaleString()}`,
                    `Cash: ${formatMoney(landedInfo.cashBefore)} → ${formatMoney(p.cash)}`,
                  ]
                : []),
              ...(turfCutNote ? [turfCutNote] : []),
              `+${outcome?.val ? `$${Math.abs(outcome.val).toLocaleString()}` : '$0'} every ${outcome?.interval ?? GAME_CONFIG.DEFAULT_JOB_INTERVAL} turns!`,
            ],
            accentColor: '#4ade80',
            variant: 'job',
            buttonLabel: isCpu ? 'Awesome!' : 'Awesome! Keep Playing',
            autoCloseMs: isCpu ? 3800 : undefined,
            onDone: () => {
              setCelebration(null);
              finishTurn();
            },
          });
          return;
        }

        if (isCpu) {
          if (outcome?.type === 'payday') {
            finishTurn();
            return;
          }
          setResultPopup({
            headline: boldHeadline,
            subtext: isAlreadyHeldJob
              ? `${who}'s ${landedInfo.roleLabel} already holds this job (limit 1 per piece) · Cash: ${formatMoney(p.cash)}`
              : turfCutNote
                ? `${who} · ${turfCutNote} · Cash: ${formatMoney(p.cash)}`
                : `${who} · Cash: ${formatMoney(p.cash)}`,
            tone,
            autoFlash: true,
            onDone: () => {
              setResultPopup(null);
              finishTurn();
            },
          });
          schedule(() => {
            setResultPopup(null);
            finishTurn();
          }, 2250);
        } else {
          setResultPopup({
            headline: boldHeadline,
            subtext: isAlreadyHeldJob
              ? `Your ${landedInfo.roleLabel} already holds this job (limit 1 per piece) · Cash: ${formatMoney(p.cash)}`
              : turfCutNote
                ? `${turfCutNote} · Cash: ${formatMoney(p.cash)}`
                : `Cash: ${formatMoney(p.cash)}`,
            tone,
            buttonLabel: 'Continue',
            autoFlash: false,
            onDone: () => {
              setResultPopup(null);
              finishTurn();
            },
          });
        }
      };

      // Trigger boss slow zoom -> walk over -> close bump + SLAP! -> sad crying crew -> walk back
      // Crew members NEVER get slapped or punched by their own boss for getting shot!
      const isBadSpot =
        outcome?.type !== 'get_shot' &&
        (cashDelta < 0 ||
          isNegativeJobTrait ||
          outcome?.type === 'lose_turn' ||
          outcome?.type === 'rob_all' ||
          outcome?.type === 'rob_half' ||
          outcome?.type === 'tax');

      if (isBadSpot && isCrewLossRole(landedInfo.role)) {
        const myBosses = draft.pieces.filter(
          (pc) => pc.ownerId === playerId && (pc.role === 'Pimp' || pc.role === 'Kingpin'),
        );
        // Boss only walks over to smack crew on the SAME side; no cross-board smacks!
        const boss = myBosses.find((pc) => pc.side === landedInfo.side) ?? null;
        if (boss) {
          const bossEl = cellRefs.current.get(`${boss.side}:${boss.coord}`);
          const targetEl = cellRefs.current.get(`${landedInfo.side}:${landedInfo.coord}`);
          const stageEl = boardStageRef.current;
          if (bossEl && targetEl && stageEl) {
            const stageRect = stageEl.getBoundingClientRect();
            const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
            const br = bossEl.getBoundingClientRect();
            const tr = targetEl.getBoundingClientRect();
            const bossLocalX = (br.left + br.width / 2 - stageRect.left) / cssScale;
            const bossLocalY = (br.top + br.height / 2 - stageRect.top) / cssScale;
            const targetLocalX = (tr.left + tr.width / 2 - stageRect.left) / cssScale;
            const targetLocalY = (tr.top + tr.height / 2 - stageRect.top) / cssScale;

            const isPunch = landedInfo.role === 'BG';
            const bossArt = getPieceArtMeta(p.crewTheme ?? boss.side, boss.role);
            const victimPiece = draft.pieces.find((pc) => pc.id === landedInfo.pieceId);
            const victimRole = (victimPiece?.role ?? landedInfo.role) as Role;
            const victimArt = getPieceArtMeta(
              p.crewTheme ?? victimPiece?.side ?? landedInfo.side,
              victimRole,
            );
            const line = getNextBossLine(
              landedInfo.role,
              p.crewTheme ?? boss.side,
              boss.role,
              outcome?.label,
              Math.abs(cashDelta),
            );
            const badgeText =
              outcome?.type === 'lose_turn'
                ? 'LOST TURN!'
                : isNegativeJobTrait
                  ? 'BAD HABIT!'
                  : isPunch
                    ? 'CHEST CHECKED!'
                    : 'BUSTED!';
            draft.phase = 'AWAITING_CHOICE';
            const launchConfrontation = () => {
              const zoomScale = 1.38;
              const liveStageEl = boardStageRef.current;
              const liveBossEl = cellRefs.current.get(`${boss.side}:${boss.coord}`);
              const liveTargetEl = cellRefs.current.get(`${landedInfo.side}:${landedInfo.coord}`);
              const liveStageRect = liveStageEl?.getBoundingClientRect();
              const liveCssScale =
                liveStageEl && liveStageEl.offsetWidth > 0 && liveStageRect
                  ? liveStageRect.width / liveStageEl.offsetWidth
                  : 1;
              const freshBossX =
                liveBossEl && liveStageRect
                  ? (liveBossEl.getBoundingClientRect().left +
                      liveBossEl.getBoundingClientRect().width / 2 -
                      liveStageRect.left) /
                    liveCssScale
                  : bossLocalX;
              const freshBossY =
                liveBossEl && liveStageRect
                  ? (liveBossEl.getBoundingClientRect().top +
                      liveBossEl.getBoundingClientRect().height / 2 -
                      liveStageRect.top) /
                    liveCssScale
                  : bossLocalY;
              const freshTargetX =
                liveTargetEl && liveStageRect
                  ? (liveTargetEl.getBoundingClientRect().left +
                      liveTargetEl.getBoundingClientRect().width / 2 -
                      liveStageRect.left) /
                    liveCssScale
                  : targetLocalX;
              const freshTargetY =
                liveTargetEl && liveStageRect
                  ? (liveTargetEl.getBoundingClientRect().top +
                      liveTargetEl.getBoundingClientRect().height / 2 -
                      liveStageRect.top) /
                    liveCssScale
                  : targetLocalY;

              const startCam = computeBoardCamera(
                freshBossX,
                freshBossY,
                zoomScale,
                BOSS_CONFRONTATION_TIMINGS.ZOOM_IN_MS,
              );
              const followCam = computeBoardCamera(
                freshTargetX,
                freshTargetY,
                zoomScale,
                BOSS_CONFRONTATION_TIMINGS.WALK_TO_MS,
              );
              if (startCam) {
                requestAnimationFrame(() => setBoardCamera(startCam));
              }
              setBossConfrontation({
                data: {
                  bossPieceId: boss.id,
                  victimPieceId: landedInfo.pieceId,
                  bossLabel: getPieceDisplayName(boss, ROLE_META[boss.role].label),
                  bossIcon: ROLE_META[boss.role].icon,
                  bossColor: p.color,
                  bossTheme: p.crewTheme ?? boss.side,
                  bossRole: boss.role,
                  bossCustom: boss.customization,
                  artwork: bossArt?.src ?? null,
                  artworkFaces: bossArt?.faces ?? 'left',
                  victimLabel: victimPiece
                    ? getPieceDisplayName(victimPiece, ROLE_META[victimRole].label)
                    : landedInfo.roleLabel,
                  victimIcon: ROLE_META[victimRole]?.icon ?? '👠',
                  victimColor: p.color,
                  victimArtwork: victimArt?.src ?? null,
                  victimArtworkFaces: victimArt?.faces ?? 'left',
                  fromX: freshBossX,
                  fromY: freshBossY,
                  toX: freshTargetX,
                  toY: freshTargetY,
                  line,
                  lossAmount: Math.abs(cashDelta),
                  badgeText,
                  actionType: isPunch ? 'punch' : 'slap',
                },
                camFollow: followCam,
                after: showResult,
              });
            };
            schedule(() => {
              scrollToCell(
                landedInfo.side,
                landedInfo.coord,
                420,
                launchConfrontation,
                isCpu ? { aiAuto: true } : undefined,
              );
            }, 260);
            return;
          }
        }
      }

      const needsDynamicPopup =
        outcome.type === 'payday' ||
        outcome.type === 'rob_all' ||
        outcome.type === 'rob_half' ||
        outcome.type === 'tax' ||
        outcome.type === 'get_shot' ||
        outcome.type === 'free_hit' ||
        outcome.type === 'buy_car' ||
        isAlreadyHeldJob;

      if (landedInfo.fromMysteryReveal && !isGoodJob && !needsDynamicPopup) {
        enterPostMoveOrAdvance(draft, draft.players[playerId]);
        return;
      }

      draft.phase = 'AWAITING_CHOICE';
      schedule(showResult, 120);
    },
    [computeBoardCamera, finishCpuTurnAfterResult, schedule, scrollToCell],
  );

  const performMove = useCallback(
    (pieceId: number, destSide: Side, destCoord: Coord, isCpuMove = false) => {
      const prev = gameRef.current;
      const piece = prev.pieces.find((pc) => pc.id === pieceId);
      if (!piece) return;
      const owner = prev.players[piece.ownerId];
      if (!owner || owner.eliminated) return;

      const animDuration = isCpuMove ? AI_MOVE_ANIM_MS : GAME_CONFIG.MOVE_ANIM_MS;
      const zoomInMs = 860;
      const zoomScale = 1.34;

      const beginZoomAndWalk = () => {
        const current = gameRef.current;
        const currPiece = current.pieces.find((pc) => pc.id === pieceId);
        if (!currPiece) return;
        const fromEl = cellRefs.current.get(`${currPiece.side}:${currPiece.coord}`);
        const toEl = cellRefs.current.get(`${destSide}:${destCoord}`);
        const stageEl = boardStageRef.current;

        const next = cloneState(current);
        next.phase = 'ANIMATING';
        next.selectedPieceId = pieceId;
        next.lastTrail = {
          fromSide: currPiece.side,
          fromCoord: currPiece.coord,
          toSide: destSide,
          toCoord: destCoord,
          pieceId,
        };
        setGame(next);

        const finishMove = () => {
          setFlyingAnim(null);
          setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 560 });
          setGame((curr) => {
            const d = cloneState(curr);
            const movedPiece = d.pieces.find((pc) => pc.id === pieceId);
            const dp = d.players[owner.id];
            if (!movedPiece || !dp) {
              advanceToNextTurn(d);
              return d;
            }
            const cashBefore = dp.cash;
            const roleLabel = ROLE_META[movedPiece.role].label;
            const oldSide = movedPiece.side;
            const oldCoord = movedPiece.coord;
            // Check Turf Dominance $300 entry toll BEFORE mutating movedPiece.side so tying a rival's turf still charges entry toll
            const turfToll =
              oldSide !== destSide
                ? checkTurfTollEvent(destSide, dp.id, d.pieces, d.players)
                : null;
            movedPiece.side = destSide;
            movedPiece.coord = destCoord;
            dp.turnsTaken++;
            d.logs.unshift({
              id: d.nextLogId++,
              round: d.round,
              turnText: `${dp.name} · T${dp.turnsTaken}`,
              message: `${roleLabel} moved ${oldSide} ${oldCoord} → ${destSide} ${destCoord}.`,
              tone: 'move',
            });

            // Feature 2: Turf Dominance Street Toll Check
            if (turfToll) {
              const { turfOwner, tollAmount } = turfToll;
              const liveOwner = d.players.find((pl) => pl.id === turfOwner.id) ?? turfOwner;
              applyCashDelta(d, dp, -tollAmount, `Turf Toll on ${destSide}`);
              applyCashDelta(d, liveOwner, +tollAmount, `Turf Toll from ${dp.name} on ${destSide}`);
              triggerToast(`🚨 TURF TOLL: ${dp.name} paid $${tollAmount} to ${liveOwner.name} on ${destSide}!`, 'info');
              d.logs.unshift({
                id: d.nextLogId++,
                round: d.round,
                turnText: `${dp.name} · Turf Toll`,
                message: `🚨 ${dp.name} stepped into ${liveOwner.name}'s locked turf on ${destSide} and paid a $${tollAmount} street toll!`,
                tone: 'alert',
              });
            }

            // Feature 3: Boss-on-Boss Street Showdown Check
            const isMovingBoss = movedPiece.role === 'Pimp' || movedPiece.role === 'Kingpin';
            const rivalBossOnTile = isMovingBoss
              ? d.pieces.find(
                  (pc) =>
                    pc.id !== movedPiece.id &&
                    pc.side === destSide &&
                    pc.coord === destCoord &&
                    pc.ownerId !== dp.id &&
                    (pc.role === 'Pimp' || pc.role === 'Kingpin'),
                )
              : null;

            if (rivalBossOnTile) {
              const baseStakesBySide: Record<Side, number> = {
                North: 200,
                West: 400,
                South: 600,
                East: 800,
              };
              const isKingpinBonus = movedPiece.role === 'Kingpin' || rivalBossOnTile.role === 'Kingpin';
              const stakes = baseStakesBySide[destSide] * (isKingpinBonus ? 2 : 1);
              const rivalOwner = d.players[rivalBossOnTile.ownerId];

              const showdownPayload: StreetShowdownData = {
                side: destSide,
                coord: destCoord,
                challenger: {
                  playerId: dp.id,
                  pieceId: movedPiece.id,
                  role: movedPiece.role,
                  name: dp.name,
                  theme: dp.crewTheme ?? dp.homeSide,
                  isCpu: dp.isCpu,
                  cash: dp.cash,
                },
                defender: {
                  playerId: rivalOwner.id,
                  pieceId: rivalBossOnTile.id,
                  role: rivalBossOnTile.role,
                  name: rivalOwner.name,
                  theme: rivalOwner.crewTheme ?? rivalOwner.homeSide,
                  isCpu: rivalOwner.isCpu,
                  cash: rivalOwner.cash,
                },
                stakes,
                isKingpinBonus,
              };
              d.phase = 'AWAITING_CHOICE';
              window.setTimeout(() => {
                setStreetShowdown((existing) => existing ?? showdownPayload);
              }, 0);
              return d;
            }

            const activeDeckId = d.mysteryDeckId ?? 1;
            const mysteryCards = shuffleMysteryCardsForVisit(
              destSide,
              movedPiece.role,
              destCoord,
              activeDeckId,
            );

            if (!dp.isCpu) {
              // Human player picks 1 of 4 mystery cards before resolving the square
              d.phase = 'AWAITING_CHOICE';
              d.pendingMystery = {
                playerId: dp.id,
                pieceId: movedPiece.id,
                side: destSide,
                coord: destCoord,
                role: movedPiece.role,
                roleLabel,
                cashBefore,
                cards: mysteryCards,
                deckId: activeDeckId,
              };
              return d;
            }

            // AI randomly pulls 1 of the 4 shuffled mystery cards (no 4-card UI modal for AI)
            const cpuPickedOutcome = mysteryCards[Math.floor(Math.random() * mysteryCards.length)];
            const followup = resolveOutcomeOnSquare(
              d,
              dp.id,
              movedPiece.id,
              destSide,
              destCoord,
              cpuPickedOutcome,
            );
            applyFollowupToState(d, followup, true, dp.id, {
              pieceId: movedPiece.id,
              side: destSide,
              coord: destCoord,
              roleLabel,
              role: movedPiece.role,
              cashBefore,
              outcome: cpuPickedOutcome,
            });
            return d;
          });
        };

        if (stageEl && fromEl && toEl) {
          const stageRect = stageEl.getBoundingClientRect();
          const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
          const r1 = fromEl.getBoundingClientRect();
          const r2 = toEl.getBoundingClientRect();

          const fromLocalX = (r1.left + r1.width / 2 - stageRect.left) / cssScale;
          const fromLocalY = (r1.top + r1.height / 2 - stageRect.top) / cssScale;
          const toLocalX = (r2.left + r2.width / 2 - stageRect.left) / cssScale;
          const toLocalY = (r2.top + r2.height / 2 - stageRect.top) / cssScale;

          const startCam = computeBoardCamera(fromLocalX, fromLocalY, zoomScale, zoomInMs);
          const followCam = computeBoardCamera(toLocalX, toLocalY, zoomScale, animDuration);

          if (startCam) {
            requestAnimationFrame(() => setBoardCamera(startCam));
          }

          schedule(() => {
            const artMeta = getPieceArtMeta(owner.crewTheme ?? currPiece.side, currPiece.role);
            setFlyingAnim({
              pieceId,
              icon: ROLE_META[currPiece.role].icon,
              label: getPieceDisplayName(currPiece, ROLE_META[currPiece.role].label),
              color: owner.color,
              fromX: fromLocalX,
              fromY: fromLocalY,
              toX: toLocalX,
              toY: toLocalY,
              destSide,
              destCoord,
              artwork: artMeta?.src ?? null,
              artworkFaces: artMeta?.faces,
              customization: currPiece.customization,
              crewTheme: owner.crewTheme ?? currPiece.side,
              role: currPiece.role,
              durationMs: animDuration,
            });
            if (followCam) setBoardCamera(followCam);
            if (isCpuMove && currPiece.side !== destSide) {
              schedule(
                () =>
                  scrollToCell(
                    destSide,
                    destCoord,
                    Math.round(animDuration * 0.72),
                    undefined,
                    { aiAuto: true },
                  ),
                380,
              );
            }
            schedule(finishMove, animDuration + 100);
          }, zoomInMs + 60);
        } else {
          schedule(finishMove, isCpuMove ? 900 : 120);
        }
      };

      // Make sure the moving character's square (and destination when on the same side)
      // stays comfortably visible between the sticky header and the floating bottom bar.
      const srcEl = cellRefs.current.get(`${piece.side}:${piece.coord}`);
      const dstEl = cellRefs.current.get(`${destSide}:${destCoord}`);
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 84;
      const bottomLimit = window.innerHeight - 96;
      const srcRect = srcEl?.getBoundingClientRect();
      const dstRect = dstEl?.getBoundingClientRect();
      const srcOffscreen =
        !srcRect || srcRect.top < headerHeight + 8 || srcRect.bottom > bottomLimit;
      const dstOffscreen =
        piece.side === destSide &&
        (!dstRect || dstRect.top < headerHeight + 8 || dstRect.bottom > bottomLimit);

      if ((srcOffscreen || dstOffscreen) && !(isCpuMove && userScrolledDuringAiTurnRef.current)) {
        scrollToCell(
          piece.side === destSide && dstOffscreen ? destSide : piece.side,
          piece.side === destSide && dstOffscreen ? destCoord : piece.coord,
          480,
          beginZoomAndWalk,
          isCpuMove ? { aiAuto: true } : undefined,
        );
      } else {
        beginZoomAndWalk();
      }
    },
    [applyFollowupToState, computeBoardCamera, schedule, scrollToCell],
  );

  const handleResolveShowdown = useCallback(
    (result: { winnerId: number; loserId: number; stakes: number; isEviction: boolean }) => {
      const activeShowdown = streetShowdownRef.current;
      streetShowdownRef.current = null;
      setStreetShowdown(null);
      if (!activeShowdown) return;

      setGame((curr) => {
        const d = cloneState(curr);
        const winnerPlayer = d.players[result.winnerId];
        const loserPlayer = d.players[result.loserId];
        if (!winnerPlayer || !loserPlayer) {
          advanceToNextTurn(d);
          return d;
        }

        applyCashDelta(d, winnerPlayer, +result.stakes, `Won Street Showdown on ${activeShowdown.side}`);
        applyCashDelta(d, loserPlayer, -result.stakes, `Lost Street Showdown on ${activeShowdown.side}`);
        const showdownTurfCut = applyTurfEarningsCut(
          d,
          winnerPlayer,
          activeShowdown.side,
          result.stakes,
          'Street Showdown',
        );
        if (showdownTurfCut) {
          triggerToast(
            `👑 TURF CUT: ${showdownTurfCut.turfOwner.name} took 15% ($${showdownTurfCut.cutAmount.toLocaleString()}) of ${winnerPlayer.name}'s showdown win on ${activeShowdown.side}!`,
            'info',
          );
        }

        d.logs.unshift({
          id: d.nextLogId++,
          round: d.round,
          turnText: `Showdown · ${activeShowdown.side} ${activeShowdown.coord}`,
          message: `⚔️ SHOWDOWN: ${winnerPlayer.name} rolled higher and won $${result.stakes.toLocaleString()} from ${loserPlayer.name}!`,
          tone: 'gain',
        });

        const isChallengerWinner = result.winnerId === activeShowdown.challenger.playerId;
        const loserPieceId = isChallengerWinner
          ? activeShowdown.defender.pieceId
          : activeShowdown.challenger.pieceId;
        const loserPiece = d.pieces.find((pc) => pc.id === loserPieceId);

        if (result.isEviction && loserPiece) {
          const evictionCoord = findAdjacentEvictionCoord(d, activeShowdown.side, activeShowdown.coord);
          loserPiece.coord = evictionCoord;
          loserPlayer.skipNextTurn = true;
          sfx.eviction();
          d.logs.unshift({
            id: d.nextLogId++,
            round: d.round,
            turnText: `${loserPlayer.name} · Evicted`,
            message: `🚫 CORNER EVICTION: ${loserPlayer.name} had no cash to pay — shoved to ${activeShowdown.side} ${evictionCoord} and stunned for next turn!`,
            tone: 'loss',
          });
          triggerToast(`🚫 ${loserPlayer.name} was evicted to ${activeShowdown.side} ${evictionCoord}!`, 'info');
        }

        if (checkWinner(d)) {
          return d;
        }

        const challengerPiece = d.pieces.find((pc) => pc.id === activeShowdown.challenger.pieceId);
        const challengerPlayer = d.players[activeShowdown.challenger.playerId];

        if (!isChallengerWinner && result.isEviction) {
          if (challengerPlayer?.isCpu) {
            advanceToNextTurn(d);
          } else if (challengerPlayer) {
            enterPostMoveOrAdvance(d, challengerPlayer);
          } else {
            advanceToNextTurn(d);
          }
          return d;
        }

        const activeDeckId = d.mysteryDeckId ?? 1;
        const mysteryCards = shuffleMysteryCardsForVisit(
          activeShowdown.side,
          challengerPiece?.role ?? 'Pimp',
          activeShowdown.coord,
          activeDeckId,
        );

        if (challengerPlayer && !challengerPlayer.isCpu && challengerPiece) {
          d.phase = 'AWAITING_CHOICE';
          d.pendingMystery = {
            playerId: challengerPlayer.id,
            pieceId: challengerPiece.id,
            side: activeShowdown.side,
            coord: activeShowdown.coord,
            role: challengerPiece.role,
            roleLabel: ROLE_META[challengerPiece.role].label,
            cashBefore: challengerPlayer.cash,
            cards: mysteryCards,
            deckId: activeDeckId,
          };
          return d;
        }

        if (challengerPlayer && challengerPlayer.isCpu && challengerPiece) {
          const cpuPickedOutcome =
            activeShowdown.pendingMysteryOutcome ??
            mysteryCards[Math.floor(Math.random() * mysteryCards.length)];
          const followup = resolveOutcomeOnSquare(
            d,
            challengerPlayer.id,
            challengerPiece.id,
            activeShowdown.side,
            activeShowdown.coord,
            cpuPickedOutcome,
          );
          applyFollowupToState(d, followup, true, challengerPlayer.id, {
            pieceId: challengerPiece.id,
            side: activeShowdown.side,
            coord: activeShowdown.coord,
            roleLabel: ROLE_META[challengerPiece.role].label,
            role: challengerPiece.role,
            cashBefore: challengerPlayer.cash,
            outcome: cpuPickedOutcome,
          });
          return d;
        }

        // Guaranteed recovery so phase never stalls in AWAITING_CHOICE
        advanceToNextTurn(d);
        return d;
      });
    },
    [applyFollowupToState, triggerToast],
  );

  const performCarRide = useCallback(
    (
      pieceId: number,
      destSide: Side,
      destCoord: Coord,
      options?: { alreadyBoarded?: boolean },
    ) => {
      const current = gameRef.current;
      const currPiece = current.pieces.find((pc) => pc.id === pieceId);
      if (!currPiece) return;
      const owner = current.players[currPiece.ownerId];
      if (!owner || owner.eliminated || !owner.hasCar) return;

      const fromEl = cellRefs.current.get(`${currPiece.side}:${currPiece.coord}`);
      const toEl = cellRefs.current.get(`${destSide}:${destCoord}`);
      const driveTotalMs = options?.alreadyBoarded ? 4000 : 4200;

      setUsingCar(false);
      setRidingCarPieceId(null);
      setShowCarRideSideModal(false);
      sfx.carRide();

      const next = cloneState(current);
      next.phase = 'ANIMATING';
      next.selectedPieceId = pieceId;
      next.lastTrail = {
        fromSide: currPiece.side,
        fromCoord: currPiece.coord,
        toSide: destSide,
        toCoord: destCoord,
        pieceId,
      };
      setGame(next);

      const finishCarRide = () => {
        setFlyingAnim(null);
        setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 420 });
        setGame((curr) => {
          const d = cloneState(curr);
          const movedPiece = d.pieces.find((pc) => pc.id === pieceId);
          const dp = d.players[owner.id];
          if (!movedPiece || !dp) {
            advanceToNextTurn(d);
            return d;
          }
          const roleLabel = ROLE_META[movedPiece.role].label;
          const oldSide = movedPiece.side;
          const oldCoord = movedPiece.coord;
          const turfToll =
            oldSide !== destSide
              ? checkTurfTollEvent(destSide, dp.id, d.pieces, d.players)
              : null;
          movedPiece.side = destSide;
          movedPiece.coord = destCoord;
          dp.turnsTaken++;
          let tollNote: string | undefined;
          if (turfToll) {
            const liveOwner = d.players.find((pl) => pl.id === turfToll.turfOwner.id) ?? turfToll.turfOwner;
            applyCashDelta(d, dp, -turfToll.tollAmount, `Turf Toll on ${destSide}`);
            applyCashDelta(d, liveOwner, +turfToll.tollAmount, `Turf Toll from ${dp.name} on ${destSide}`);
            tollNote = `🚨 Turf Toll: -$${turfToll.tollAmount} to ${shortPlayerName(liveOwner)}`;
            triggerToast(`🚨 TURF TOLL: ${dp.name} paid $${turfToll.tollAmount} to ${liveOwner.name} on ${destSide}!`, 'info');
            d.logs.unshift({
              id: d.nextLogId++,
              round: d.round,
              turnText: `${dp.name} · Turf Toll`,
              message: `🚨 ${dp.name} drove into ${liveOwner.name}'s locked turf on ${destSide} and paid a $${turfToll.tollAmount} street toll!`,
              tone: 'alert',
            });
          }
          d.lastOutcomeBanner = {
            side: destSide,
            coord: destCoord,
            role: movedPiece.role,
            label: `Cruised in whip from ${oldSide} ${oldCoord} — turn ended (no square action)`,
            playerName: dp.name,
            tone: turfToll ? 'alert' : 'neutral',
            ...(tollNote ? { turfCutNote: tollNote } : {}),
          };
          d.logs.unshift({
            id: d.nextLogId++,
            round: d.round,
            turnText: `${dp.name} · T${dp.turnsTaken}`,
            message: `${roleLabel} drove the car ${oldSide} ${oldCoord} → ${destSide} ${destCoord} (turn ended — no square action).`,
            tone: 'move',
          });
          // Turn ends immediately — no landing square outcome is triggered.
          advanceToNextTurn(d);
          return d;
        });
      };

      const stageEl = boardStageRef.current;
      if (fromEl && toEl && stageEl) {
        const stageRect = stageEl.getBoundingClientRect();
        const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        const artMeta = getPieceArtMeta(owner.crewTheme ?? currPiece.side, currPiece.role);
        setFlyingAnim({
          pieceId,
          icon: ROLE_META[currPiece.role].icon,
          label: getPieceDisplayName(currPiece, ROLE_META[currPiece.role].label),
          color: owner.color,
          fromX: (r1.left + r1.width / 2 - stageRect.left) / cssScale,
          fromY: (r1.top + r1.height / 2 - stageRect.top) / cssScale,
          toX: (r2.left + r2.width / 2 - stageRect.left) / cssScale,
          toY: (r2.top + r2.height / 2 - stageRect.top) / cssScale,
          destSide,
          destCoord,
          artwork: artMeta?.src ?? null,
          artworkFaces: artMeta?.faces,
          customization: currPiece.customization,
          carMode: true,
          alreadyBoarded: Boolean(options?.alreadyBoarded),
          carCustom: owner.carCustom,
          crewTheme: owner.crewTheme ?? currPiece.side,
          role: currPiece.role,
          durationMs: driveTotalMs,
        });
        if (currPiece.side !== destSide) {
          schedule(
            () => scrollToQuadrant(destSide, 1250, undefined, owner.isCpu ? { aiAuto: true } : undefined),
            options?.alreadyBoarded ? 450 : 750,
          );
        } else {
          schedule(
            () => scrollToQuadrant(destSide, 800, undefined, owner.isCpu ? { aiAuto: true } : undefined),
            120,
          );
        }
        schedule(finishCarRide, driveTotalMs + 120);
      } else {
        schedule(finishCarRide, 400);
      }
    },
    [schedule, scrollToQuadrant],
  );

  const performTaxiRide = useCallback(
    (pieceId: number, destSide: Side, destCoord: Coord) => {
      const current = gameRef.current;
      const currPiece = current.pieces.find((pc) => pc.id === pieceId);
      if (!currPiece) return;
      const owner = current.players[currPiece.ownerId];
      if (!owner || owner.eliminated) return;

      const fromEl = cellRefs.current.get(`${currPiece.side}:${currPiece.coord}`);
      const toEl = cellRefs.current.get(`${destSide}:${destCoord}`);
      const rideTotalMs = 2600;

      setShowTaxiSideModal(false);
      setShowTaxiCharModal(false);
      sfx.carRide();

      const next = cloneState(current);
      next.phase = 'ANIMATING';
      next.selectedPieceId = pieceId;
      next.lastTrail = {
        fromSide: currPiece.side,
        fromCoord: currPiece.coord,
        toSide: destSide,
        toCoord: destCoord,
        pieceId,
      };
      setGame(next);

      const finishTaxiRide = () => {
        setFlyingAnim(null);
        setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 420 });
        setGame((curr) => {
          const d = cloneState(curr);
          const movedPiece = d.pieces.find((pc) => pc.id === pieceId);
          const dp = d.players[owner.id];
          d.activeTaxiPieceId = null;
          if (!movedPiece || !dp) {
            advanceToNextTurn(d);
            return d;
          }
          const roleLabel = ROLE_META[movedPiece.role].label;
          const oldSide = movedPiece.side;
          const oldCoord = movedPiece.coord;
          const turfToll =
            oldSide !== destSide
              ? checkTurfTollEvent(destSide, dp.id, d.pieces, d.players)
              : null;
          if (oldSide !== destSide) {
            forfeitJobsForPieceOnSide(d, dp, movedPiece, oldSide);
          }
          movedPiece.side = destSide;
          movedPiece.coord = destCoord;
          dp.turnsTaken++;
          let tollNote: string | undefined;
          if (turfToll) {
            const liveOwner = d.players.find((pl) => pl.id === turfToll.turfOwner.id) ?? turfToll.turfOwner;
            applyCashDelta(d, dp, -turfToll.tollAmount, `Turf Toll on ${destSide}`);
            applyCashDelta(d, liveOwner, +turfToll.tollAmount, `Turf Toll from ${dp.name} on ${destSide}`);
            tollNote = `🚨 Turf Toll: -$${turfToll.tollAmount} to ${shortPlayerName(liveOwner)}`;
            triggerToast(`🚨 TURF TOLL: ${dp.name} paid $${turfToll.tollAmount} to ${liveOwner.name} on ${destSide}!`, 'info');
            d.logs.unshift({
              id: d.nextLogId++,
              round: d.round,
              turnText: `${dp.name} · Turf Toll`,
              message: `🚨 ${dp.name} took a taxi into ${liveOwner.name}'s locked turf on ${destSide} and paid a $${turfToll.tollAmount} street toll!`,
              tone: 'alert',
            });
          }
          d.lastOutcomeBanner = {
            side: destSide,
            coord: destCoord,
            role: movedPiece.role,
            label: `🚕 Taxi ride ($${GAME_CONFIG.TAXI_RIDE_COST}) from ${oldSide} ${oldCoord} — turn ended`,
            playerName: dp.name,
            tone: turfToll ? 'alert' : 'neutral',
            ...(tollNote ? { turfCutNote: tollNote } : {}),
          };
          d.logs.unshift({
            id: d.nextLogId++,
            round: d.round,
            turnText: `${dp.name} · T${dp.turnsTaken}`,
            message: `${roleLabel} took a $${GAME_CONFIG.TAXI_RIDE_COST} taxi from ${oldSide} ${oldCoord} → ${destSide} ${destCoord} (turn ended — no square action).`,
            tone: 'move',
          });
          // Turn ends immediately — no landing square outcome is triggered.
          advanceToNextTurn(d);
          return d;
        });
      };

      const stageEl = boardStageRef.current;
      if (fromEl && toEl && stageEl) {
        const stageRect = stageEl.getBoundingClientRect();
        const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        const artMeta = getPieceArtMeta(owner.crewTheme ?? currPiece.side, currPiece.role);
        setFlyingAnim({
          pieceId,
          icon: ROLE_META[currPiece.role].icon,
          label: `🚕 ${getPieceDisplayName(currPiece, ROLE_META[currPiece.role].label)}`,
          color: '#facc15',
          fromX: (r1.left + r1.width / 2 - stageRect.left) / cssScale,
          fromY: (r1.top + r1.height / 2 - stageRect.top) / cssScale,
          toX: (r2.left + r2.width / 2 - stageRect.left) / cssScale,
          toY: (r2.top + r2.height / 2 - stageRect.top) / cssScale,
          destSide,
          destCoord,
          artwork: artMeta?.src ?? null,
          artworkFaces: artMeta?.faces,
          customization: currPiece.customization,
          crewTheme: owner.crewTheme ?? currPiece.side,
          role: currPiece.role,
          durationMs: rideTotalMs,
        });
        schedule(
          () => scrollToQuadrant(destSide, 1000, undefined, owner.isCpu ? { aiAuto: true } : undefined),
          220,
        );
        schedule(finishTaxiRide, rideTotalMs + 120);
      } else {
        schedule(finishTaxiRide, 400);
      }
    },
    [schedule, scrollToQuadrant],
  );

  // Paced AI turn sequence:
  // 1. Show top banner "{Name}'s Turn" (no side name)
  // 2. Smoothly scroll (~2.4s) to the AI's quadrant (unless user manually scrolled!)
  // 3. Pause 2 seconds
  // 4. Draw card & show "{Name} Drew {Card}" popup with Watch Move / Continue
  useEffect(() => {
    if (
      showNewGameDraft ||
      celebration ||
      turfShiftQueue.length > 0 ||
      roundStandingsPopup ||
      (game.pendingJobPayouts &&
        game.pendingJobPayouts.length > 0 &&
        !game.pendingJobPayouts[0].isCpu &&
        (!activeRoom || game.pendingJobPayouts[0].playerId === (activeRoom.seats.find((s) => s.uid === authUser?.uid && !s.isCpu)?.playerId ?? -1))) ||
      game.phase !== 'NEED_DRAW'
    ) {
      return;
    }
    const p = currentPlayer(game);
    const canHostStepCpu =
      !activeRoom ||
      (activeRoom.status === 'active' &&
        Boolean(authUser) &&
        activeRoom.hostUid === authUser!.uid &&
        activeRoom.turnUid === authUser!.uid);
    if (!p || !p.isCpu || p.eliminated || !canHostStepCpu) {
      aiTurnStartedKeyRef.current = null;
      if (p && !p.isCpu) {
        userScrolledDuringAiTurnRef.current = false;
      }
      return;
    }

    const turnKey = `${game.round}-${game.turn}-${game.turnIndex}-${p.turnsTaken}`;
    if (aiTurnStartedKeyRef.current === turnKey) return;
    aiTurnStartedKeyRef.current = turnKey;

    const myPcs = playerPieces(game, p.id);
    const focusSide: Side = myPcs[0]?.side ?? p.homeSide;

    scrollToQuadrant(focusSide, AI_SCROLL_MS, () => {
      schedule(() => {
        const prev = gameRef.current;
        if (prev.phase !== 'NEED_DRAW') return;
        const cp = currentPlayer(prev);
        if (!cp.isCpu || cp.eliminated) return;

        const continueCpuDraw = (readyState: GameState) => {
          if (readyState.phase !== 'NEED_DRAW') return;
          const activeCp = currentPlayer(readyState);
          if (!activeCp.isCpu || activeCp.eliminated) return;

          const drawn = drawCardIntoState(readyState);
          const choice = chooseBestCpuMove(drawn, currentPlayer(drawn));
          const card = drawn.drawnCard!;
          const aiName = shortPlayerName(activeCp);

          const showCardAndAutoMove = (prompt: AiDrawPrompt) => {
            setAiDrawPrompt(prompt);
            schedule(() => {
              setAiDrawPrompt(null);
              if (prompt.pieceId !== null && prompt.dest) {
                performMove(prompt.pieceId, prompt.dest.side, prompt.dest.coord, true);
              } else {
                finishCpuTurnAfterResult();
              }
            }, 1620);
          };

          if (!choice) {
            const fallbackPiece = playerPieces(drawn, activeCp.id)[0];
            const side = fallbackPiece?.side ?? activeCp.homeSide;
            setGame({ ...drawn, phase: 'AWAITING_CHOICE' });
            scrollToQuadrant(side, 700, () => {
              showCardAndAutoMove({
                playerId: activeCp.id,
                name: aiName,
                color: activeCp.color,
                card,
                pieceId: null,
                dest: null,
                side,
              });
            }, { aiAuto: true });
            return;
          }

          drawn.selectedPieceId = choice.piece.id;
          setGame({ ...drawn, phase: 'AWAITING_CHOICE' });
          scrollToQuadrant(choice.piece.side, 600, () => {
            showCardAndAutoMove({
              playerId: activeCp.id,
              name: aiName,
              color: activeCp.color,
              card,
              pieceId: choice.piece.id,
              dest: choice.dest,
              side: choice.piece.side,
            });
          }, { aiAuto: true });
        };

        // Strict rule: AI must buy, upgrade, or shoot BEFORE drawing a card (shooting ends turn immediately)
        const dPre = cloneState(prev);
        const crewEvents = runCpuPreDraw(dPre, cp.id, { silentShotSfx: true });
        if (crewEvents.length > 0) {
          const cpuEndedTurnByShooting =
            dPre.players[cp.id].turnsTaken > prev.players[cp.id].turnsTaken ||
            dPre.phase === 'GAME_OVER';
          if (cpuEndedTurnByShooting) {
            const shotTargetsBefore = prev.pieces.filter((beforePc) => {
              if (beforePc.ownerId === cp.id) return false;
              const afterPc = dPre.pieces.find((x) => x.id === beforePc.id);
              return !afterPc || afterPc.shots > beforePc.shots;
            });
            const primaryTarget = shotTargetsBefore[0];
            const aiShooterBefore =
              primaryTarget && getSquadArmory(prev, cp).hasAnyWeapon
                ? prev.pieces.find(
                    (pc) =>
                      pc.ownerId === cp.id &&
                      (pc.role === 'Pimp' || pc.role === 'Kingpin') &&
                      pc.side === primaryTarget.side,
                  )
                : undefined;
            const showAiShotDone = () => {
              setGame(dPre);
              setCelebration({
                title:
                  shotTargetsBefore.length > 1
                    ? `${shortPlayerName(cp)} Fired an AK-47 Burst (${shotTargetsBefore.length} Hit)!`
                    : `${shortPlayerName(cp)} Shot an Outsider!`,
                items: crewEvents,
                accentColor: '#ef4444',
                autoCloseMs: 2800,
                onDone: () => setCelebration(null),
              });
            };
            if (aiShooterBefore && shotTargetsBefore.length > 0) {
              const runCpuBurst = (idx: number) => {
                const tgt = shotTargetsBefore[idx];
                if (!tgt) {
                  showAiShotDone();
                  return;
                }
                launchShootout(prev, aiShooterBefore, tgt, () => runCpuBurst(idx + 1));
              };
              scrollToQuadrant(
                primaryTarget.side,
                520,
                () => runCpuBurst(0),
                { aiAuto: true },
              );
              return;
            }
            showAiShotDone();
            return;
          }
          setGame(dPre);
          setCelebration({
            title: `${shortPlayerName(cp)} Built Their Crew!`,
            items: crewEvents,
            accentColor: cp.color,
            autoCloseMs: 2600,
            onDone: () => {
              setCelebration(null);
              continueCpuDraw(dPre);
            },
          });
          return;
        }

        continueCpuDraw(prev);
      }, AI_PAUSE_BEFORE_DRAW_MS);
    });
  }, [finishCpuTurnAfterResult, game, launchShootout, performMove, schedule, scrollToQuadrant, showNewGameDraft]);

  // Automatically scroll smoothly so Draw Card sits near the middle of the screen on your turn
  useEffect(() => {
    if (
      showNewGameDraft ||
      celebration ||
      turfShiftQueue.length > 0 ||
      roundStandingsPopup ||
      (game.pendingJobPayouts &&
        game.pendingJobPayouts.length > 0 &&
        !game.pendingJobPayouts[0].isCpu &&
        (!activeRoom || game.pendingJobPayouts[0].playerId === (activeRoom.seats.find((s) => s.uid === authUser?.uid && !s.isCpu)?.playerId ?? -1))) ||
      resultPopup ||
      aiDrawPrompt ||
      bossConfrontation ||
      shootout ||
      driveBy ||
      game.phase !== 'NEED_DRAW'
    ) {
      return;
    }
    const p = currentPlayer(game);
    if (!p || !isHumanTurnRef.current) {
      humanTurnScrollKeyRef.current = null;
      return;
    }

    const turnKey = `${game.round}-${game.turn}-${game.turnIndex}-${p.turnsTaken}`;
    if (humanTurnScrollKeyRef.current === turnKey) return;

    const id = window.setTimeout(() => {
      humanTurnScrollKeyRef.current = turnKey;
      scrollToDrawCard(850);
    }, 120);
    return () => window.clearTimeout(id);
  }, [
    aiDrawPrompt,
    bossConfrontation,
    celebration,
    driveBy,
    game,
    resultPopup,
    scrollToDrawCard,
    showNewGameDraft,
    turfShiftQueue.length,
  ]);

  const jobPayoutSoundKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const payouts = game.pendingJobPayouts;
    const isMyPaydayNow = Boolean(
      payouts &&
        payouts.length > 0 &&
        !payouts[0].isCpu &&
        (!activeRoom ||
          payouts[0].playerId ===
            (activeRoom.seats.find((s) => s.uid === authUser?.uid && !s.isCpu)?.playerId ?? -1)),
    );
    if (
      !isMyPaydayNow ||
      !payouts ||
      showNewGameDraft ||
      celebration ||
      resultPopup ||
      bossConfrontation
    ) {
      if (!payouts || payouts.length === 0) {
        jobPayoutSoundKeyRef.current = null;
      }
      return;
    }
    const key = `${game.round}-${game.turn}-${payouts.map((e) => `${e.playerId}-${e.pieceId}-${e.amount}`).join(',')}`;
    if (jobPayoutSoundKeyRef.current !== key) {
      jobPayoutSoundKeyRef.current = key;
      sfx.jobHooray();
    }
  }, [activeRoom, authUser, bossConfrontation, celebration, game.pendingJobPayouts, game.round, game.turn, resultPopup, showNewGameDraft]);

  const turfShiftSoundKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const activeShift = turfShiftQueue[0];
    if (
      !activeShift ||
      showIntro ||
      showNewGameDraft ||
      celebration ||
      resultPopup ||
      bossConfrontation ||
      shootout ||
      driveBy ||
      streetShowdown ||
      roundStandingsPopup ||
      game.pendingMystery ||
      (game.pendingJobPayouts &&
        game.pendingJobPayouts.length > 0 &&
        !game.pendingJobPayouts[0].isCpu &&
        (!activeRoom ||
          game.pendingJobPayouts[0].playerId ===
            (activeRoom.seats.find((s) => s.uid === authUser?.uid && !s.isCpu)?.playerId ?? -1)))
    ) {
      if (!activeShift) turfShiftSoundKeyRef.current = null;
      return;
    }
    const key = `${activeShift.side}-${activeShift.newOwnerName}-${activeShift.prevOwnerName ?? 'none'}-${turfShiftQueue.length}`;
    if (turfShiftSoundKeyRef.current !== key) {
      turfShiftSoundKeyRef.current = key;
      if (!activeShift.newOwnerIsCpu) {
        sfx.jobHooray();
      } else if (activeShift.prevOwnerName && !activeShift.prevOwnerIsCpu) {
        sfx.loss();
      } else {
        sfx.upgrade();
      }
    }
  }, [
    activeRoom,
    authUser,
    bossConfrontation,
    celebration,
    driveBy,
    game.pendingJobPayouts,
    game.pendingMystery,
    resultPopup,
    roundStandingsPopup,
    shootout,
    showIntro,
    showNewGameDraft,
    streetShowdown,
    turfShiftQueue,
  ]);

  const handleOpenNewGameDraft = useCallback(() => {
    clearTimers();
    setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 320 });
    setCryingPieceId(null);
    setPunchedPieceId(null);
    setShootout(null);
    setDriveBy(null);
    setStreetShowdown(null);
    setShowTurfRadar(false);
    setShowBuyModal(false);
    setShowShootModal(false);
    setShowDriveByModal(false);
    setShowUpgradeModal(false);
    setShowNewGameDraft(true);
  }, [clearTimers]);

  const handleCompleteNewGameDraft = useCallback(
    (slots: DraftSlot[]) => {
      clearTimers();
      aiTurnStartedKeyRef.current = null;
      humanTurnScrollKeyRef.current = null;
      userScrolledDuringAiTurnRef.current = false;
      setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 320 });
      setFlyingAnim(null);
      setBossConfrontation(null);
      setShootout(null);
      setDriveBy(null);
      setCryingPieceId(null);
      setPunchedPieceId(null);
      setAiDrawPrompt(null);
      setResultPopup(null);
      setCelebration(null);
      setTurfShiftQueue([]);
      skipNextTurfPopupRef.current = true;
      setShowBuyModal(false);
      setShowShootModal(false);
      setShowDriveByModal(false);
      setShowUpgradeModal(false);
      setShowPiecePicker(false);
      setUsingCar(false);
      setRidingCarPieceId(null);
      setShowCarRideCharModal(false);
      setShowCarRideSideModal(false);
      setShowTaxiCharModal(false);
      setShowTaxiSideModal(false);
      setCarBoarding(null);
      setActiveRoomId(null);
      setActiveRoom(null);
      lastSyncedSeqRef.current = -1;
      setShowNewGameDraft(false);
      setAiCount(Math.max(1, slots.length - 1));
      const newGame = createInitialGameFromDraft(slots, {
        avoidMysteryDeckId: gameRef.current.mysteryDeckId,
      });
      const deckEdition = getMysteryDeckEdition(newGame.mysteryDeckId);
      prevRoundRef.current = newGame.round;
      setRoundStandingsPopup(null);
      setGame(newGame);
      saveAutoSaveGame(newGame, Math.max(1, slots.length - 1));
      setSlotMetas(getAllSavedSlotMetas());
      triggerToast(`Dealt Mystery Deck #${deckEdition.id}: ${deckEdition.name}`, 'info');
      if (slots[0] && !slots[0].isCpu) {
        scrollToDrawCard(700);
      } else {
        scrollToTop(700, { aiAuto: true });
      }
    },
    [clearTimers, scrollToDrawCard, scrollToTop, triggerToast],
  );

  const handlePickCarRider = useCallback(
    (piece: Piece) => {
      const current = gameRef.current;
      const owner = current.players[piece.ownerId];
      if (!owner || !owner.hasCar) return;
      setShowCarRideCharModal(false);
      setGame((prev) => ({ ...prev, selectedPieceId: piece.id }));

      const startBoarding = () => {
        const cellEl = cellRefs.current.get(`${piece.side}:${piece.coord}`);
        const stageEl = boardStageRef.current;
        const artMeta = getPieceArtMeta(owner.crewTheme ?? piece.side, piece.role);
        const charName = getPieceDisplayName(piece, ROLE_META[piece.role].label);

        if (cellEl && stageEl) {
          const stageRect = stageEl.getBoundingClientRect();
          const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
          const r = cellEl.getBoundingClientRect();
          const fromX = (r.left + r.width / 2 - stageRect.left) / cssScale;
          const fromY = (r.top + r.height / 2 - stageRect.top) / cssScale;
          const colNum = parseInt(piece.coord[1] ?? '2', 10);
          // Park inside the same quadrant (right side for cols 1–2, left side for cols 3–4)
          const parkOffsetX = colNum <= 2 ? Math.min(115, r.width * 1.15) : -Math.min(115, r.width * 1.15);
          sfx.carBoard();
          setCarBoarding({
            pieceId: piece.id,
            name: charName,
            role: piece.role,
            icon: ROLE_META[piece.role].icon,
            color: owner.color,
            side: piece.side,
            coord: piece.coord,
            fromX,
            fromY,
            carX: fromX + parkOffsetX,
            carY: fromY + 6,
            artwork: artMeta?.src ?? null,
            artworkFaces: artMeta?.faces,
            crewTheme: owner.crewTheme ?? piece.side,
            carCustom: owner.carCustom,
          });
        } else {
          setRidingCarPieceId(piece.id);
          triggerToast(`${charName} is in the whip! Draw your card to drive`, 'info');
          scrollToDrawCard(500);
        }
      };

      scrollToQuadrant(piece.side, 650, startBoarding);
    },
    [scrollToDrawCard, scrollToQuadrant, triggerToast],
  );

  const handleCarBoardingComplete = useCallback(() => {
    setCarBoarding((current) => {
      if (current) {
        setRidingCarPieceId(current.pieceId);
        triggerToast(`${current.name} is in the whip! Draw your card to drive`, 'info');
      }
      return null;
    });
    scrollToDrawCard(750);
  }, [scrollToDrawCard, triggerToast]);

  const latestSavedMeta = useMemo(() => getLatestSavedSlotMeta(slotMetas), [slotMetas]);
  const savedSlotCount = useMemo(() => countSavedSlots(slotMetas), [slotMetas]);

  const handleSaveToSlot = useCallback(
    (slot: SaveSlotNumber, slotName: string) => {
      const current = gameRef.current;
      if (!current) return;
      const meta = saveGameToSlot(slot, current, aiCount, slotName);
      if (meta) {
        sfx.gain();
        setSaveFeedback(true);
        setSlotMetas(getAllSavedSlotMetas());
        setSaveSlotsModalTab(null);
        triggerToast(`Saved to Slot ${slot} ("${meta.slotName}") · Rd ${current.round}`);
        window.setTimeout(() => setSaveFeedback(false), 2400);
      } else {
        triggerToast('Could not save game to browser storage', 'info');
      }
    },
    [aiCount, triggerToast],
  );

  const handleApplyLoadedGame = useCallback(
    (payload: NonNullable<ReturnType<typeof loadGameFromSlot>>) => {
      clearTimers();
      aiTurnStartedKeyRef.current = null;
      humanTurnScrollKeyRef.current = null;
      userScrolledDuringAiTurnRef.current = false;
      setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 320 });
      setFlyingAnim(null);
      setBossConfrontation(null);
      setShootout(null);
      setCryingPieceId(null);
      setPunchedPieceId(null);
      setAiDrawPrompt(null);
      setResultPopup(null);
      setCelebration(null);
      setTurfShiftQueue([]);
      skipNextTurfPopupRef.current = true;
      setShowBuyModal(false);
      setShowShootModal(false);
      setShowUpgradeModal(false);
      setShowPiecePicker(false);
      setCharCustomizer(null);
      setCarCustomizerMode(null);
      setShowRulesModal(false);
      setShowCheckMoneyModal(false);
      setUsingCar(false);
      setRidingCarPieceId(null);
      setShowCarRideCharModal(false);
      setShowCarRideSideModal(false);
      setShowTaxiCharModal(false);
      setShowTaxiSideModal(false);
      setCarBoarding(null);
      setShowNewGameDraft(false);
      setShowIntro(false);
      setSaveSlotsModalTab(null);
      setActiveRoomId(null);
      setActiveRoom(null);
      lastSyncedSeqRef.current = -1;

      // Ensure a loaded save whose active player is CPU never stalls in a non-start phase
      const loadedGame = payload.game;
      for (const pl of loadedGame.players) {
        syncLegacySquadArmory(loadedGame, pl);
      }
      const loadedActive = currentPlayer(loadedGame);
      if (
        loadedActive?.isCpu &&
        loadedGame.phase !== 'NEED_DRAW' &&
        loadedGame.phase !== 'GAME_OVER'
      ) {
        advanceToNextTurn(loadedGame);
      }

      prevRoundRef.current = loadedGame.round;
      setRoundStandingsPopup(null);
      setAiCount(payload.aiCount);
      setGame(loadedGame);
      setSlotMetas(getAllSavedSlotMetas());
      sfx.jobHooray();
      triggerToast(
        `Loaded Slot ${payload.slot} ("${payload.meta.slotName}") · Rd ${loadedGame.round}`,
      );

      const active = currentPlayer(loadedGame);
      if (active && !active.isCpu) {
        scrollToDrawCard(700);
      } else {
        scrollToTop(700);
      }
    },
    [clearTimers, scrollToDrawCard, scrollToTop, triggerToast],
  );

  const handleLoadFromSlot = useCallback(
    (slot: SaveSlotNumber) => {
      const payload = loadGameFromSlot(slot);
      if (!payload) {
        triggerToast(`Slot ${slot} is empty or unreadable`, 'info');
        setSlotMetas(getAllSavedSlotMetas());
        return;
      }
      handleApplyLoadedGame(payload);
    },
    [handleApplyLoadedGame, triggerToast],
  );

  const handleDeleteSlot = useCallback(
    (slot: SaveSlotNumber) => {
      deleteSaveSlot(slot);
      setSlotMetas(getAllSavedSlotMetas());
      triggerToast(`Cleared Save Slot ${slot}`, 'info');
    },
    [triggerToast],
  );

  const handleLoadAutoSave = useCallback(() => {
    const payload = loadAutoSaveGame();
    if (!payload) {
      triggerToast('No auto-saved turn found', 'info');
      setSlotMetas(getAllSavedSlotMetas());
      return;
    }
    handleApplyLoadedGame(payload);
  }, [handleApplyLoadedGame, triggerToast]);

  const handleResumeGame = useCallback(() => {
    const latestPayload = loadLatestSavedGame();
    if (latestPayload) {
      handleApplyLoadedGame(latestPayload);
      setShowIntro(false);
      setShowNewGameDraft(false);
      triggerToast(
        `Resumed ${latestPayload.meta.slotName} · Round ${latestPayload.game.round}`,
      );
    } else {
      setShowIntro(false);
      setShowNewGameDraft(true);
    }
  }, [handleApplyLoadedGame, triggerToast]);

  const handleReturnToMainMenu = useCallback(() => {
    const current = gameRef.current;
    let didSave = false;
    if (!onlineRoomRef.current && current.phase !== 'GAME_OVER' && !showNewGameDraftRef.current) {
      const saved = saveAutoSaveGame(current, aiCountRef.current);
      setSlotMetas(getAllSavedSlotMetas());
      didSave = Boolean(saved);
    }
    clearTimers();
    setFlyingAnim(null);
    setBossConfrontation(null);
    setShootout(null);
    setDriveBy(null);
    setStreetShowdown(null);
    setSaveSlotsModalTab(null);
    setShowBuyModal(false);
    setShowShootModal(false);
    setShowDriveByModal(false);
    setShowUpgradeModal(false);
    setShowPiecePicker(false);
    setShowCheckMoneyModal(false);
    setShowMyJobsModal(false);
    setShowTurfRadar(false);
    setShowActivePiecesModal(false);
    setShowRulesModal(false);
    setShowArtPreview(false);
    setCharCustomizer(null);
    setCarCustomizerMode(null);
    setShowCarRideCharModal(false);
    setShowCarRideSideModal(false);
    setShowTaxiCharModal(false);
    setShowTaxiSideModal(false);
    setShowNewGameDraft(false);
    setSkipIntroOnMenuReturn(true);
    setShowIntro(true);
    if (didSave) {
      triggerToast('Game auto-saved · Main Menu');
    }
  }, [clearTimers, triggerToast]);

  const handleDrawCard = useCallback(() => {
    const prev = gameRef.current;
    if (prev.phase !== 'NEED_DRAW' || currentPlayer(prev).isCpu || !isHumanTurnRef.current) return;
    setShowBuyModal(false);
    setShowUpgradeModal(false);
    setUsingCar(false);
    const drawn = drawCardIntoState(prev);
    const cp = currentPlayer(drawn);
    const cpPieces = playerPieces(drawn, cp.id);
    const bookedTaxiPiece =
      drawn.activeTaxiPieceId !== null && drawn.activeTaxiPieceId !== undefined
        ? cpPieces.find((pc) => pc.id === drawn.activeTaxiPieceId)
        : undefined;
    let taxiHasMove = Boolean(bookedTaxiPiece && hasAnyTaxiMoveForPiece(drawn, bookedTaxiPiece));
    if (bookedTaxiPiece && !taxiHasMove) {
      cancelTaxiRideForPlayer(drawn, cp.id, 'No open taxi destination — auto-refund');
      triggerToast(`All ${drawn.drawnCard} squares are full — $${GAME_CONFIG.TAXI_RIDE_COST} taxi fare refunded!`, 'info');
      taxiHasMove = false;
    }

    const hasMove =
      taxiHasMove ||
      hasAnyLegalMoveForPlayer(drawn, cp.id) ||
      hasAnyCarMoveForPlayer(drawn, cp.id);
    setGame(drawn);

    if (!hasMove) {
      schedule(() => {
        setResultPopup({
          headline: `No Legal Move for ${drawn.drawnCard}`,
          subtext: "A piece can't stay on its current square — tap End Turn.",
          tone: 'neutral',
          buttonLabel: 'End Turn',
          onDone: () => {
            setResultPopup(null);
            setGame((curr) => {
              const next = cloneState(curr);
              advanceToNextTurn(next);
              return next;
            });
          },
        });
      }, 940);
      return;
    }

    // Wait for the 3D square card flip to finish landing onto the Discard Stack before advancing
    if (bookedTaxiPiece && taxiHasMove) {
      schedule(() => {
        setShowTaxiSideModal(true);
      }, 940);
      return;
    }

    const boardedPiece =
      ridingCarPieceId !== null
        ? cpPieces.find((pc) => pc.id === ridingCarPieceId)
        : undefined;
    if (boardedPiece && cp.hasCar) {
      schedule(() => {
        setShowCarRideSideModal(true);
      }, 940);
    } else if (cpPieces.length > 1 || cp.hasCar) {
      schedule(() => {
        setShowPiecePicker(true);
      }, 940);
    } else if (cpPieces[0]) {
      schedule(() => {
        scrollToQuadrant(cpPieces[0].side);
      }, 940);
    }
  }, [ridingCarPieceId, schedule, scrollToQuadrant, triggerToast]);

  // Keyboard shortcut: Space/Enter draws card
  useEffect(() => {
    if (
      showRulesModal ||
      showBuyModal ||
      showUpgradeModal ||
      showPiecePicker ||
      showActivePiecesModal ||
      showCarRideCharModal ||
      showCarRideSideModal ||
      showTaxiCharModal ||
      showTaxiSideModal ||
      carBoarding ||
      charCustomizer ||
      carCustomizerMode ||
      celebration ||
      aiDrawPrompt ||
      resultPopup ||
      roundStandingsPopup ||
      game.pendingMystery ||
      (game.pendingJobPayouts &&
        game.pendingJobPayouts.length > 0 &&
        !game.pendingJobPayouts[0].isCpu &&
        (!activeRoom ||
          game.pendingJobPayouts[0].playerId ===
            (activeRoom.seats.find((s) => s.uid === authUser?.uid && !s.isCpu)?.playerId ?? -1)))
    ) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (game.phase === 'NEED_DRAW' && isHumanTurnRef.current) {
          e.preventDefault();
          handleDrawCard();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeRoom,
    authUser,
    game.phase,
    game.pendingMystery,
    game.pendingJobPayouts,
    roundStandingsPopup,
    showRulesModal,
    showBuyModal,
    showUpgradeModal,
    showPiecePicker,
    showActivePiecesModal,
    showCarRideCharModal,
    showCarRideSideModal,
    showTaxiCharModal,
    showTaxiSideModal,
    carBoarding,
    charCustomizer,
    carCustomizerMode,
    celebration,
    aiDrawPrompt,
    resultPopup,
    handleDrawCard,
  ]);

  const activePlayer = currentPlayer(game);
  const myOnlineSeat =
    activeRoom && authUser
      ? activeRoom.seats.find((s) => s.uid === authUser.uid && !s.isCpu) ?? null
      : null;
  const humanPlayer =
    activeRoom && myOnlineSeat
      ? (game.players[myOnlineSeat.playerId ?? myOnlineSeat.seatIndex] ??
          game.players.find((p) => !p.isCpu) ??
          game.players[0])
      : (game.players.find((p) => !p.isCpu) ?? game.players[0]);
  const isHumanTurn = Boolean(
    activePlayer &&
      !activePlayer.isCpu &&
      game.phase !== 'GAME_OVER' &&
      (!activeRoom ||
        (Boolean(authUser) &&
          activeRoom.status === 'active' &&
          activeRoom.turnUid === authUser!.uid &&
          activePlayer.id === humanPlayer?.id)),
  );
  isHumanTurnRef.current = isHumanTurn;

  const hasMyPendingPayday = Boolean(
    game.pendingJobPayouts &&
      game.pendingJobPayouts.length > 0 &&
      !game.pendingJobPayouts[0].isCpu &&
      game.pendingJobPayouts[0].playerId === humanPlayer?.id,
  );

  // Outgoing state sync: only the client owning turnUid in Firestore pushes settled state transitions
  useEffect(() => {
    const room = onlineRoomRef.current;
    if (!room || room.status !== 'active' || !authUser) return;
    if (isApplyingRemoteRef.current) {
      isApplyingRemoteRef.current = false;
      return;
    }
    if (room.turnUid !== authUser.uid) return;
    if (game.phase === 'ANIMATING' || shootout || driveBy || bossConfrontation || streetShowdown) {
      return;
    }

    const sanitized = sanitizeGameForFirestore(game);
    const fingerprint = JSON.stringify(sanitized);
    if (fingerprint === lastOutgoingFingerprintRef.current) return;
    lastOutgoingFingerprintRef.current = fingerprint;

    const latestMsg =
      sanitized.logs[0]?.message ||
      sanitized.lastOutcomeBanner?.label ||
      `${shortPlayerName(activePlayer)} updated the board`;

    const timer = window.setTimeout(() => {
      syncPromiseRef.current = syncPromiseRef.current
        .then(async () => {
          const latestRoom = onlineRoomRef.current;
          if (!latestRoom || latestRoom.status !== 'active' || latestRoom.turnUid !== authUser.uid) {
            return;
          }
          const updatedRoom = await syncOnlineGameState({
            room: latestRoom,
            nextGame: sanitized,
            actorUser: authUser,
            eventMessage: latestMsg,
          });
          lastSyncedSeqRef.current = updatedRoom.stateSeq;
          onlineRoomRef.current = updatedRoom;
          setActiveRoom(updatedRoom);
        })
        .catch((err) => {
          console.error('Online state sync error:', err);
        });
    }, 220);

    return () => window.clearTimeout(timer);
  }, [activePlayer, authUser, bossConfrontation, driveBy, game, shootout, streetShowdown]);

  const myPieces = useMemo(
    () => (humanPlayer ? playerPieces(game, humanPlayer.id) : []),
    [game, humanPlayer],
  );
  const selectedPiece = useMemo(
    () => myPieces.find((pc) => pc.id === game.selectedPieceId) ?? myPieces[0],
    [game.selectedPieceId, myPieces],
  );

  useEffect(() => {
    if (game.phase !== 'NEED_MOVE' && usingCar) {
      setUsingCar(false);
    }
    if (
      ridingCarPieceId !== null &&
      (!isHumanTurn ||
        !humanPlayer?.hasCar ||
        (game.phase !== 'NEED_DRAW' && game.phase !== 'NEED_MOVE') ||
        !myPieces.some((pc) => pc.id === ridingCarPieceId))
    ) {
      setRidingCarPieceId(null);
      setShowCarRideSideModal(false);
    }
  }, [game.phase, humanPlayer?.hasCar, isHumanTurn, myPieces, ridingCarPieceId, usingCar]);

  const legalDests = useMemo(() => {
    if (!isHumanTurn || game.phase !== 'NEED_MOVE' || !selectedPiece) return [];
    return usingCar
      ? getCarDestinations(game, selectedPiece)
      : getLegalDestinations(game, selectedPiece);
  }, [game, isHumanTurn, selectedPiece, usingCar]);

  const canUseCar = Boolean(
    isHumanTurn &&
      humanPlayer?.hasCar &&
      game.phase === 'NEED_MOVE' &&
      hasAnyCarMoveForPlayer(game, activePlayer.id),
  );

  const playerIsStuck = Boolean(
    isHumanTurn &&
      game.phase === 'NEED_MOVE' &&
      !hasAnyLegalMoveForPlayer(game, activePlayer.id) &&
      !hasAnyCarMoveForPlayer(game, activePlayer.id),
  );

  const handlePlaceBodyguard = useCallback(
    (destSide: Side, destCoord: Coord) => {
      const prev = gameRef.current;
      if (prev.phase !== 'POSITIONING_BG' || !prev.positioningBg) return;
      const bgId = prev.positioningBg.selectedBgId;
      const bg = prev.pieces.find((pc) => pc.id === bgId);
      if (!bg) return;
      const owner = prev.players[bg.ownerId];
      if (!owner) return;

      const fromEl = cellRefs.current.get(`${bg.side}:${bg.coord}`);
      const toEl = cellRefs.current.get(`${destSide}:${destCoord}`);

      const next = cloneState(prev);
      next.phase = 'ANIMATING';
      next.positioningBg = null;
      next.lastTrail = {
        fromSide: bg.side,
        fromCoord: bg.coord,
        toSide: destSide,
        toCoord: destCoord,
        pieceId: bg.id,
      };
      setGame(next);

      const finish = () => {
        setFlyingAnim(null);
        setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 360 });
        setGame((curr) => {
          const d = cloneState(curr);
          const targetBg = d.pieces.find((pc) => pc.id === bgId);
          const dp = d.players[owner.id];
          if (targetBg && dp) {
            const oldSide = targetBg.side;
            const oldCoord = targetBg.coord;
            const turfToll =
              oldSide !== destSide
                ? checkTurfTollEvent(destSide, dp.id, d.pieces, d.players)
                : null;
            targetBg.side = destSide;
            targetBg.coord = destCoord;
            let tollNote: string | undefined;
            if (turfToll) {
              const liveOwner = d.players.find((pl) => pl.id === turfToll.turfOwner.id) ?? turfToll.turfOwner;
              applyCashDelta(d, dp, -turfToll.tollAmount, `Turf Toll on ${destSide}`);
              applyCashDelta(d, liveOwner, +turfToll.tollAmount, `Turf Toll from ${dp.name} on ${destSide}`);
              tollNote = `🚨 Turf Toll: -$${turfToll.tollAmount} to ${shortPlayerName(liveOwner)}`;
              triggerToast(`🚨 TURF TOLL: ${dp.name} paid $${turfToll.tollAmount} to ${liveOwner.name} on ${destSide}!`, 'info');
              d.logs.unshift({
                id: d.nextLogId++,
                round: d.round,
                turnText: `${dp.name} · Turf Toll`,
                message: `🚨 ${dp.name}'s Bodyguard stepped into ${liveOwner.name}'s locked turf on ${destSide} and paid a $${turfToll.tollAmount} street toll!`,
                tone: 'alert',
              });
            }
            d.lastOutcomeBanner = {
              side: destSide,
              coord: destCoord,
              role: targetBg.role,
              label: `Repositioned Bodyguard to ${destSide} ${destCoord} — turn ended (no square effect)`,
              playerName: dp.name,
              tone: turfToll ? 'alert' : 'neutral',
              ...(tollNote ? { turfCutNote: tollNote } : {}),
            };
            d.logs.unshift({
              id: d.nextLogId++,
              round: d.round,
              turnText: `${dp.name} · T${dp.turnsTaken}`,
              message: `Repositioned Bodyguard from ${oldSide} ${oldCoord} → ${destSide} ${destCoord} (turn ended — no square effect).`,
              tone: 'move',
            });
          }
          // Turn ends immediately — bodyguard does NOT trigger the destination square's effect.
          if (!checkWinner(d)) {
            advanceToNextTurn(d);
          }
          return d;
        });
      };

      const stageEl = boardStageRef.current;
      if (fromEl && toEl && stageEl) {
        const stageRect = stageEl.getBoundingClientRect();
        const cssScale = stageEl.offsetWidth > 0 ? stageRect.width / stageEl.offsetWidth : 1;
        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        const bgArtMeta = getPieceArtMeta(owner.crewTheme ?? bg.side, bg.role);
        setFlyingAnim({
          pieceId: bg.id,
          icon: ROLE_META.BG.icon,
          label: getPieceDisplayName(bg, 'Bodyguard'),
          color: owner.color,
          fromX: (r1.left + r1.width / 2 - stageRect.left) / cssScale,
          fromY: (r1.top + r1.height / 2 - stageRect.top) / cssScale,
          toX: (r2.left + r2.width / 2 - stageRect.left) / cssScale,
          toY: (r2.top + r2.height / 2 - stageRect.top) / cssScale,
          destSide,
          destCoord,
          artwork: bgArtMeta?.src ?? null,
          artworkFaces: bgArtMeta?.faces,
          customization: bg.customization,
          crewTheme: owner.crewTheme ?? bg.side,
          role: bg.role,
          durationMs: GAME_CONFIG.MOVE_ANIM_MS,
        });
        schedule(finish, GAME_CONFIG.MOVE_ANIM_MS + 40);
      } else {
        schedule(finish, 120);
      }
    },
    [schedule],
  );

  const handlePlaceFreeHit = useCallback(
    (destSide: Side, destCoord: Coord) => {
      const prev = gameRef.current;
      if (prev.phase !== 'PLACING_FREE_HIT' || !prev.placingFreeHit) return;
      const { playerId, side: targetSide, pieceName } = prev.placingFreeHit;
      const targetSideHasOpen = COORDS.some((c) => piecesAt(prev, targetSide, c).length < 2);
      if (targetSideHasOpen && destSide !== targetSide) {
        triggerToast(`Pick an open square on ${targetSide} Side for ${pieceName}.`, 'info');
        return;
      }
      if (piecesAt(prev, destSide, destCoord).length >= 2) {
        triggerToast(`${destSide} ${destCoord} already has 2 pieces — pick an open square.`, 'info');
        return;
      }

      sfx.upgrade();
      setGame((curr) => {
        if (curr.phase !== 'PLACING_FREE_HIT' || !curr.placingFreeHit) return curr;
        const d = cloneState(curr);
        const dp = d.players[playerId];
        if (!dp) {
          d.placingFreeHit = null;
          enterPostMoveOrAdvance(d, d.players[d.turnIndex]);
          return d;
        }
        const newPieceId = d.nextPieceId++;
        d.pieces.push({
          id: newPieceId,
          ownerId: dp.id,
          role: 'HIT',
          side: destSide,
          coord: destCoord,
          shots: 0,
          customName: pieceName,
          customization: createDefaultPieceCustomization(dp.crewTheme, 'HIT'),
        });
        d.selectedPieceId = newPieceId;
        d.placingFreeHit = null;
        d.lastOutcomeBanner = {
          side: destSide,
          coord: destCoord,
          role: 'HIT',
          label: `Free H.I.T. (${pieceName}) placed on ${destSide} ${destCoord}!`,
          playerName: dp.name,
          tone: 'gain',
        };
        d.logs.unshift({
          id: d.nextLogId++,
          round: d.round,
          turnText: `${dp.name} · T${dp.turnsTaken}`,
          message: `${dp.name} placed FREE H.I.T. (${pieceName}) on ${destSide} ${destCoord}!`,
          tone: 'gain',
        });
        if (!checkWinner(d)) {
          enterPostMoveOrAdvance(d, dp);
        }
        return d;
      });
    },
    [triggerToast],
  );

  const handleCellClick = (side: Side, coord: Coord) => {
    if (!isHumanTurn) return;
    if (game.phase === 'POSITIONING_BG') {
      handlePlaceBodyguard(side, coord);
      return;
    }
    if (game.phase === 'PLACING_FREE_HIT') {
      handlePlaceFreeHit(side, coord);
      return;
    }
    const ownPieceHere = game.pieces.find(
      (pc) => pc.ownerId === activePlayer.id && pc.side === side && pc.coord === coord,
    );
    if (game.phase === 'NEED_DRAW' || game.phase === 'POST_MOVE') {
      if (ownPieceHere) {
        setGame((prev) => ({ ...prev, selectedPieceId: ownPieceHere.id }));
        setCharCustomizer({ mode: 'edit', piece: ownPieceHere });
      }
      return;
    }
    if (game.phase !== 'NEED_MOVE') return;
    const legal = legalDests.find((d) => d.side === side && d.coord === coord);
    if (legal && selectedPiece) {
      if (legal.moveType === 'car_ride') {
        performCarRide(selectedPiece.id, side, coord);
      } else {
        performMove(selectedPiece.id, side, coord, false);
      }
      return;
    }
    if (ownPieceHere) {
      if (selectedPiece?.id === ownPieceHere.id) {
        setCharCustomizer({ mode: 'edit', piece: ownPieceHere });
      } else {
        setGame((prev) => ({ ...prev, selectedPieceId: ownPieceHere.id }));
      }
    }
  };

  const canBuyOrUpgrade = Boolean(isHumanTurn && game.phase === 'NEED_DRAW');
  const winner =
    game.phase === 'GAME_OVER' && game.winnerId !== null ? game.players[game.winnerId] : null;

  const turnStatusText = (() => {
    if (game.phase === 'GAME_OVER') {
      return winner ? `${winner.name} wins with ${formatMoney(winner.cash)}!` : 'All players eliminated.';
    }
    if (activePlayer.isCpu) return `${shortPlayerName(activePlayer)} is taking their turn…`;
    if (game.phase === 'NEED_DRAW') {
      return `${shortPlayerName(activePlayer)}: Buy or Upgrade pieces first if you want, then tap the Draw Pile card deck.`;
    }
    if (game.phase === 'NEED_MOVE') {
      if (usingCar && selectedPiece) {
        return `🚗 Car Ride: pick any piece & tap a glowing blue [${game.drawnCard}] square on ANY side (ends turn, no square action).`;
      }
      if (playerIsStuck) {
        return `No legal moves for [${game.drawnCard}].`;
      }
      return humanPlayer?.hasCar
        ? `Drew [${game.drawnCard}] — tap a glowing square, or tap Use Car to drive ANY piece anywhere.`
        : `Drew [${game.drawnCard}] — select a piece & tap a glowing square.`;
    }
    if (game.phase === 'POSITIONING_BG') return 'Position Bodyguard — click any square on any side (ends turn, no square effect).';
    if (game.phase === 'PLACING_FREE_HIT' && game.placingFreeHit) {
      return `Free H.I.T. (${game.placingFreeHit.pieceName}) — tap any open square (max 2 per spot) to place her.`;
    }
    if (game.phase === 'ANIMATING') {
      return flyingAnim?.carMode
        ? `🚗 Driving to ${flyingAnim.destSide} ${flyingAnim.destCoord}…`
        : 'Moving piece…';
    }
    if (game.phase === 'AWAITING_CHOICE') return 'Make your choice in the popup.';
    return `${shortPlayerName(activePlayer)} finished move.`;
  })();

  const buySide: Side = selectedPiece?.side ?? humanPlayer?.homeSide ?? 'East';

  const upgradeablePieces = myPieces
    .map((pc) => ({ piece: pc, upg: getUpgradeCost(pc.side, pc.role) }))
    .filter((item): item is { piece: typeof item.piece; upg: NonNullable<typeof item.upg> } =>
      Boolean(item.upg),
    );

  const showAiBanner = Boolean(activePlayer?.isCpu && game.phase !== 'GAME_OVER');
  const activeDeckEdition = getMysteryDeckEdition(game.mysteryDeckId);
  const onlineYourTurnCount = useMemo(
    () =>
      authUser
        ? myOnlineRooms.filter((r) => r.status === 'active' && r.turnUid === authUser.uid).length
        : 0,
    [authUser, myOnlineRooms],
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#0c0e14] pb-40 text-[#f3f5fa]">
      {/* Sticky Header — Clean, Uncrowded 5-Action Bar */}
      <header
        ref={headerRef}
        className="sticky top-0 z-30 border-b border-[#2f3447] bg-[#161923]/95 px-2 py-2 backdrop-blur-sm sm:px-3"
      >
        <div className="mx-auto grid max-w-[980px] grid-cols-5 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleReturnToMainMenu}
            title="Auto-save and return to Main Menu"
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl border border-[#2f3447] bg-[#1f2330] px-1 py-1.5 text-[9.5px] font-black uppercase tracking-wide text-[#f3f5fa] transition-all hover:border-[#f5b942] hover:bg-[#2a2f42] active:scale-[0.96] sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-[11px]"
          >
            <Home className="h-3.5 w-3.5 shrink-0 text-[#f5b942]" />
            <span className="truncate">Menu</span>
          </button>

          <button
            type="button"
            onClick={() => setSaveSlotsModalTab('save')}
            title="Choose Slot 1, 2, or 3 and save your game"
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 text-[9.5px] font-black uppercase tracking-wide transition-all active:scale-[0.96] sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-[11px] ${
              saveFeedback
                ? 'border-emerald-400 bg-emerald-950 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.5)]'
                : 'border-[#f5b942] bg-gradient-to-r from-[#2c1a0e] via-[#3d2714] to-[#25150a] text-[#fde047] hover:border-[#fde047] hover:brightness-110'
            }`}
          >
            <Save className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{saveFeedback ? 'Saved!' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowActivePiecesModal(true)}
            title="View all of your active characters, stats, jobs, and jump to any quadrant"
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl border border-[#f5b942]/75 bg-[#2a2211]/90 px-1 py-1.5 text-[9.5px] font-black uppercase tracking-wide text-[#fde047] transition-all hover:border-[#facc15] hover:bg-[#382d16] active:scale-[0.96] sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-[11px]"
          >
            <span className="text-xs leading-none">👥</span>
            <span className="truncate">Crew ({myPieces.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMyJobsModal(true)}
            title="View your active periodic jobs across all sides"
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl border border-amber-400/75 bg-amber-950/80 px-1 py-1.5 text-[9.5px] font-black uppercase tracking-wide text-amber-200 transition-all hover:border-amber-300 hover:bg-amber-900 active:scale-[0.96] sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-[11px]"
          >
            <span className="text-xs leading-none">💼</span>
            <span className="truncate">
              Jobs ({humanPlayer ? getAllActiveJobsForPlayer(humanPlayer).length : 0})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowTurfRadar(true)}
            title="View full-city Birds-Eye Radar, territory dominance & piece tracking"
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl border border-amber-400/80 bg-gradient-to-r from-amber-950/90 to-purple-950/90 px-1 py-1.5 text-[9.5px] font-black uppercase tracking-wide text-amber-200 transition-all hover:border-amber-300 hover:brightness-110 active:scale-[0.96] sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-[11px]"
          >
            <span className="text-xs leading-none">🛰️</span>
            <span className="truncate">Radar</span>
          </button>
        </div>

        {/* Persistent colorful AI Turn Banner (ONLY player short name — no N/S/E/W!) */}
        {showAiBanner && activePlayer && (
          <div
            className="mx-auto mt-2 flex max-w-[980px] items-center justify-center rounded-xl border-2 px-4 py-2 text-center shadow-lg"
            style={{
              borderColor: activePlayer.color,
              background:
                'linear-gradient(90deg, rgba(42,26,62,0.96) 0%, rgba(22,35,58,0.96) 50%, rgba(19,43,36,0.96) 100%)',
            }}
          >
            <span
              className="mr-2 inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: activePlayer.color }}
            />
            <span className="font-display text-sm font-extrabold tracking-wide text-white">
              {shortPlayerName(activePlayer)}&apos;s Turn
            </span>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[980px] px-2.5 pt-2.5">
        {/* Top Setup Bar / Active Online Room Bar */}
        <section className="mb-2.5 rounded-[12px] border border-[#2f3447] bg-[#161923] px-3 py-2.5">
          {activeRoom ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-black uppercase ${
                    isMyOnlineTurnNow
                      ? 'border-[#22c55e] bg-emerald-950/90 text-emerald-300'
                      : 'border-[#38bdf8]/55 bg-[#122032] text-[#7dd3fc]'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>{activeRoom.name}</span>
                  <span className="font-mono text-[#fde047]">· {activeRoom.roomId}</span>
                </span>

                <span className="text-xs font-extrabold text-white">
                  {game.phase === 'GAME_OVER'
                    ? 'Match Finished'
                    : isMyOnlineTurnNow
                      ? '🔔 Your Turn!'
                      : `⏳ Waiting on ${shortPlayerName(activePlayer)}…`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await requestNotificationPermission();
                      if (res === 'granted') {
                        sfx.jobHooray();
                        triggerToast('Turn alerts enabled!');
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-[8px] border border-[#f5b942]/70 bg-[#272013] px-2.5 py-1.5 text-[11px] font-black uppercase text-[#fde047] hover:brightness-110"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    <span>Turn Alerts</span>
                  </button>
                )}
                {notificationPermission === 'granted' && (
                  <span className="inline-flex items-center gap-1 rounded-[8px] border border-emerald-400/40 bg-emerald-950/40 px-2 py-1 text-[10.5px] font-bold text-emerald-300">
                    <Bell className="h-3 w-3" />
                    <span>Alerts On</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setShowOnlineModal(true)}
                  className="rounded-[8px] border border-[#38bdf8]/65 bg-[#13263a] px-3 py-1.5 text-[11px] font-black uppercase text-[#7dd3fc] hover:brightness-110"
                >
                  Games / Invite
                </button>
                <button
                  type="button"
                  onClick={handleOpenNewGameDraft}
                  className="rounded-[8px] border border-[#2f3447] bg-[#1f2330] px-3 py-1.5 text-[11px] font-bold text-[#cbd5e1] hover:text-white"
                >
                  Solo Mode
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {humanPlayer && (
                  <div
                    className="inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[12px] font-bold text-white"
                    style={{
                      borderColor: CREW_THEME_META[humanPlayer.crewTheme ?? humanPlayer.homeSide].borderHex,
                      backgroundColor: CREW_THEME_META[humanPlayer.crewTheme ?? humanPlayer.homeSide].bgTint,
                    }}
                  >
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: humanPlayer.color }}
                    />
                    <span>
                      {CREW_THEME_META[humanPlayer.crewTheme ?? humanPlayer.homeSide].label} ·{' '}
                      {humanPlayer.homeSide}
                    </span>
                  </div>
                )}

                <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#f3f5fa]">
                  <span>AI:</span>
                  <select
                    value={aiCount}
                    onChange={(e) => setAiCount(parseInt(e.target.value, 10))}
                    className="rounded-[8px] border border-[#2f3447] bg-[#1f2330] px-2.5 py-1.5 text-[12.5px] font-semibold text-[#f3f5fa] focus:border-[#f5b942] focus:outline-none"
                  >
                    <option value={7}>7 AIs (8P)</option>
                    <option value={6}>6 AIs (7P)</option>
                    <option value={5}>5 AIs (6P)</option>
                    <option value={4}>4 AIs (5P)</option>
                    <option value={3}>3 AIs (4P)</option>
                    <option value={2}>2 AIs (3P)</option>
                    <option value={1}>1 AI (2P)</option>
                  </select>
                </label>

                <span
                  className="text-[11.5px] font-semibold text-[#98a0b8]"
                  title={activeDeckEdition.tagline}
                >
                  <span aria-hidden="true" className="mr-1.5 text-[#3a4158]">·</span>
                  <span className="font-bold text-[#f5b942]">Deck #{activeDeckEdition.id}</span>
                  <span className="mx-1" aria-hidden="true">·</span>
                  <span>{activeDeckEdition.name}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowOnlineModal(true)}
                  className="rounded-[9px] border border-[#38bdf8]/75 bg-[#122638] px-3.5 py-2 text-[12px] font-extrabold text-[#7dd3fc] transition-transform hover:brightness-110 active:scale-[0.97]"
                >
                  🌐 Host / Join Online
                </button>
                <button
                  type="button"
                  onClick={handleOpenNewGameDraft}
                  className="rounded-[9px] bg-[#f5b942] px-4 py-2 text-[12.5px] font-extrabold text-[#111] transition-transform hover:bg-[#f7c660] active:scale-[0.97]"
                >
                  🎲 New Solo Game
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Players Strip (scroll target for ↑ Players & Draw) */}
        <section
          id="players-strip"
          className="mb-2.5 grid scroll-mt-24 grid-cols-2 gap-1.5 sm:grid-cols-4"
        >
          {game.players.map((p, idx) => {
            const isActive = idx === game.turnIndex && game.phase !== 'GAME_OVER';
            const crew = playerPieces(game, p.id);
            const jobs = getAllActiveJobsForPlayer(p);
            const firstJob = jobs[0];
            return (
              <div
                key={p.id}
                className={`rounded-[10px] border px-2.5 py-2 ${
                  p.eliminated
                    ? 'border-[#2f3447] bg-[#161923] opacity-40'
                    : isActive
                      ? 'border-[#f5b942] bg-[#161923] shadow-[0_0_0_1px_#f5b942]'
                      : 'border-[#2f3447] bg-[#161923]'
                }`}
              >
                <div className="flex items-start justify-between gap-1 text-[12px] font-extrabold">
                  <span className="leading-tight text-white">
                    <span
                      aria-hidden="true"
                      className="mr-1.5 inline-block h-[9px] w-[9px] rounded-full align-middle"
                      style={{ backgroundColor: p.color }}
                    />
                    {p.name}
                  </span>
                  <span
                    className={`shrink-0 text-right font-mono text-[12px] font-extrabold leading-tight tabular-nums ${
                      p.eliminated
                        ? 'text-[#98a0b8]'
                        : p.cash < 0
                          ? 'text-[#e74c3c]'
                          : 'text-[#2ecc71]'
                    }`}
                  >
                    {p.eliminated
                      ? 'OUT'
                      : p.cash < 0
                        ? `${formatMoney(p.cash)} / -$${Math.abs(GAME_CONFIG.DEBT_LIMIT)}`
                        : formatMoney(p.cash)}
                  </span>
                </div>

                <div className="mt-1.5 space-y-1 text-[11px] text-[#98a0b8]">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-bold text-[#cbd5e1]">Crew ({crew.length})</span>
                    <div className="flex items-center gap-1.5">
                      {p.hasCar && (
                        <span
                          title={
                            p.carCustom?.carName?.trim() ||
                            PIMP_MOBILE_STYLES[p.crewTheme ?? p.homeSide]?.modelName ||
                            'Pimp Mobile'
                          }
                          className="inline-flex items-center"
                        >
                          <PimpMobileCar
                            theme={p.crewTheme ?? p.homeSide}
                            custom={p.carCustom}
                            className="h-4.5 w-auto"
                          />
                        </span>
                      )}
                      {p.skipNextTurn && (
                        <span className="rounded bg-[#e74c3c]/20 px-1 py-0.5 text-[9.5px] font-bold text-[#ff8a80]">
                          Skip Next
                        </span>
                      )}
                    </div>
                  </div>

                  {crew.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {SIDES.map((side) => {
                        const sideCrew = crew.filter((pc) => pc.side === side);
                        if (sideCrew.length === 0) return null;
                        const acc = SIDE_ACCENT[side];
                        return (
                          <div
                            key={side}
                            className={`rounded-[7px] border px-1.5 py-1 ${acc.ring} ${acc.tint}`}
                          >
                            <button
                              type="button"
                              onClick={() => scrollToQuadrant(side)}
                              title={`Jump to ${side} Side`}
                              className={`mb-0.5 flex w-full items-center justify-between gap-1.5 font-mono text-[9px] font-black uppercase leading-none tracking-wide ${acc.text} hover:brightness-125`}
                            >
                              <span>{side}</span>
                              <span className="opacity-85">({sideCrew.length})</span>
                            </button>
                            <div className="flex flex-wrap items-end gap-1">
                              {sideCrew.map((pc) => {
                                const artTheme = p.crewTheme ?? pc.side;
                                const art = getPieceArtwork(artTheme, pc.role);
                                const label = getPieceDisplayName(pc, ROLE_META[pc.role].label);
                                const isMine = humanPlayer?.id === p.id;
                                return (
                                  <button
                                    key={pc.id}
                                    type="button"
                                    onClick={() => {
                                      if (isMine) {
                                        setGame((prev) => ({ ...prev, selectedPieceId: pc.id }));
                                      }
                                      scrollToQuadrant(pc.side);
                                    }}
                                    title={`${CREW_THEME_META[artTheme].shortLabel} · ${label} · ${pc.side} ${pc.coord}`}
                                    className="flex flex-col items-center rounded px-0.5 transition-transform hover:scale-105 active:scale-95"
                                  >
                                    {art ? (
                                      <img
                                        src={art}
                                        alt={`${label} (${pc.side} ${pc.coord})`}
                                        className="h-7 w-auto object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]"
                                      />
                                    ) : (
                                      <span className="text-[13px] leading-none">
                                        {ROLE_META[pc.role].icon}
                                      </span>
                                    )}
                                    <span className="mt-0.5 font-mono text-[8px] font-bold leading-none text-[#e2e8f0]/90">
                                      {pc.coord}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {firstJob && (
                  <div className="mt-1 truncate text-[10.5px] font-bold text-[#f5b942]">
                    Jobs ({jobs.length}): {firstJob.side}{' '}
                    {firstJob.val >= 0 ? `+$${firstJob.val}` : `-$${Math.abs(firstJob.val)}`}/
                    {firstJob.interval}t
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Drawn Coordinate Card & Turn Action Buttons */}
        <section
          id="draw-card-panel"
          className="mb-2.5 rounded-[12px] border border-[#2f3447] bg-[#161923] px-3 py-2.5"
        >
          <div
            className={`mb-1.5 flex items-center justify-between rounded-[10px] border-[1.5px] px-3 py-2 ${
              game.drawnCard
                ? 'border-[#f5b942] bg-[#211b10]'
                : 'border-[#2f3447] bg-[#10131c]'
            }`}
          >
            <span className="text-[12.5px] font-extrabold uppercase tracking-wide text-[#98a0b8]">
              Drawn Coordinate Card
            </span>
            <span className="font-mono text-[26px] font-black leading-none tracking-wider text-[#f5b942]">
              {game.drawnCard ?? '—'}
            </span>
          </div>

          <div ref={cardDeckWrapRef}>
            <CardDeckStage
              deckCount={game.deck.length}
              discardPile={game.discardPile ?? []}
              canDraw={isHumanTurn && game.phase === 'NEED_DRAW'}
              onDrawCard={handleDrawCard}
            />
          </div>

          {activeRoom && !isHumanTurn && game.phase !== 'GAME_OVER' && (
            <div className="mb-2 rounded-xl border border-[#38bdf8]/45 bg-[#112031] px-3 py-2 text-center text-xs font-bold text-[#7dd3fc]">
              Waiting on <strong className="text-white">{shortPlayerName(activePlayer)}</strong> to take their turn…
            </div>
          )}

          <div className="mb-2.5 text-[12px] font-semibold text-[#d3d9eb]">{turnStatusText}</div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => canBuyOrUpgrade && setShowBuyModal(true)}
              disabled={!canBuyOrUpgrade}
              title={
                !canBuyOrUpgrade && isHumanTurn
                  ? 'Strict rule: buy crew, guns, bullets, or cars BEFORE drawing a card'
                  : undefined
              }
              className={`rounded-[12px] border-2 px-4 py-3.5 text-[15px] font-black uppercase tracking-wide transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:text-[16px] ${
                canBuyOrUpgrade
                  ? 'border-[#2ecc71]/70 bg-gradient-to-br from-[#193829] to-[#12261d] text-[#4ade80] shadow-[0_6px_18px_rgba(46,204,113,0.22)] hover:brightness-110'
                  : 'border-[#2f3447] bg-[#1f2330] text-[#f3f5fa]'
              }`}
            >
              💰 Buy
            </button>
            <button
              type="button"
              onClick={() => canBuyOrUpgrade && setShowUpgradeModal(true)}
              disabled={!canBuyOrUpgrade}
              title={
                !canBuyOrUpgrade && isHumanTurn
                  ? 'Strict rule: buy or upgrade pieces BEFORE drawing a card'
                  : undefined
              }
              className={`rounded-[12px] border-2 px-4 py-3.5 text-[15px] font-black uppercase tracking-wide transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:text-[16px] ${
                canBuyOrUpgrade
                  ? 'border-[#f5b942]/75 bg-gradient-to-br from-[#332712] to-[#21190b] text-[#fde047] shadow-[0_6px_18px_rgba(245,185,66,0.22)] hover:brightness-110'
                  : 'border-[#2f3447] bg-[#1f2330] text-[#f3f5fa]'
              }`}
            >
              ⬆️ Upgrade Piece
            </button>
          </div>

          {(() => {
            const armory = getSquadArmory(game, humanPlayer);
            const ownsGun = armory.hasAnyWeapon;
            const ownsAk47 = armory.hasAk47;
            const totalBullets = armory.bullets;
            const squadShooters = myPieces.filter((pc) => canRoleUseGun(pc.role));
            const sameSideTargetsCount = ownsGun
              ? squadShooters.reduce(
                  (sum, pc) =>
                    sum + getShootableTargetsForPiece(game, humanPlayer?.id ?? 0, pc.id).length,
                  0,
                )
              : 0;
            const shootBtnEnabled = Boolean(canBuyOrUpgrade && ownsGun && squadShooters.length > 0);
            return (
              <button
                type="button"
                disabled={!shootBtnEnabled}
                onClick={() => {
                  if (!shootBtnEnabled) return;
                  setRidingCarPieceId(null);
                  setShowShootModal(true);
                }}
                title={
                  !ownsGun
                    ? 'Buy a Squad Gun ($3,000) or Squad AK-47 ($6,000) in 💰 Buy — shared by Pimps, Bodyguards, Bottom Bitches & Kingpins'
                    : squadShooters.length === 0
                      ? 'You must have a Pimp, Bodyguard, Bottom Bitch, or Kingpin on a side to use a gun (H.I.T.s & Hoes cannot)'
                      : !canBuyOrUpgrade
                        ? 'Strict rule: Shoot Outsider must be clicked BEFORE drawing a card (ends turn immediately)'
                        : ownsAk47
                          ? 'Your Pimp, BG, BB, or Kingpin on a side can fire your shared AK-47 at up to 3 different same-side rivals before drawing (ends turn immediately)'
                          : 'Your Pimp, BG, BB, or Kingpin on a side can shoot 1 rival on that same side before drawing (ends turn immediately)'
                }
                className={`mt-2.5 flex min-h-[48px] w-full flex-wrap items-center justify-between gap-2 rounded-[12px] border-2 px-4 py-2.5 text-left transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
                  shootBtnEnabled
                    ? 'border-[#ef4444]/85 bg-gradient-to-r from-[#4b141a] via-[#361117] to-[#240d11] text-white shadow-[0_6px_18px_rgba(239,68,68,0.25)] hover:brightness-110'
                    : 'border-[#2f3447] bg-[#181b26] text-[#98a0b8]'
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-black uppercase tracking-wide">
                  <span>{ownsAk47 ? '🔥' : '🔫'}</span>
                  <span>{ownsAk47 ? 'Shoot Outsider (AK-47 · 3x)' : 'Shoot Outsider'}</span>
                </span>
                <span className="font-mono text-[11px] font-extrabold text-[#fca5a5]">
                  {!canBuyOrUpgrade
                    ? 'Before Draw Only'
                    : !ownsGun
                      ? 'Need Squad Gun / AK-47 (in 💰 Buy)'
                      : squadShooters.length === 0
                        ? 'Need Pimp, BG, BB, or Kingpin'
                        : `${totalBullets > 0 ? `${totalBullets} Shared Bullet${totalBullets === 1 ? '' : 's'}` : `$${GAME_CONFIG.BULLET_COST} Bullet`} · ${
                            sameSideTargetsCount > 0
                              ? `${sameSideTargetsCount} Same-Side Target${sameSideTargetsCount === 1 ? '' : 's'}`
                              : 'No Same-Side Target'
                          } · Ends Turn`}
                </span>
              </button>
            );
          })()}

          {(() => {
            const avail = humanPlayer ? getDriveByAvailability(game, humanPlayer.id) : null;
            const driveByEnabled = Boolean(canBuyOrUpgrade && avail?.canDriveBy);
            return (
              <button
                type="button"
                disabled={!driveByEnabled}
                onClick={() => {
                  if (!driveByEnabled) return;
                  setRidingCarPieceId(null);
                  setShowDriveByModal(true);
                }}
                title={
                  !canBuyOrUpgrade
                    ? 'Strict rule: Drive-By must be done BEFORE your turn (before drawing a card)'
                    : avail?.reason
                      ? avail.reason
                      : `Pay $${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()}, hop in the car with your AK-47, blast 3 different rivals on another side, and skirt back laughing! (Ends Turn)`
                }
                className={`mt-2.5 flex min-h-[48px] w-full flex-wrap items-center justify-between gap-2 rounded-[12px] border-2 px-4 py-2.5 text-left transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
                  driveByEnabled
                    ? 'border-[#fb923c] bg-gradient-to-r from-[#4a1c0a] via-[#3a1216] to-[#230e19] text-white shadow-[0_6px_22px_rgba(251,146,60,0.28)] hover:brightness-110'
                    : 'border-[#2f3447] bg-[#181b26] text-[#98a0b8]'
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-black uppercase tracking-wide">
                  <span>🚗🔥</span>
                  <span>Drive-By (${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()} · AK-47 · 3 Shots)</span>
                </span>
                <span className="font-mono text-[11px] font-extrabold text-[#fdba74]">
                  {!canBuyOrUpgrade
                    ? 'Before Draw Only'
                    : avail?.reason
                      ? avail.reason
                      : `-$${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()} · ${avail?.armory.bullets ?? 0} Bullets · ${avail?.eligibleSides.length ?? 0} Side${avail?.eligibleSides.length === 1 ? '' : 's'} Ready · Ends Turn`}
                </span>
              </button>
            );
          })()}

          {humanPlayer && isHumanTurn && game.phase !== 'GAME_OVER' && (() => {
            const fare = GAME_CONFIG.TAXI_RIDE_COST;
            const bookedTaxiPiece =
              game.activeTaxiPieceId !== null && game.activeTaxiPieceId !== undefined
                ? myPieces.find((pc) => pc.id === game.activeTaxiPieceId)
                : undefined;
            const canBookTaxi = Boolean(
              canBuyOrUpgrade &&
                myPieces.length > 0 &&
                (bookedTaxiPiece || humanPlayer.cash >= fare),
            );
            return (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!canBookTaxi}
                  onClick={() => {
                    if (!canBookTaxi) return;
                    setRidingCarPieceId(null);
                    setShowTaxiCharModal(true);
                  }}
                  title={
                    !canBuyOrUpgrade
                      ? 'Strict rule: Book your $250 Taxi Ride BEFORE drawing a card'
                      : bookedTaxiPiece
                        ? 'Your $250 taxi is booked — draw a card to ride, or tap to switch riders'
                        : humanPlayer.cash < fare
                          ? `Need $${fare} to take a taxi ride`
                          : `Pay $${fare}, pick a piece, then draw a card and ride to any open side (ends turn)`
                  }
                  className={`flex min-h-[48px] flex-1 flex-wrap items-center justify-between gap-2 rounded-[12px] border-2 px-4 py-2.5 text-left transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
                    bookedTaxiPiece
                      ? 'border-[#facc15] bg-gradient-to-r from-[#3a2c07] via-[#261f09] to-[#1a1710] text-white shadow-[0_6px_22px_rgba(250,204,21,0.3)] hover:brightness-110'
                      : canBookTaxi
                        ? 'border-[#facc15]/80 bg-gradient-to-r from-[#2e2408] via-[#201b0c] to-[#161923] text-white shadow-[0_6px_18px_rgba(250,204,21,0.18)] hover:brightness-110'
                        : 'border-[#2f3447] bg-[#181b26] text-[#98a0b8]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm font-black uppercase tracking-wide">
                    <span>🚕</span>
                    <span>
                      {bookedTaxiPiece
                        ? `${getPieceDisplayName(bookedTaxiPiece, ROLE_META[bookedTaxiPiece.role].label)} in Taxi ($${fare} Paid)`
                        : `Take a Ride ($${fare})`}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] font-extrabold text-[#fde047]">
                    {bookedTaxiPiece
                      ? 'Draw Your Card to Ride →'
                      : !canBuyOrUpgrade
                        ? 'Before Draw Only'
                        : humanPlayer.cash < fare
                          ? `Need $${fare}`
                          : 'Pick Piece · Any Side · Ends Turn'}
                  </span>
                </button>
                {bookedTaxiPiece && canBuyOrUpgrade && (
                  <button
                    type="button"
                    onClick={() => {
                      setGame((prev) => {
                        const next = cloneState(prev);
                        cancelTaxiRideForPlayer(next, humanPlayer.id);
                        return next;
                      });
                      triggerToast(`Stepped out of taxi ($${fare} refunded)`, 'info');
                    }}
                    className="min-h-[48px] rounded-[12px] border border-[#facc15]/45 bg-[#1b1a14] px-3.5 text-xs font-extrabold text-[#fde047] hover:border-[#facc15] hover:text-white"
                  >
                    Step Out (+${fare})
                  </button>
                )}
              </div>
            );
          })()}

          {humanPlayer?.hasCar && isHumanTurn && game.phase !== 'GAME_OVER' && (() => {
            const riderPiece =
              ridingCarPieceId !== null
                ? myPieces.find((pc) => pc.id === ridingCarPieceId)
                : undefined;
            const takeRideEnabled = Boolean(canBuyOrUpgrade && !carBoarding && myPieces.length > 0);
            const carLabel =
              humanPlayer.carCustom?.carName?.trim() ||
              PIMP_MOBILE_STYLES[humanPlayer.crewTheme ?? humanPlayer.homeSide].modelName;
            return (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!takeRideEnabled}
                  onClick={() => takeRideEnabled && setShowCarRideCharModal(true)}
                  title={
                    !takeRideEnabled
                      ? 'Tap Take a Ride before drawing a card'
                      : `Pick a character to ride in ${carLabel}`
                  }
                  className={`flex min-h-[48px] flex-1 flex-wrap items-center justify-between gap-2 rounded-[12px] border-2 px-4 py-2.5 text-left transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
                    riderPiece
                      ? 'border-[#fde047] bg-gradient-to-r from-[#16364d] via-[#1c2f45] to-[#2e2410] text-white shadow-[0_6px_22px_rgba(250,204,21,0.28)] hover:brightness-110'
                      : takeRideEnabled
                        ? 'border-[#38bdf8]/85 bg-gradient-to-r from-[#0e324a] via-[#12263b] to-[#1a1830] text-white shadow-[0_6px_18px_rgba(56,189,248,0.24)] hover:brightness-110'
                        : 'border-[#2f3447] bg-[#181b26] text-[#98a0b8]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm font-black uppercase tracking-wide">
                    <span>🚗</span>
                    <span>
                      {riderPiece
                        ? `${getPieceDisplayName(riderPiece, ROLE_META[riderPiece.role].label)} in Whip`
                        : 'Take a Ride'}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] font-extrabold text-[#7dd3fc]">
                    {riderPiece
                      ? 'Draw Your Card to Drive →'
                      : canBuyOrUpgrade
                        ? `${carLabel} · Pick Who Rides`
                        : 'Before Draw Only'}
                  </span>
                </button>
                {riderPiece && canBuyOrUpgrade && (
                  <button
                    type="button"
                    onClick={() => {
                      setRidingCarPieceId(null);
                      triggerToast('Stepped back out of the car', 'info');
                    }}
                    className="min-h-[48px] rounded-[12px] border border-[#3a4a68] bg-[#181e2c] px-3.5 text-xs font-extrabold text-slate-200 hover:border-[#f5b942] hover:text-white"
                  >
                    Step Out
                  </button>
                )}
              </div>
            );
          })()}

          {((isHumanTurn &&
            game.phase === 'NEED_MOVE' &&
            (myPieces.length > 1 || Boolean(humanPlayer?.hasCar)) &&
            game.drawnCard) ||
            humanPlayer?.hasCar) && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {isHumanTurn &&
                game.phase === 'NEED_MOVE' &&
                (myPieces.length > 1 || Boolean(humanPlayer?.hasCar)) &&
                game.drawnCard && (
                  <button
                    type="button"
                    onClick={() => setShowPiecePicker(true)}
                    className="rounded-[9px] border border-[#f5b942]/70 bg-[#2a2417] px-3.5 py-2 text-[12.5px] font-extrabold text-[#fde047] transition-transform hover:bg-[#3a311e] active:scale-[0.97]"
                  >
                    {humanPlayer?.hasCar && myPieces.length === 1
                      ? '🚗 Drive / Move Piece'
                      : `Pick Piece (${myPieces.length})`}
                  </button>
                )}
              {humanPlayer?.hasCar && (
                <button
                  type="button"
                  onClick={() => {
                    if (!canUseCar) return;
                    setUsingCar((prev) => {
                      const next = !prev;
                      if (next && selectedPiece && getCarDestinations(game, selectedPiece).length === 0) {
                        const firstWithCarMove = myPieces.find(
                          (pc) => getCarDestinations(game, pc).length > 0,
                        );
                        if (firstWithCarMove) {
                          setGame((g) => ({ ...g, selectedPieceId: firstWithCarMove.id }));
                        }
                      }
                      return next;
                    });
                  }}
                  disabled={!canUseCar}
                  title={
                    canUseCar
                      ? `Drive any piece to [${game.drawnCard}] on any side (ends turn)`
                      : 'Draw a coordinate card first to use your car'
                  }
                  className={`rounded-[9px] border px-3.5 py-2 text-[12.5px] font-extrabold transition-transform active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 ${
                    usingCar
                      ? 'border-[#7dd3fc] bg-[#38bdf8] text-[#091522] shadow-[0_0_12px_rgba(56,189,248,0.45)]'
                      : 'border-[#38bdf8]/70 bg-[#132c3d] text-[#7dd3fc] hover:bg-[#193b52]'
                  }`}
                >
                  {usingCar ? 'Cancel Car Ride' : '🚗 Use Car'}
                </button>
              )}
            </div>
          )}
        </section>

        {/* Position BG Banner + 4 Board Quadrants */}
        <section className="mb-2.5 rounded-2xl border-2 border-[#f5b942]/30 bg-gradient-to-b from-[#161a2e] via-[#0e111d] to-[#1a1026] p-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.75)]">
          {game.phase === 'POSITIONING_BG' && game.positioningBg && isHumanTurn && (
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#38bdf8] bg-[#132535] px-3 py-2 text-[12px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#7dd3fc]">
                  Position Bodyguard: tap any square on any side to move your BG from{' '}
                  {game.positioningBg.side} (turn ends immediately — no square effect).
                </span>
                {game.positioningBg.bgIds.length > 1 && (
                  <div className="flex items-center gap-1">
                    {game.positioningBg.bgIds.map((id) => {
                      const bg = game.pieces.find((pc) => pc.id === id);
                      if (!bg) return null;
                      const isSel = game.positioningBg?.selectedBgId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            setGame((prev) =>
                              prev.positioningBg
                                ? {
                                    ...prev,
                                    positioningBg: {
                                      ...prev.positioningBg,
                                      selectedBgId: id,
                                    },
                                  }
                                : prev,
                            )
                          }
                          className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                            isSel ? 'bg-[#38bdf8] text-[#0c0e14]' : 'bg-[#1f2330] text-white'
                          }`}
                        >
                          {bg.side} {bg.coord}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  setGame((prev) => {
                    const d = cloneState(prev);
                    d.positioningBg = null;
                    enterPostMoveOrAdvance(d, d.players[activePlayer.id]);
                    return d;
                  })
                }
                className="rounded-[7px] border border-[#2f3447] bg-[#1f2330] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                Skip
              </button>
            </div>
          )}

          {game.phase === 'PLACING_FREE_HIT' && game.placingFreeHit && isHumanTurn && (() => {
            const targetSide = game.placingFreeHit.side;
            const targetSideHasOpen = COORDS.some((c) => piecesAt(game, targetSide, c).length < 2);
            const anySideHasOpen = SIDES.some((s) =>
              COORDS.some((c) => piecesAt(game, s, c).length < 2),
            );
            return (
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-emerald-400 bg-[#0d281f] px-3 py-2 text-[12px] shadow-[0_0_16px_rgba(16,185,129,0.28)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-emerald-200">
                    👠 Free Hoe in Training ({game.placingFreeHit.pieceName}):{' '}
                    {!anySideHasOpen
                      ? 'Every square on the board is full (2/2).'
                      : targetSideHasOpen
                        ? `tap any glowing open square on ${targetSide} Side to place her (max 2 pieces per spot).`
                        : `${targetSide} Side is completely full — tap any glowing open square on ANY side (max 2 pieces per spot).`}
                  </span>
                </div>
                {!anySideHasOpen && (
                  <button
                    type="button"
                    onClick={() =>
                      setGame((prev) => {
                        const d = cloneState(prev);
                        d.placingFreeHit = null;
                        enterPostMoveOrAdvance(d, d.players[activePlayer.id]);
                        return d;
                      })
                    }
                    className="rounded-[7px] border border-emerald-400/50 bg-[#153c2e] px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Skip
                  </button>
                )}
              </div>
            );
          })()}

          <div
            ref={boardViewportRef}
            className={`relative overflow-hidden rounded-xl ${boardShakeKey !== null ? 'board-shot-shake' : ''}`}
          >
            <div
              ref={boardStageRef}
              className="relative px-1 pb-8 pt-2"
              style={{
                transformOrigin: '0 0',
                transform: `translate3d(${boardCamera.tx}px, ${boardCamera.ty}px, 0) scale3d(${boardCamera.scale}, ${boardCamera.scale}, 1)`,
                transition: `transform ${boardCamera.transitionMs}ms cubic-bezier(0.25, 0.85, 0.35, 1)`,
                willChange: 'transform',
              }}
            >
              <BoardQuadrants
                state={game}
                selectedPiece={selectedPiece}
                legalDests={legalDests}
                isPositioningBg={game.phase === 'POSITIONING_BG'}
                placingFreeHitSide={
                  game.phase === 'PLACING_FREE_HIT' && game.placingFreeHit && isHumanTurn
                    ? game.placingFreeHit.side
                    : null
                }
                placingFreeHitAllowAnySide={
                  game.phase === 'PLACING_FREE_HIT' && game.placingFreeHit && isHumanTurn
                    ? !COORDS.some((c) => piecesAt(game, game.placingFreeHit!.side, c).length < 2)
                    : false
                }
                hiddenPieceId={
                  flyingAnim?.pieceId ??
                  carBoarding?.pieceId ??
                  null
                }
                hiddenPieceIds={
                  bossConfrontation
                    ? [
                        bossConfrontation.data.bossPieceId,
                        bossConfrontation.data.victimPieceId,
                      ]
                    : shootout
                      ? [shootout.data.shooterPieceId, shootout.data.targetPieceId]
                      : driveBy
                        ? [
                            driveBy.data.shooterPieceId,
                            ...driveBy.data.targets.map((t) => t.pieceId),
                          ]
                        : null
                }
                cryingPieceId={cryingPieceId}
                punchedPieceId={punchedPieceId}
                ridingCarPieceId={ridingCarPieceId}
                onCellClick={handleCellClick}
                registerCellRef={registerCellRef}
              />
              {flyingAnim && <FlyingPiece anim={flyingAnim} />}
              {carBoarding && (
                <CarBoardingOverlay
                  data={carBoarding}
                  onComplete={handleCarBoardingComplete}
                />
              )}
              {shootout && (
                <ShootoutOverlay
                  data={shootout.data}
                  onShotImpact={() => {
                    setBoardShakeKey((k) => (k ?? 0) + 1);
                    window.setTimeout(() => setBoardShakeKey(null), 420);
                  }}
                  onComplete={() => {
                    const finish = shootout.onFinish;
                    setShootout(null);
                    setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 420 });
                    finish();
                  }}
                />
              )}
              {driveBy && (
                <DriveByOverlay
                  data={driveBy.data}
                  onArriveAtTargetSide={() => {
                    scrollToQuadrant(driveBy.data.targetSide, 460);
                  }}
                  onShotImpact={() => {
                    setBoardShakeKey((k) => (k ?? 0) + 1);
                    window.setTimeout(() => setBoardShakeKey(null), 420);
                  }}
                  onSkirtBackStart={() => {
                    const homeCam = computeBoardCamera(
                      driveBy.data.fromX,
                      driveBy.data.fromY,
                      1.18,
                      1400,
                    );
                    if (homeCam) setBoardCamera(homeCam);
                    scrollToQuadrant(driveBy.data.fromSide, 900);
                  }}
                  onComplete={() => {
                    const finish = driveBy.onFinish;
                    setDriveBy(null);
                    setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 420 });
                    finish();
                  }}
                />
              )}
              {bossConfrontation && (
                <BossConfrontation
                  data={bossConfrontation.data}
                  onWalkToStart={() => {
                    if (bossConfrontation.camFollow) {
                      setBoardCamera(bossConfrontation.camFollow);
                    }
                  }}
                  onSlapImpact={() => {
                    if (bossConfrontation.data.actionType === 'punch') {
                      setPunchedPieceId(bossConfrontation.data.victimPieceId);
                    } else {
                      setCryingPieceId(bossConfrontation.data.victimPieceId);
                    }
                  }}
                  onWalkBackStart={() => {
                    setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 1100 });
                  }}
                  onComplete={() => {
                    const after = bossConfrontation.after;
                    setBossConfrontation(null);
                    setCryingPieceId(null);
                    setPunchedPieceId(null);
                    setBoardCamera({ tx: 0, ty: 0, scale: 1, transitionMs: 420 });
                    after();
                  }}
                />
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Floating Bottom Bar: ↑ Players & Draw + Check Money always accessible */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 mx-auto flex max-w-[980px] items-center justify-between px-3">
        <button
          type="button"
          onClick={scrollToPlayersAndDraw}
          className="pointer-events-auto rounded-[10px] border border-[#2f3447] bg-[#161923]/95 px-3.5 py-2.5 text-[12.5px] font-extrabold text-[#f3f5fa] shadow-xl backdrop-blur-sm hover:border-[#4b5370]"
        >
          ↑ Players &amp; Draw
        </button>

        <button
          type="button"
          onClick={() => setShowCheckMoneyModal(true)}
          title="Check cash balances for all players"
          className="pointer-events-auto flex items-center gap-1.5 rounded-[10px] border border-emerald-400/75 bg-emerald-950/95 px-4 py-2.5 text-[12.5px] font-black uppercase tracking-wide text-emerald-200 shadow-xl backdrop-blur-sm transition-all hover:border-emerald-300 hover:bg-emerald-900 active:scale-[0.97]"
        >
          <span>💵</span>
          <span>Check Money</span>
        </button>
      </div>

      {/* AI Auto Card Flash — big, bold, shiny, zero buttons */}
      {aiDrawPrompt && (
        <div
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
          role="status"
          aria-live="assertive"
        >
          <div
            className="ai-card-flash flex min-w-[230px] max-w-[92vw] flex-col items-center justify-center rounded-[20px] border-2 bg-[#141826]/95 px-8 py-7 text-center shadow-[0_24px_60px_rgba(0,0,0,0.8),0_0_32px_rgba(245,185,66,0.28)]"
            style={{ borderColor: aiDrawPrompt.color }}
          >
            <div className="shiny-card-text font-display text-4xl font-black tracking-tight sm:text-5xl">
              {aiDrawPrompt.name} got {aiDrawPrompt.card}
            </div>
          </div>
        </div>
      )}

      {/* Bold Shiny Outcome Flash — Green for Gains, Red for Losses, Gold for Neutral */}
      {resultPopup && (() => {
        const isGain = resultPopup.tone === 'gain';
        const isBad = resultPopup.tone === 'loss' || resultPopup.tone === 'alert';
        const textCls = isGain
          ? 'shiny-green-text'
          : isBad
            ? 'shiny-red-text'
            : 'shiny-card-text';
        const borderHex = isGain ? '#22c55e' : isBad ? '#ef4444' : '#f5b942';
        const glowRgba = isGain
          ? 'rgba(34,197,94,0.34)'
          : isBad
            ? 'rgba(239,68,68,0.38)'
            : 'rgba(245,185,66,0.28)';

        if (resultPopup.autoFlash) {
          return (
            <div
              className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
              role="status"
              aria-live="assertive"
            >
              <div
                className="ai-result-flash flex min-w-[250px] max-w-[92vw] flex-col items-center justify-center rounded-[22px] border-2 bg-[#111521]/95 px-7 py-6 text-center"
                style={{
                  borderColor: borderHex,
                  boxShadow: `0 24px 60px rgba(0,0,0,0.85), 0 0 38px ${glowRgba}`,
                }}
              >
                <div className={`${textCls} font-display text-3xl font-black leading-tight tracking-tight sm:text-4xl`}>
                  {resultPopup.headline}
                </div>
                {resultPopup.subtext && (
                  <div className="mt-2 font-mono text-xs font-extrabold text-[#d3d9eb]">
                    {resultPopup.subtext}
                  </div>
                )}
              </div>
            </div>
          );
        }

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="celebrate-card flex w-full max-w-[380px] flex-col items-center rounded-[22px] border-2 bg-[#121622]/96 px-6 py-6 text-center"
              style={{
                borderColor: borderHex,
                boxShadow: `0 24px 60px rgba(0,0,0,0.85), 0 0 34px ${glowRgba}`,
              }}
            >
              <div className={`${textCls} font-display text-3xl font-black leading-tight tracking-tight sm:text-4xl`}>
                {resultPopup.headline}
              </div>
              {resultPopup.subtext && (
                <div className="mt-2 font-mono text-xs font-extrabold text-[#d3d9eb]">
                  {resultPopup.subtext}
                </div>
              )}
              <button
                type="button"
                onClick={resultPopup.onDone}
                className="mt-5 w-full rounded-xl px-5 py-2.5 text-sm font-black uppercase tracking-wide text-[#111] transition-transform hover:brightness-110 active:scale-[0.98]"
                style={{ backgroundColor: borderHex }}
              >
                {resultPopup.buttonLabel ?? 'Continue'}
              </button>
            </div>
          </div>
        );
      })()}

      {/* 4-Card Mystery Fate Picker (Human move landing reveal) */}
      {isHumanTurn &&
        game.pendingMystery &&
        game.phase === 'AWAITING_CHOICE' &&
        !bossConfrontation &&
        !celebration &&
        !resultPopup &&
        !game.modal &&
        (() => {
          const pm = game.pendingMystery;
          const owner = game.players[pm.playerId];
          const movedPiece = game.pieces.find((pc) => pc.id === pm.pieceId);
          if (!owner) return null;
          return (
            <MysteryCardsModal
              mystery={pm}
              player={owner}
              piece={movedPiece}
              onConfirm={(chosenOutcome) => {
                setGame((curr) => {
                  if (!curr.pendingMystery) return curr;
                  const d = cloneState(curr);
                  const activePm = d.pendingMystery!;
                  d.pendingMystery = null;
                  const followup = resolveOutcomeOnSquare(
                    d,
                    activePm.playerId,
                    activePm.pieceId,
                    activePm.side,
                    activePm.coord,
                    chosenOutcome,
                    { silentSfx: true },
                  );
                  applyFollowupToState(d, followup, false, activePm.playerId, {
                    pieceId: activePm.pieceId,
                    side: activePm.side,
                    coord: activePm.coord,
                    roleLabel: activePm.roleLabel,
                    role: activePm.role,
                    cashBefore: activePm.cashBefore,
                    outcome: chosenOutcome,
                    fromMysteryReveal: true,
                  });
                  return d;
                });
              }}
            />
          );
        })()}

      {/* Interactive Choice Modals (Cab, Shoot, Rob, Kidnap, Persuade) */}
      {isHumanTurn && game.modal && game.phase === 'AWAITING_CHOICE' && !aiDrawPrompt && !resultPopup && !game.pendingMystery && (
        <ModalDialog
          title={game.modal.title}
          description={game.modal.description}
          actions={game.modal.actions}
        />
      )}

      {/* Colorful Balloons & Fireworks Celebration Popup */}
      {celebration && (
        <CelebrationModal
          title={celebration.title}
          items={celebration.items}
          accentColor={celebration.accentColor}
          subtitle={celebration.subtitle}
          buttonLabel={celebration.buttonLabel}
          variant={celebration.variant}
          autoCloseMs={celebration.autoCloseMs}
          onContinue={celebration.onDone}
        />
      )}

      {/* Every-4th-Turn Periodic Job Payday Celebration — ONLY for my own Payday on my turn */}
      {!celebration &&
        !showNewGameDraft &&
        !resultPopup &&
        !bossConfrontation &&
        hasMyPendingPayday &&
        game.pendingJobPayouts &&
        game.pendingJobPayouts.length > 0 &&
        (() => {
          const payouts = game.pendingJobPayouts;
          const totalPaid = payouts.reduce((sum, ev) => sum + ev.amount, 0);
          const finalCash = payouts[payouts.length - 1].newCash;
          return (
            <CelebrationModal
              variant="job"
              title="PAYDAY! You Got Paid!"
              subtitle="🎈 Turn Started — Periodic Job Cash In! 🎈"
              items={[
                ...payouts.map((ev) =>
                  ev.turfCut
                    ? `${ROLE_META[ev.role].icon} ${ev.pieceName} (${ev.side}): ${ev.jobLabel} → +$${ev.amount.toLocaleString()} (👑 15% Turf Cut -$${ev.turfCut.cutAmount.toLocaleString()} to ${ev.turfCut.ownerName})`
                    : `${ROLE_META[ev.role].icon} ${ev.pieceName} (${ev.side}): ${ev.jobLabel} → +$${ev.amount.toLocaleString()}!`,
                ),
                `💵 Total Paid: +$${totalPaid.toLocaleString()} · New Cash: ${formatMoney(finalCash)}`,
              ]}
              accentColor="#4ade80"
              buttonLabel="Awesome! Keep Playing"
              onContinue={() => {
                setGame((prev) =>
                  prev.pendingJobPayouts ? { ...prev, pendingJobPayouts: null } : prev,
                );
              }}
            />
          );
        })()}

      {/* End-of-Round Standings Pop-up (1st through Last by Cash) */}
      {!showIntro &&
        !showNewGameDraft &&
        !celebration &&
        !resultPopup &&
        !bossConfrontation &&
        !shootout &&
        !driveBy &&
        !streetShowdown &&
        !game.pendingMystery &&
        !hasMyPendingPayday &&
        roundStandingsPopup &&
        (() => {
          const ranked = [...game.players].sort((a, b) => {
            if (b.cash !== a.cash) return b.cash - a.cash;
            const aCount = playerPieces(game, a.id).length;
            const bCount = playerPieces(game, b.id).length;
            if (bCount !== aCount) return bCount - aCount;
            return a.name.localeCompare(b.name);
          });
          const ordinal = (i: number) =>
            i === 0 ? '🥇 1st' : i === 1 ? '🥈 2nd' : i === 2 ? '🥉 3rd' : `${i + 1}th`;

          return (
            <ModalDialog
              zIndexClass="z-[95]"
              title={`🏁 Round ${roundStandingsPopup.roundCompleted} Complete!`}
              description={`Standings by cash heading into Round ${roundStandingsPopup.nextRound}:`}
              onClose={() => setRoundStandingsPopup(null)}
              actions={[
                {
                  label: `Start Round ${roundStandingsPopup.nextRound}`,
                  variant: 'primary',
                  onClick: () => setRoundStandingsPopup(null),
                },
              ]}
            >
              <div className="my-3 space-y-2">
                {ranked.map((pl, idx) => {
                  const isMe = activeRoom ? pl.id === humanPlayer?.id : !pl.isCpu;
                  const crewCount = playerPieces(game, pl.id).length;
                  return (
                    <div
                      key={pl.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${
                        idx === 0
                          ? 'border-[#f5b942] bg-gradient-to-r from-[#2e230d] to-[#1b1915]'
                          : isMe
                            ? 'border-[#38bdf8]/70 bg-[#132235]'
                            : 'border-[#2f3447] bg-[#1a1e2b]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`shrink-0 font-mono text-xs font-black ${
                            idx === 0 ? 'text-[#fde047]' : 'text-[#cbd5e1]'
                          }`}
                        >
                          {ordinal(idx)}
                        </span>
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: pl.color }}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate font-display text-sm font-extrabold text-white">
                              {shortPlayerName(pl)}
                            </span>
                            {isMe && (
                              <span className="rounded bg-[#38bdf8]/20 px-1.5 py-0.5 text-[9px] font-black uppercase text-[#7dd3fc]">
                                You
                              </span>
                            )}
                            {pl.eliminated && (
                              <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-black uppercase text-rose-300">
                                Out
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] font-semibold text-[#98a0b8]">
                            {crewCount} crew active
                          </div>
                        </div>
                      </div>
                      <div
                        className={`shrink-0 font-mono text-sm font-black tabular-nums ${
                          pl.cash < 0 ? 'text-rose-400' : idx === 0 ? 'text-[#fde047]' : 'text-emerald-300'
                        }`}
                      >
                        {formatMoney(pl.cash)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ModalDialog>
          );
        })()}

      {/* Turf Takeover / Turf Shift Acknowledgment Pop-up */}
      {!showIntro &&
        !showNewGameDraft &&
        !celebration &&
        !resultPopup &&
        !bossConfrontation &&
        !shootout &&
        !driveBy &&
        !streetShowdown &&
        !roundStandingsPopup &&
        !game.pendingMystery &&
        !hasMyPendingPayday &&
        turfShiftQueue.length > 0 &&
        (() => {
          const ev = turfShiftQueue[0];
          const isFlipped = Boolean(ev.prevOwnerName);
          const involvesHuman = !ev.newOwnerIsCpu || (Boolean(ev.prevOwnerName) && !ev.prevOwnerIsCpu);
          const title = isFlipped
            ? !ev.newOwnerIsCpu
              ? `TURF TAKEOVER! ${ev.side.toUpperCase()} SIDE IS YOURS!`
              : `TURF SHIFTED! ${ev.newOwnerName} TOOK ${ev.side.toUpperCase()} SIDE!`
            : !ev.newOwnerIsCpu
              ? `TURF LOCKED! YOU RUN ${ev.side.toUpperCase()} SIDE!`
              : `TURF LOCKED! ${ev.newOwnerName} TOOK ${ev.side.toUpperCase()} SIDE!`;
          const subtitle = isFlipped
            ? `👑 ${ev.prevOwnerName} lost control → ${ev.newOwnerName} now owns ${ev.side} Side!`
            : `👑 ${ev.newOwnerName} holds ${ev.crewCount} crew & dominates ${ev.side} Side!`;
          const items = [
            ...(ev.takeoverPaidAmount > 0 && ev.prevOwnerName
              ? [
                  `💸 Instant Takeover Payout: ${ev.prevOwnerName} owes ${ev.newOwnerName} $${ev.takeoverPaidAmount.toLocaleString()} immediately!`,
                ]
              : []),
            `👑 Turf Owner: ${ev.newOwnerName} (${ev.crewCount} crew on ${ev.side} Side)`,
            `🚨 Entry Tax: Rivals pay $${ev.tollAmount.toLocaleString()} when entering ${ev.side} Side`,
            `💰 Turf Cut: 15% of every dollar rivals earn on ${ev.side} Side goes to ${ev.newOwnerName}`,
          ];
          return (
            <CelebrationModal
              variant="crew"
              title={title}
              subtitle={subtitle}
              items={items}
              accentColor={ev.newOwnerColor}
              buttonLabel={!ev.newOwnerIsCpu ? 'Claim Turf!' : 'Got It!'}
              autoCloseMs={!involvesHuman ? 3800 : undefined}
              onContinue={() => {
                setTurfShiftQueue((q) => q.slice(1));
              }}
            />
          );
        })()}

      {showBuyModal && canBuyOrUpgrade && humanPlayer && (
        <BuyShopModal
          game={game}
          player={humanPlayer}
          buySide={buySide}
          selectedCoord={selectedPiece?.coord}
          pieces={myPieces}
          onBuyPiece={(role, targetSide) => {
            const cost = getBuyCost(targetSide, role);
            if (humanPlayer.cash < cost || gameRef.current.phase !== 'NEED_DRAW') return;
            setShowBuyModal(false);
            setCharCustomizer({ mode: 'buy', role, side: targetSide, cost });
          }}
          onCustomizeOwnedPiece={(piece) => {
            setShowBuyModal(false);
            setCharCustomizer({ mode: 'edit', piece });
          }}
          onBuyGun={(targetSide) => {
            if (gameRef.current.phase !== 'NEED_DRAW') return;
            setGame((prev) => {
              if (prev.phase !== 'NEED_DRAW') return prev;
              const next = cloneState(prev);
              buyGunForPlayer(next, humanPlayer.id);
              return next;
            });
          }}
          onBuyAk47={() => {
            if (gameRef.current.phase !== 'NEED_DRAW') return;
            setGame((prev) => {
              if (prev.phase !== 'NEED_DRAW') return prev;
              const next = cloneState(prev);
              buyAk47ForPlayer(next, humanPlayer.id);
              return next;
            });
          }}
          onBuyBullet={() => {
            if (gameRef.current.phase !== 'NEED_DRAW') return;
            setGame((prev) => {
              if (prev.phase !== 'NEED_DRAW') return prev;
              const next = cloneState(prev);
              buyBulletForPlayer(next, humanPlayer.id);
              return next;
            });
          }}
          onOpenShootOutsider={() => {
            setShowBuyModal(false);
            setShowShootModal(true);
          }}
          onBuyCar={() => {
            if (
              humanPlayer.hasCar ||
              humanPlayer.cash < GAME_CONFIG.CAR_BUY_COST ||
              gameRef.current.phase !== 'NEED_DRAW'
            ) {
              return;
            }
            setShowBuyModal(false);
            setCarCustomizerMode('buy');
          }}
          onCustomizeCar={() => {
            if (!humanPlayer.hasCar) return;
            setShowBuyModal(false);
            setCarCustomizerMode('edit');
          }}
          onToast={triggerToast}
          onClose={() => setShowBuyModal(false)}
        />
      )}

      {showShootModal && canBuyOrUpgrade && humanPlayer && (
        <ShootOutsiderModal
          game={game}
          player={humanPlayer}
          onShootTarget={(shooterPieceId, targetPieceId) => {
            if (gameRef.current.phase !== 'NEED_DRAW') return;
            setShowShootModal(false);
            const snap = gameRef.current;
            const shooter = snap.pieces.find((pc) => pc.id === shooterPieceId);
            const target = snap.pieces.find((pc) => pc.id === targetPieceId);
            if (!shooter || !target) return;
            setGame((prev) => ({ ...prev, phase: 'AWAITING_CHOICE' }));
            scrollToQuadrant(shooter.side, 480, () => {
              launchShootout(snap, shooter, target, () => {
                setGame((prev) => {
                  const next = cloneState(prev);
                  next.phase = 'NEED_DRAW';
                  buyBulletAndShootTarget(next, humanPlayer.id, shooterPieceId, targetPieceId, {
                    silentSfx: true,
                  });
                  return next;
                });
              });
            });
          }}
          onShootTargets={(shooterPieceId, targetPieceIds) => {
            if (gameRef.current.phase !== 'NEED_DRAW') return;
            const snap = gameRef.current;
            const shooter = snap.pieces.find((pc) => pc.id === shooterPieceId);
            if (!shooter) return;
            const maxTargets = getSquadArmory(snap, snap.players[humanPlayer.id]).hasAk47
              ? GAME_CONFIG.AK47_MAX_TARGETS
              : 1;
            const uniqueIds = Array.from(new Set(targetPieceIds)).slice(0, maxTargets);
            const targets = uniqueIds
              .map((id) => snap.pieces.find((pc) => pc.id === id))
              .filter((pc): pc is Piece => Boolean(pc));
            if (targets.length === 0) return;

            setShowShootModal(false);
            setGame((prev) => ({ ...prev, phase: 'AWAITING_CHOICE' }));
            const runBurst = (idx: number) => {
              const tgt = targets[idx];
              if (!tgt) {
                setGame((prev) => {
                  const next = cloneState(prev);
                  next.phase = 'NEED_DRAW';
                  buyBulletAndShootTargets(
                    next,
                    humanPlayer.id,
                    shooterPieceId,
                    targets.map((t) => t.id),
                    { silentSfx: true },
                  );
                  return next;
                });
                return;
              }
              launchShootout(snap, shooter, tgt, () => runBurst(idx + 1));
            };
            scrollToQuadrant(shooter.side, 480, () => runBurst(0));
          }}
          onOpenBuyShop={() => {
            setShowShootModal(false);
            setShowBuyModal(true);
          }}
          onClose={() => setShowShootModal(false)}
        />
      )}

      {showDriveByModal && canBuyOrUpgrade && humanPlayer && (
        <DriveByModal
          game={game}
          player={humanPlayer}
          selectedPieceId={game.selectedPieceId}
          onLaunchDriveBy={(shooterPieceId, targetSide, targetPieceIds) => {
            if (gameRef.current.phase !== 'NEED_DRAW') return;
            const snap = gameRef.current;
            const shooter = snap.pieces.find((pc) => pc.id === shooterPieceId);
            if (!shooter) return;
            const uniqueIds = Array.from(new Set(targetPieceIds)).slice(
              0,
              GAME_CONFIG.AK47_MAX_TARGETS,
            );
            const targets = uniqueIds
              .map((id) => snap.pieces.find((pc) => pc.id === id))
              .filter((pc): pc is Piece => Boolean(pc));
            if (targets.length !== GAME_CONFIG.AK47_MAX_TARGETS) return;

            setShowDriveByModal(false);
            setGame((prev) => ({ ...prev, phase: 'AWAITING_CHOICE' }));
            scrollToQuadrant(targetSide, 480, () => {
              launchDriveBy(snap, shooter, targetSide, targets, () => {
                setGame((prev) => {
                  const next = cloneState(prev);
                  next.phase = 'NEED_DRAW';
                  executeDriveByForPlayer(
                    next,
                    humanPlayer.id,
                    shooterPieceId,
                    targetSide,
                    uniqueIds,
                    { silentSfx: true },
                  );
                  return next;
                });
              });
            });
          }}
          onOpenBuyShop={() => {
            setShowDriveByModal(false);
            setShowBuyModal(true);
          }}
          onClose={() => setShowDriveByModal(false)}
        />
      )}

      {charCustomizer && humanPlayer && (
        <CharacterCustomizerModal
          mode={charCustomizer.mode}
          crewTheme={humanPlayer.crewTheme ?? humanPlayer.homeSide}
          role={charCustomizer.mode === 'buy' ? charCustomizer.role : charCustomizer.piece.role}
          side={charCustomizer.mode === 'buy' ? charCustomizer.side : charCustomizer.piece.side}
          cost={charCustomizer.mode === 'buy' ? charCustomizer.cost : undefined}
          initialName={charCustomizer.mode === 'edit' ? charCustomizer.piece.customName ?? '' : ''}
          existingCrewNames={myPieces
            .map((pc) => pc.customName)
            .filter((n): n is string => Boolean(n?.trim()))}
          onCancel={() => setCharCustomizer(null)}
          onConfirm={({ customName }) => {
            if (charCustomizer.mode === 'buy') {
              const { role, side, cost } = charCustomizer;
              if (gameRef.current.phase !== 'NEED_DRAW') {
                setCharCustomizer(null);
                return;
              }
              setGame((prev) => {
                if (prev.phase !== 'NEED_DRAW') return prev;
                const next = cloneState(prev);
                buyPieceForPlayer(next, humanPlayer.id, side, role, selectedPiece?.coord, {
                  customName,
                });
                return next;
              });
              setCharCustomizer(null);
              const label = customName ? `${customName} (${ROLE_META[role].label})` : ROLE_META[role].label;
              setCelebration({
                title: 'New Crew Hired!',
                items: [`You bought ${label} on ${side} Side for $${cost.toLocaleString()}!`],
                accentColor: '#2ecc71',
                onDone: () => setCelebration(null),
              });
            } else {
              const targetPiece = charCustomizer.piece;
              setGame((prev) => {
                const next = cloneState(prev);
                updatePieceLookForPlayer(next, humanPlayer.id, targetPiece.id, {
                  customName,
                });
                return next;
              });
              setCharCustomizer(null);
              triggerToast(
                `Named ${ROLE_META[targetPiece.role].label}: ${customName || ROLE_META[targetPiece.role].label}!`,
              );
            }
          }}
        />
      )}

      {carCustomizerMode && humanPlayer && (
        <CarCustomizerModal
          mode={carCustomizerMode}
          crewTheme={humanPlayer.crewTheme ?? humanPlayer.homeSide}
          initialCustom={humanPlayer.carCustom}
          onCancel={() => setCarCustomizerMode(null)}
          onConfirm={(carCustom: CarCustomization) => {
            const baseStyle = PIMP_MOBILE_STYLES[humanPlayer.crewTheme ?? humanPlayer.homeSide];
            const carLabel = carCustom.carName?.trim() || baseStyle.modelName;
            if (carCustomizerMode === 'buy') {
              if (
                humanPlayer.hasCar ||
                humanPlayer.cash < GAME_CONFIG.CAR_BUY_COST ||
                gameRef.current.phase !== 'NEED_DRAW'
              ) {
                setCarCustomizerMode(null);
                return;
              }
              setGame((prev) => {
                if (prev.phase !== 'NEED_DRAW') return prev;
                const next = cloneState(prev);
                buyCarForPlayer(next, humanPlayer.id, carCustom);
                return next;
              });
              setCarCustomizerMode(null);
              setCelebration({
                title: `${carLabel} Unlocked!`,
                items: [
                  `Paid $${GAME_CONFIG.CAR_BUY_COST.toLocaleString()} cash!`,
                  'After you draw a card, pick any piece in the popup to drive straight there on any side.',
                ],
                accentColor: '#38bdf8',
                onDone: () => setCelebration(null),
              });
            } else {
              setGame((prev) => {
                const next = cloneState(prev);
                updateCarCustomForPlayer(next, humanPlayer.id, carCustom);
                return next;
              });
              setCarCustomizerMode(null);
              triggerToast(`Saved custom look for ${carLabel}!`);
            }
          }}
        />
      )}

      {showUpgradeModal && canBuyOrUpgrade && humanPlayer && (
        <UpgradePieceModal
          player={humanPlayer}
          upgradeablePieces={upgradeablePieces}
          onUpgradePiece={(piece, upg, hadLove, clearedJobCount) => {
            if (humanPlayer.cash < upg.cost || gameRef.current.phase !== 'NEED_DRAW') return;
            const oldLabel = getPieceDisplayName(piece, ROLE_META[piece.role].label);
            const newLabel = ROLE_META[upg.nextRole].label;
            setGame((prev) => {
              if (prev.phase !== 'NEED_DRAW') return prev;
              const next = cloneState(prev);
              upgradePieceForPlayer(next, humanPlayer.id, piece.id);
              return next;
            });
            setShowUpgradeModal(false);
            setCelebration({
              title: 'Crew Upgraded!',
              items: [
                `You upgraded ${oldLabel} → ${newLabel} (${piece.side} ${piece.coord}) for $${upg.cost.toLocaleString()}!`,
                ...(hadLove
                  ? [`💔→💃 ${oldLabel} is no longer in love (-$100/4 turns loss cleared)!`]
                  : []),
                ...(clearedJobCount > 0
                  ? [
                      `💼 ${oldLabel} lost ${clearedJobCount} job${clearedJobCount > 1 ? 's' : ''} after stepping up to ${newLabel}.`,
                    ]
                  : []),
              ],
              accentColor: '#f5b942',
              onDone: () => setCelebration(null),
            });
          }}
          onClose={() => setShowUpgradeModal(false)}
        />
      )}

      {showRulesModal && (
        <ModalDialog
          title="Rules & Active Jobs"
          onClose={() => setShowRulesModal(false)}
          actions={[{ label: 'Close', variant: 'primary', onClick: () => setShowRulesModal(false) }]}
        >
          <div className="space-y-3 text-xs leading-relaxed text-[#d3d9eb]">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleMute}
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#2f3447] bg-[#1f2330] px-3 py-1.5 text-xs font-bold text-white hover:border-[#f5b942]"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>{muted ? 'Unmute SFX' : 'Mute SFX'}</span>
              </button>
            </div>

            <ul className="space-y-1.5">
              <li>
                <strong className="text-white">Turn Flow &amp; 4 Mystery Cards:</strong> You{' '}
                <strong className="text-[#f5b942]">
                  must Buy (Crew, Guns, Bullets, Car) or Upgrade pieces BEFORE drawing a card
                </strong>{' '}
                (buying and upgrading lock once you draw). Next, draw a card and move one piece to
                that square <strong className="text-white">on its own side</strong> (max 2 pieces
                per square). Every square holds <strong className="text-[#f5b942]">4 shuffled mystery cards</strong>{' '}
                tailored to your character&apos;s role and district — pick 1 card to reveal your
                street fate! (Bottom Bitches rarely miss, Kingpins &amp; Pimps play big stakes, and
                H.I.T.s carry higher rookie risk.) Each <strong className="text-white">New Game</strong>{' '}
                locks in 1 of <strong className="text-[#f5b942]">10 rotating Mystery Deck editions</strong>{' '}
                for the entire match (currently <strong className="text-white">Deck #{activeDeckEdition.id}: {activeDeckEdition.name}</strong>).
              </li>
              <li>
                <strong className="text-white">Squad Armory (Guns, AK-47 &amp; $700 Bullets):</strong>{' '}
                Weapons and bullets belong to your <strong className="text-white">whole squad</strong> —
                you must have a <strong className="text-[#f5b942]">Pimp, Bodyguard, Bottom Bitch, or Kingpin</strong>{' '}
                on that side to use a gun (<strong className="text-white">H.I.T.s &amp; Hoes cannot use guns</strong>). Buy a{' '}
                <strong className="text-white">Gun for ${GAME_CONFIG.GUN_FLAT_COST.toLocaleString()}</strong>{' '}
                (flat price on every side) or an{' '}
                <strong className="text-[#fb923c]">AK-47 for ${GAME_CONFIG.AK47_COST.toLocaleString()}</strong>{' '}
                (or both) before drawing, plus{' '}
                <strong className="text-[#ff8a80]">${GAME_CONFIG.BULLET_COST} shared bullets</strong>. When
                armed, tap <strong className="text-white">Shoot Outsider</strong>{' '}
                <strong className="text-[#f5b942]">BEFORE drawing a card</strong> to hit rival
                Bottom Bitches, Pimps, Kingpins, or Bodyguards{' '}
                <strong className="text-white">on the exact same side</strong> (never across sides).
                A standard Gun shoots <strong className="text-white">1 rival</strong>; an{' '}
                <strong className="text-[#fb923c]">AK-47 shoots up to 3 different rivals</strong>{' '}
                on that side in one turn (you <strong className="text-white">cannot shoot the same person more than once</strong>{' '}
                in that burst). Your turn ends immediately — no card draw! If your shot eliminates a
                rival player, you <strong className="text-emerald-300">inherit all their cash</strong>{' '}
                and <strong className="text-[#fde047]">all their remaining pieces switch to your color</strong>.
              </li>
              <li>
                <strong className="text-white">
                  AK-47 Drive-By (${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()} · 3 Bullets · Other Side):
                </strong>{' '}
                Before drawing a card, if your squad owns the{' '}
                <strong className="text-[#fb923c]">AK-47</strong>, has{' '}
                <strong className="text-white">3+ shared bullets loaded</strong>, and pays{' '}
                <strong className="text-white">${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()}</strong>,
                tap <strong className="text-[#fdba74]">🚗🔥 Drive-By</strong> to raid{' '}
                <strong className="text-white">another side you&apos;re not currently on</strong>{' '}
                that has at least <strong className="text-white">3 shootable enemies</strong>. Pick
                3 different targets, blast them one by one, and skirt back to your spot laughing
                (costs ${GAME_CONFIG.DRIVE_BY_COST.toLocaleString()} + 3 bullets and ends your turn
                immediately).
              </li>
              <li>
                <strong className="text-white">
                  Custom Pimp Mobile (${GAME_CONFIG.CAR_BUY_COST.toLocaleString()}):
                </strong>{' '}
                Anyone can buy their custom car in <strong className="text-[#f5b942]">Buy</strong>{' '}
                before drawing for{' '}
                <strong className="text-[#7dd3fc]">
                  ${GAME_CONFIG.CAR_BUY_COST.toLocaleString()}
                </strong>
                . Once you own a car,
                after flipping any card you can pick any piece in the popup and drive straight to
                that card on <strong className="text-white">any side of the board</strong> (turn
                ends immediately, no square action).
              </li>
              <li>
                <strong className="text-white">Taxi Ride (${GAME_CONFIG.TAXI_RIDE_COST} Flat Fare):</strong>{' '}
                Before drawing a card, tap <strong className="text-[#fde047]">🚕 Take a Ride ($250)</strong>,
                pay <strong className="text-white">${GAME_CONFIG.TAXI_RIDE_COST}</strong>, and pick which
                crew piece you want to move. Next, draw a card and choose{' '}
                <strong className="text-white">any open side of the board</strong> for that square.
                Leaving a side <strong className="text-[#ff8a80]">forfeits</strong> that piece&apos;s
                jobs on the old side, and your turn ends immediately (no square outcome). All old
                cab cards have been removed from the deck.
              </li>
              <li>
                <strong className="text-white">Same-Side Specials:</strong> Shoot Outsider (needs
                BG on side; hits BG/Kingpin/Pimp/BB), Rob Outsider ($500 from rival on side), Kidnap
                Outsider (removes rival piece on side), Position Bodyguard (move BG on side anywhere
                on any side — turn ends, no square effect), Persuade Hoe (Kingpin converts rival
                HIT/Hoe/BB on side).
              </li>
              <li>
                <strong className="text-white">Dice Roll &amp; Draft:</strong> Hit{' '}
                <strong className="text-[#f5b942]">New Game</strong> to roll dice for turn order.
                In order from highest roll to lowest, each player drafts any of the 8 available
                Pimp crews (Red, Yellow, Orange, Black, Purple, Green, or the all-female Pink &amp;
                Blue Queens), chooses any open side of town, and places their starting Pimp on
                that side.
              </li>
              <li>
                <strong className="text-white">Start &amp; Elimination:</strong> Every player starts
                with <strong className="text-white">1 Pimp</strong>. Lose{' '}
                <strong className="text-white">all</strong> of your Pimps &amp; Kingpins (
                {GAME_CONFIG.MAX_SHOTS} shots or kidnapped) or hit{' '}
                {formatMoney(GAME_CONFIG.DEBT_LIMIT)} debt and you&apos;re out—all remaining pieces
                come off the board.
              </li>
              <li>
                <strong className="text-white">Turf Dominance (3+ Crew):</strong> Hold{' '}
                <strong className="text-[#f5b942]">3 or more crew</strong> on any side (and more
                than any rival there) to lock down that side. Rivals pay a{' '}
                <strong className="text-white">
                  ${TURF_TOLL_RATES.North.toLocaleString()} Street Tax on entry
                </strong>{' '}
                on every side, plus{' '}
                <strong className="text-amber-300">
                  15% of any money their crew earns on your turf
                </strong>
                . If you take over a rival&apos;s turf by outnumbering them, the previous owner{' '}
                <strong className="text-emerald-300">
                  instantly pays you ${TURF_TOLL_RATES.North.toLocaleString()}
                </strong>{' '}
                (even into debt)!
              </li>
              <li>
                <strong className="text-white">Install on Phone:</strong> Tap{' '}
                <strong className="text-[#f5b942]">Install App</strong> in the top bar (or use
                Chrome&apos;s ⋮ → <em>Add to Home screen</em> / Safari&apos;s <em>Share → Add to Home Screen</em>
                ) to play full-screen and offline.
              </li>
            </ul>

            <div className="border-t border-[#2f3447] pt-2">
              <div className="mb-1.5 font-extrabold text-[#f5b942]">Active Jobs</div>
              {game.players.every((p) => getAllActiveJobsForPlayer(p).length === 0) ? (
                <div className="text-[#98a0b8]">No active periodic jobs yet.</div>
              ) : (
                <div className="space-y-1">
                  {game.players.flatMap((p) =>
                    getAllActiveJobsForPlayer(p).map((job) => (
                      <div key={`${p.id}-${job.id}`} className="font-mono text-[11px]">
                        <span style={{ color: p.color }} className="font-bold">
                          {p.name}
                        </span>{' '}
                        · {job.side} · {job.label} (in {job.counter}t)
                      </div>
                    )),
                  )}
                </div>
              )}
            </div>
          </div>
        </ModalDialog>
      )}

      {game.phase === 'GAME_OVER' && !shootout && !saveSlotsModalTab && !showNewGameDraft && (
        <GameOverModal
          game={game}
          savedSlotCount={savedSlotCount}
          onNewGame={handleOpenNewGameDraft}
          onLoadGame={() => setSaveSlotsModalTab('load')}
        />
      )}

      {streetShowdown && (
        <StreetShowdownOverlay
          data={streetShowdown}
          onResolve={handleResolveShowdown}
        />
      )}

      {showTurfRadar && (
        <TurfRadarModal
          game={game}
          onClose={() => setShowTurfRadar(false)}
          onNavigateToSide={(side) => scrollToQuadrant(side, 450)}
        />
      )}

      {showIntro && (
        <IntroSplashScreen
          pendingInviteCode={pendingInviteCode}
          onlineYourTurnCount={onlineYourTurnCount}
          savedGameMeta={latestSavedMeta}
          savedSlotCount={savedSlotCount}
          skipIntroAnimation={skipIntroOnMenuReturn}
          onResumeGame={handleResumeGame}
          onLoadGame={() => setSaveSlotsModalTab('load')}
          onStartGame={() => {
            setSkipIntroOnMenuReturn(false);
            setShowIntro(false);
            setShowNewGameDraft(true);
          }}
          onOpenOnline={() => {
            setShowOnlineModal(true);
          }}
        />
      )}

      {((!showIntro && showNewGameDraft && !activeRoom) || onlineDraftRoom) && (
        <NewGameDraftModal
          initialAiCount={aiCount}
          canClose={true}
          savedGameMeta={latestSavedMeta}
          savedSlotCount={savedSlotCount}
          onResumeSavedGame={handleResumeGame}
          onAiCountChange={setAiCount}
          onCancel={() => {
            setShowNewGameDraft(false);
            setOnlineDraftRoom(null);
          }}
          onComplete={(slots) => {
            if (onlineDraftRoom && authUser) {
              void hostStartOnlineMatchWithDraft(onlineDraftRoom, authUser, slots)
                .then((started) => {
                  if (started) {
                    setActiveRoom(started);
                    setActiveRoomId(started.roomId);
                    triggerToast(`Match "${started.name}" started!`);
                  }
                })
                .catch((err) => {
                  triggerToast(err instanceof Error ? err.message : 'Could not start match.', 'info');
                });
              setOnlineDraftRoom(null);
            } else {
              handleCompleteNewGameDraft(slots);
            }
          }}
          onlineSeats={onlineDraftRoom?.seats ?? null}
        />
      )}

      {showOnlineModal && (
        <OnlineMultiplayerModal
          user={authUser}
          authReady={authReady}
          myRooms={myOnlineRooms}
          activeRoom={activeRoom}
          pendingInviteCode={pendingInviteCode}
          notificationPermission={notificationPermission}
          onRequestNotifications={requestNotificationPermission}
          onSelectRoom={(selected) => {
            if (!selected) {
              setActiveRoomId(null);
              setActiveRoom(null);
              lastSyncedSeqRef.current = -1;
              return;
            }
            lastSyncedSeqRef.current = -1;
            setActiveRoomId(selected.roomId);
            setActiveRoom(selected);
            if (selected.status === 'active' || selected.status === 'finished') {
              setShowIntro(false);
              setShowNewGameDraft(false);
            }
          }}
          onClearInviteCode={() => {
            setPendingInviteCode(null);
            clearInviteRoomFromUrl();
          }}
          onStartDraft={(room) => {
            let draftRoom = room;
            const humanSeats = room.seats.filter((s) => !s.isCpu);
            const targetTotal = room.fillWithAi
              ? Math.max(humanSeats.length, Math.min(8, room.maxPlayers))
              : humanSeats.length;
            if (room.fillWithAi && room.seats.length < targetTotal) {
              const aiNeeded = targetTotal - room.seats.length;
              const aiNames = pickInitialAiNames(aiNeeded);
              const nextSeats = [...room.seats];
              for (let i = 0; i < aiNeeded; i++) {
                nextSeats.push({
                  seatIndex: nextSeats.length,
                  uid: room.hostUid,
                  displayName: aiNames[i] ?? `AI ${i + 1}`,
                  isCpu: true,
                  ready: true,
                });
              }
              draftRoom = { ...room, seats: nextSeats };
            }
            setShowOnlineModal(false);
            setOnlineDraftRoom(draftRoom);
          }}
          onClose={() => setShowOnlineModal(false)}
          onToast={triggerToast}
        />
      )}

      {saveSlotsModalTab && (
        <SaveSlotsModal
          initialTab={saveSlotsModalTab}
          currentGame={game}
          slotMetas={slotMetas}
          autoSaveMeta={getAutoSaveMeta()}
          onSaveToSlot={handleSaveToSlot}
          onLoadFromSlot={handleLoadFromSlot}
          onLoadAutoSave={handleLoadAutoSave}
          onDeleteSlot={handleDeleteSlot}
          onClose={() => setSaveSlotsModalTab(null)}
        />
      )}

      {showActivePiecesModal && (
        <ModalDialog
          title={`👥 Your Active Pieces (${myPieces.length})`}
          description="Tap any character to select them and jump straight to their quadrant, or rename them."
          actions={[
            {
              label: 'Close',
              variant: 'primary',
              onClick: () => setShowActivePiecesModal(false),
            },
          ]}
        >
          {myPieces.length === 0 ? (
            <div className="my-3 text-[13px] text-[#98a0b8]">No active pieces remaining.</div>
          ) : (
            <div className="my-3 max-h-[60vh] space-y-3 overflow-y-auto pr-0.5">
              {SIDES.map((side) => {
                const sidePieces = myPieces.filter((pc) => pc.side === side);
                if (sidePieces.length === 0) return null;
                const acc = SIDE_ACCENT[side];
                return (
                  <div
                    key={side}
                    className={`rounded-[12px] border p-2 ${acc.ring} ${acc.tint}`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2 px-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-display text-xs font-black uppercase tracking-wide ${acc.text}`}
                        >
                          {side} Side
                        </span>
                        <span className="rounded bg-black/35 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#e2e8f0]">
                          {sidePieces.length} {sidePieces.length === 1 ? 'piece' : 'pieces'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowActivePiecesModal(false);
                          scrollToQuadrant(side);
                        }}
                        className={`rounded-[6px] border border-white/15 bg-black/35 px-2 py-0.5 text-[10px] font-extrabold ${acc.text} hover:bg-black/55`}
                      >
                        Jump →
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {sidePieces.map((pc) => {
                        const meta = ROLE_META[pc.role];
                        const isSel = selectedPiece?.id === pc.id;
                        const jobsHere = (humanPlayer?.sideJobs[pc.side] ?? []).filter(
                          (j) => j.pieceId === pc.id,
                        ).length;
                        const artTheme = humanPlayer?.crewTheme ?? pc.side;
                        const art = getPieceArtwork(artTheme, pc.role);
                        const displayName = getPieceDisplayName(pc, meta.label);
                        return (
                          <div
                            key={pc.id}
                            className={`flex w-full flex-col items-stretch gap-2 rounded-[10px] border px-2.5 py-2 text-left text-[12px] transition-colors ${
                              isSel
                                ? 'border-[#f5b942] bg-[#2a2417]'
                                : 'border-[#2f3447] bg-[#1f2330] hover:border-[#4b5370]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setGame((prev) => ({ ...prev, selectedPieceId: pc.id }));
                                setShowActivePiecesModal(false);
                                scrollToQuadrant(pc.side);
                              }}
                              className="flex w-full min-w-0 items-center gap-2.5 text-left font-extrabold text-white focus:outline-none"
                            >
                              {art ? (
                                <img
                                  src={art}
                                  alt={displayName}
                                  className="h-11 w-auto shrink-0 object-contain drop-shadow-[0_3px_5px_rgba(0,0,0,0.85)]"
                                />
                              ) : (
                                <span aria-hidden="true" className="text-[16px] leading-none">
                                  {meta.icon}
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="break-words text-[13px] font-black leading-tight text-white">
                                    {displayName}
                                  </span>
                                  {pc.customName?.trim() && (
                                    <span className="rounded bg-black/35 px-1.5 py-0.5 text-[10px] font-bold text-[#fde047]">
                                      {meta.short}
                                    </span>
                                  )}
                                </div>
                                <div className={`mt-0.5 font-mono text-[10.5px] font-bold ${acc.text}`}>
                                  {pc.side} {pc.coord}
                                </div>
                              </div>
                            </button>
                            <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-1.5">
                              <span className="flex flex-wrap items-center gap-1.5">
                                {(() => {
                                  const isGunUser = canRoleUseGun(pc.role);
                                  const myArmory = getSquadArmory(game, humanPlayer);
                                  if (!isGunUser || !myArmory.hasAnyWeapon) return null;
                                  return (
                                    <span
                                      className={`rounded-[5px] border px-1.5 py-0.5 font-mono text-[10px] font-black ${
                                        myArmory.hasAk47
                                          ? 'border-[#fb923c]/60 bg-[#3a1d10] text-[#fdba74]'
                                          : 'border-[#f5b942]/50 bg-[#2a2211] text-[#fde047]'
                                      }`}
                                    >
                                      {myArmory.hasAk47 ? '🔥 AK-47 (3x)' : '🔫 Squad Gun'}
                                      {myArmory.bullets > 0
                                        ? ` · ${myArmory.bullets} Bullet${myArmory.bullets === 1 ? '' : 's'}`
                                        : ''}
                                    </span>
                                  );
                                })()}
                                <span className="rounded-[5px] bg-[#2f354b] px-2 py-0.5 font-mono text-[10.5px] font-bold tabular-nums text-[#f3f5fa]">
                                  Shots: {pc.shots}/{GAME_CONFIG.MAX_SHOTS}
                                </span>
                                {jobsHere > 0 && (
                                  <span className="rounded-[5px] border border-[#f5b942]/45 bg-[#f5b942]/15 px-2 py-0.5 font-mono text-[10.5px] font-bold tabular-nums text-[#f5b942]">
                                    {pc.side} Jobs: {jobsHere}
                                  </span>
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setShowActivePiecesModal(false);
                                  setCharCustomizer({ mode: 'edit', piece: pc });
                                }}
                                title="Rename this character"
                                className="rounded-[7px] border border-[#f5b942]/65 bg-[#2a2212] px-2.5 py-1 text-[10.5px] font-black text-[#fde047] hover:bg-[#3a2f18] active:scale-95"
                              >
                                ✏️ Edit
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ModalDialog>
      )}

      {showCheckMoneyModal && humanPlayer && (
        <ModalDialog
          title="💰 My Cash Balance"
          description="Your current cash balance and active crew:"
          onClose={() => setShowCheckMoneyModal(false)}
          actions={[
            {
              label: 'Close',
              variant: 'primary',
              onClick: () => setShowCheckMoneyModal(false),
            },
          ]}
        >
          <div className="my-3">
            {(() => {
              const pl = humanPlayer;
              const isCurrent = pl.id === (game.players[game.turnIndex]?.id ?? -1);
              const plPieces = playerPieces(game, pl.id);
              const bySide = SIDES.map((s) => ({
                side: s,
                count: plPieces.filter((pc) => pc.side === s).length,
              })).filter((g) => g.count > 0);
              return (
                <div className="flex items-center justify-between rounded-xl border border-[#f5b942] bg-[#2c2211] px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3.5 w-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: pl.color }}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-extrabold text-white">
                          {pl.name}
                        </span>
                        {isCurrent && (
                          <span className="rounded-full bg-[#f5b942]/20 px-2 py-0.5 text-[9.5px] font-black uppercase text-[#fde047]">
                            Your Turn
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1 text-[10.5px] text-[#cbd5e1]">
                        {bySide.length === 0 ? (
                          <span>No active crew</span>
                        ) : (
                          <>
                            <span>Crew ({plPieces.length}):</span>
                            {bySide.map(({ side, count }) => {
                              const acc = SIDE_ACCENT[side];
                              return (
                                <span
                                  key={side}
                                  className={`rounded border px-1.5 py-0.5 font-mono text-[9.5px] font-bold leading-none ${acc.ring} ${acc.tint} ${acc.text}`}
                                >
                                  {side} {count}
                                </span>
                              );
                            })}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`font-mono text-xl font-black tabular-nums ${
                      pl.cash < 0 ? 'text-rose-400' : 'text-[#fde047]'
                    }`}
                  >
                    {formatMoney(pl.cash)}
                  </div>
                </div>
              );
            })()}
          </div>
        </ModalDialog>
      )}

      {showMyJobsModal && (
        <ModalDialog
          title="💼 My Active Jobs"
          description="Your periodic jobs pay out at the start of your turn every 4 turns. Tap a side to jump there."
          onClose={() => setShowMyJobsModal(false)}
          actions={[
            {
              label: 'Close',
              variant: 'primary',
              onClick: () => setShowMyJobsModal(false),
            },
          ]}
        >
          {(() => {
            const myJobs = humanPlayer ? getAllActiveJobsForPlayer(humanPlayer) : [];
            const rivalJobs = game.players
              .filter((p) => p.id !== humanPlayer?.id)
              .flatMap((p) =>
                getAllActiveJobsForPlayer(p).map((job) => ({ player: p, job })),
              );

            return (
              <div className="my-3 max-h-[60vh] space-y-3 overflow-y-auto pr-0.5">
                {myJobs.length === 0 ? (
                  <div className="rounded-xl border border-[#2f3447] bg-[#1a1e2b] px-3.5 py-3 text-xs font-semibold text-[#98a0b8]">
                    You have no active jobs yet. Land on job squares to earn upfront cash + recurring
                    payouts every 4 turns!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {myJobs.map((job) => {
                      const isNeg = job.val < 0 || /fall in love|drug habit/i.test(job.label);
                      const ownerPiece = game.pieces.find((pc) => pc.id === job.pieceId);
                      const pieceName = ownerPiece
                        ? getPieceDisplayName(ownerPiece, ROLE_META[ownerPiece.role].label)
                        : null;
                      return (
                        <button
                          key={job.id}
                          type="button"
                          onClick={() => {
                            setShowMyJobsModal(false);
                            scrollToQuadrant(job.side, 450);
                          }}
                          className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition hover:brightness-110 ${
                            isNeg
                              ? 'border-[#e74c3c]/60 bg-[#2c1216]'
                              : 'border-[#f5b942]/65 bg-[#251d0e]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-black text-white">
                              {job.label}
                            </div>
                            <div className="mt-0.5 text-[10.5px] font-bold text-[#cbd5e1]">
                              {job.side} Side{pieceName ? ` · ${pieceName}` : ''} · Pays in{' '}
                              <span className="text-[#fde047]">{job.counter}t</span>
                            </div>
                          </div>
                          <div
                            className={`shrink-0 font-mono text-sm font-black tabular-nums ${
                              isNeg ? 'text-[#ff8a80]' : 'text-[#4ade80]'
                            }`}
                          >
                            {isNeg ? '-' : '+'}${Math.abs(job.val).toLocaleString()}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {rivalJobs.length > 0 && (
                  <div className="border-t border-[#2f3447] pt-2.5">
                    <div className="mb-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#98a0b8]">
                      Other Players&apos; Active Jobs ({rivalJobs.length})
                    </div>
                    <div className="space-y-1.5">
                      {rivalJobs.map(({ player: rp, job }) => {
                        const isNeg = job.val < 0 || /fall in love|drug habit/i.test(job.label);
                        return (
                          <div
                            key={`${rp.id}-${job.id}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-[#2f3447] bg-[#141824] px-3 py-1.5 text-[11px]"
                          >
                            <div className="min-w-0 truncate">
                              <span style={{ color: rp.color }} className="font-black">
                                {shortPlayerName(rp)}
                              </span>{' '}
                              <span className="text-[#d3d9eb]">· {job.side} · {job.label}</span>
                            </div>
                            <span
                              className={`shrink-0 font-mono font-bold ${
                                isNeg ? 'text-[#ff8a80]' : 'text-[#fde047]'
                              }`}
                            >
                              {isNeg ? '-' : '+'}${Math.abs(job.val)} · {job.counter}t
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </ModalDialog>
      )}

      {saveToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-[#f5b942] bg-[#17120a]/95 px-4 py-2.5 text-xs font-black tracking-wide text-[#fde047] shadow-[0_6px_24px_rgba(0,0,0,0.85)] backdrop-blur-md"
        >
          <span className="text-base">💾</span>
          <span>{saveToast.message}</span>
        </div>
      )}

      {/* Interactive touch listener during AI turns to instantly clear AI auto-scroll lock */}
      {activePlayer?.isCpu && (
        <div
          aria-hidden="true"
          className="fixed inset-x-0 top-20 z-20 h-16 pointer-events-auto"
          onTouchStart={() => {
            // Tapping screen during AI turn releases scroll lock so human can scroll freely
            aiTurnStartedKeyRef.current = 'user_interrupted';
          }}
          onClick={() => {
            aiTurnStartedKeyRef.current = 'user_interrupted';
          }}
        />
      )}

      {showPiecePicker &&
        isHumanTurn &&
        game.phase === 'NEED_MOVE' &&
        humanPlayer &&
        game.drawnCard &&
        (myPieces.length > 1 || Boolean(humanPlayer.hasCar)) && (
          <PiecePickerModal
            game={game}
            player={humanPlayer}
            pieces={myPieces}
            drawnCard={game.drawnCard}
            initialUseCar={usingCar}
            onSelectPiece={(piece, useCarChoice) => {
              setUsingCar(useCarChoice);
              setShowPiecePicker(false);
              setGame((prev) => ({ ...prev, selectedPieceId: piece.id }));
              schedule(() => {
                scrollToQuadrant(piece.side);
              }, 100);
            }}
            onDriveToSide={(piece, destSide) => {
              const card = game.drawnCard;
              if (!card) return;
              setShowPiecePicker(false);
              setGame((prev) => ({ ...prev, selectedPieceId: piece.id }));
              scrollToQuadrant(piece.side, 260, () => {
                performCarRide(piece.id, destSide, card);
              });
            }}
            onClose={() => setShowPiecePicker(false)}
          />
        )}

      {showCarRideCharModal && isHumanTurn && humanPlayer?.hasCar && (
        <CarRideCharacterModal
          game={game}
          player={humanPlayer}
          pieces={myPieces}
          currentRiderId={ridingCarPieceId}
          onPickCharacter={handlePickCarRider}
          onCancelRide={() => {
            setRidingCarPieceId(null);
            setShowCarRideCharModal(false);
            triggerToast('Stepped back out of the car', 'info');
          }}
          onClose={() => setShowCarRideCharModal(false)}
        />
      )}

      {showCarRideSideModal &&
        isHumanTurn &&
        game.phase === 'NEED_MOVE' &&
        humanPlayer?.hasCar &&
        game.drawnCard &&
        ridingCarPieceId !== null &&
        (() => {
          const rider = myPieces.find((pc) => pc.id === ridingCarPieceId);
          if (!rider) return null;
          return (
            <CarRideSideModal
              game={game}
              player={humanPlayer}
              riderPiece={rider}
              drawnCard={game.drawnCard}
              onSelectSide={(destSide) => {
                const card = game.drawnCard;
                if (!card) return;
                setShowCarRideSideModal(false);
                scrollToQuadrant(rider.side, 220, () => {
                  performCarRide(rider.id, destSide, card, { alreadyBoarded: true });
                });
              }}
              onSwitchToWalk={() => {
                setShowCarRideSideModal(false);
                setRidingCarPieceId(null);
                setShowPiecePicker(true);
              }}
            />
          );
        })()}

      {showTaxiCharModal && isHumanTurn && humanPlayer && game.phase === 'NEED_DRAW' && (
        <TaxiRideCharacterModal
          game={game}
          player={humanPlayer}
          pieces={myPieces}
          bookedPieceId={game.activeTaxiPieceId ?? null}
          onPickCharacter={(piece) => {
            if (gameRef.current.phase !== 'NEED_DRAW') return;
            const alreadyPaid =
              gameRef.current.activeTaxiPieceId !== null &&
              gameRef.current.activeTaxiPieceId !== undefined;
            const name = getPieceDisplayName(piece, ROLE_META[piece.role].label);
            setShowTaxiCharModal(false);
            setGame((prev) => {
              if (prev.phase !== 'NEED_DRAW') return prev;
              const next = cloneState(prev);
              bookTaxiRideForPlayer(next, humanPlayer.id, piece.id);
              return next;
            });
            triggerToast(
              alreadyPaid
                ? `${name} is now in the taxi — draw your card to ride!`
                : `Paid $${GAME_CONFIG.TAXI_RIDE_COST}! ${name} is in the taxi — draw your card!`,
              'success',
            );
            scrollToDrawCard(500);
          }}
          onCancelRide={() => {
            setShowTaxiCharModal(false);
            setGame((prev) => {
              const next = cloneState(prev);
              cancelTaxiRideForPlayer(next, humanPlayer.id);
              return next;
            });
            triggerToast(`Stepped out of taxi ($${GAME_CONFIG.TAXI_RIDE_COST} refunded)`, 'info');
          }}
          onClose={() => setShowTaxiCharModal(false)}
        />
      )}

      {showTaxiSideModal &&
        isHumanTurn &&
        game.phase === 'NEED_MOVE' &&
        humanPlayer &&
        game.drawnCard &&
        game.activeTaxiPieceId !== null &&
        game.activeTaxiPieceId !== undefined &&
        (() => {
          const rider = myPieces.find((pc) => pc.id === game.activeTaxiPieceId);
          if (!rider) return null;
          return (
            <TaxiRideSideModal
              game={game}
              player={humanPlayer}
              riderPiece={rider}
              drawnCard={game.drawnCard}
              onSelectSide={(destSide) => {
                const card = game.drawnCard;
                if (!card) return;
                performTaxiRide(rider.id, destSide, card);
              }}
              onRefundAndWalk={() => {
                setShowTaxiSideModal(false);
                setGame((prev) => {
                  const next = cloneState(prev);
                  cancelTaxiRideForPlayer(next, humanPlayer.id);
                  return next;
                });
                triggerToast(`Refunded $${GAME_CONFIG.TAXI_RIDE_COST} — pick a piece to walk`, 'info');
                setShowPiecePicker(true);
              }}
            />
          );
        })()}

      {showArtPreview && (
        <Suspense fallback={null}>
          <PieceArtPreviewModal onClose={() => setShowArtPreview(false)} />
        </Suspense>
      )}

      {bloodSplatKey !== null && <BloodSplatOverlay splatKey={bloodSplatKey} />}

      <OfflineIndicator />
    </div>
  );
}
