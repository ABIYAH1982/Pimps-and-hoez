import type { CarCustomization, PieceCustomization } from './customization';

export type Side = 'North' | 'East' | 'South' | 'West';
export type CrewTheme = 'North' | 'East' | 'South' | 'West' | 'Purple' | 'Green' | 'Pink' | 'Blue' | 'HunterGreen' | 'Peach';
export type Row = 'A' | 'B' | 'C' | 'D';
export type Col = '1' | '2' | '3' | '4';
export type Coord = `${Row}${Col}`;
export type Role = 'Pimp' | 'Kingpin' | 'HIT' | 'Hoe' | 'BB' | 'BG';

export type OutcomeType =
  | 'start'
  | 'nothing'
  | 'cash'
  | 'rob_all'
  | 'rob_half'
  | 'tax'
  | 'lose_turn'
  | 'payday'
  | 'job'
  | 'cab'
  | 'get_shot'
  | 'buy_car'
  | 'free_hit'
  | 'shoot_outsider'
  | 'rob_outsider_half'
  | 'kidnap_outsider'
  | 'pos_bg'
  | 'persuade_hoe';

export interface Outcome {
  label: string;
  type: OutcomeType;
  val: number;
  interval?: number;
  upfront?: number;
}

export interface RoleMeta {
  icon: string;
  short: string;
  label: string;
}

export interface Piece {
  id: number;
  ownerId: number;
  role: Role;
  side: Side;
  coord: Coord;
  shots: number;
  hasGun?: boolean;
  hasAk47?: boolean;
  bullets?: number;
  customName?: string;
  customization?: PieceCustomization;
}

export interface SideJob {
  id: number;
  pieceId: number;
  label: string;
  val: number;
  interval: number;
  counter: number;
  coord?: Coord;
}

export interface Player {
  id: number;
  name: string;
  isCpu: boolean;
  homeSide: Side;
  crewTheme: CrewTheme;
  cash: number;
  turnsTaken: number;
  eliminated: boolean;
  skipNextTurn: boolean;
  hasCar: boolean;
  carCustom?: CarCustomization;
  hasGun?: boolean;
  hasAk47?: boolean;
  bullets?: number;
  color: string;
  sideJobs: Record<Side, SideJob[]>;
}

export interface DraftSlot {
  isCpu: boolean;
  displayName: string;
  roll: number;
  crewTheme: CrewTheme;
  side: Side;
  startCoord: Coord;
  uid?: string;
  seatIndex?: number;
}

export interface Trail {
  fromSide: Side;
  fromCoord: Coord;
  toSide: Side;
  toCoord: Coord;
  pieceId: number;
}

export type MoveType = 'same_quad' | 'neighbor_jump' | 'bg_guard' | 'hire' | 'car_ride' | 'taxi_ride';

export interface MoveDest {
  side: Side;
  coord: Coord;
  moveType: MoveType;
}

export interface FlyingPieceAnim {
  pieceId: number;
  icon: string;
  label: string;
  color: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  destSide: Side;
  destCoord: Coord;
  artwork?: string | null;
  artworkFaces?: 'left' | 'right';
  customization?: PieceCustomization;
  carMode?: boolean;
  alreadyBoarded?: boolean;
  carArtwork?: string | null;
  carFaces?: 'left' | 'right';
  carCustom?: CarCustomization;
  crewTheme?: CrewTheme;
}

export interface ModalAction {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  onClick: () => void;
}

export interface PendingModal {
  title: string;
  description: string;
  actions: ModalAction[];
  dismissible?: boolean;
}

export interface LogEntry {
  id: number;
  round: number;
  turnText: string;
  message: string;
  tone: 'neutral' | 'gain' | 'loss' | 'alert' | 'move';
}

export type GamePhase =
  | 'NEED_DRAW'
  | 'NEED_MOVE'
  | 'ANIMATING'
  | 'AWAITING_CHOICE'
  | 'POSITIONING_BG'
  | 'PLACING_FREE_HIT'
  | 'POST_MOVE'
  | 'GAME_OVER';

export interface PositioningBgState {
  playerId: number;
  side: Side;
  bgIds: number[];
  selectedBgId: number;
}

export interface PlacingFreeHitState {
  playerId: number;
  side: Side;
  pieceName: string;
}

export interface PendingMysteryState {
  playerId: number;
  pieceId: number;
  side: Side;
  coord: Coord;
  role: Role;
  roleLabel: string;
  cashBefore: number;
  cards: Outcome[];
  deckId?: number;
}

export interface PeriodicPayoutEvent {
  playerId: number;
  playerName: string;
  playerColor: string;
  isCpu: boolean;
  pieceId: number;
  pieceName: string;
  role: Role;
  side: Side;
  jobLabel: string;
  amount: number;
  newCash: number;
  turfCut?: {
    ownerId: number;
    ownerName: string;
    ownerColor: string;
    cutAmount: number;
  };
}

export type RevealedMap = Record<string, boolean>;

export interface GameState {
  round: number;
  turn: number;
  deck: Coord[];
  discardPile: Coord[];
  turnIndex: number;
  phase: GamePhase;
  drawnCard: Coord | null;
  selectedPieceId: number | null;
  lastTrail: Trail | null;
  players: Player[];
  pieces: Piece[];
  nextPieceId: number;
  nextJobId: number;
  nextLogId: number;
  logs: LogEntry[];
  revealed: RevealedMap;
  modal: PendingModal | null;
  positioningBg: PositioningBgState | null;
  placingFreeHit?: PlacingFreeHitState | null;
  pendingMystery?: PendingMysteryState | null;
  pendingJobPayouts?: PeriodicPayoutEvent[] | null;
  activeTaxiPieceId?: number | null;
  mysteryDeckId?: number;
  winnerId: number | null;
  gameOverReason?: string | null;
  lastOutcomeBanner: {
    side: Side;
    coord: Coord;
    role: Role;
    label: string;
    playerName: string;
    tone: 'gain' | 'loss' | 'neutral' | 'alert';
    turfCutNote?: string;
  } | null;
}

export interface QuadrantPricing {
  buy: {
    HIT: number;
    BG: number;
    Pimp: number;
  };
  upgrade: {
    HIT_to_Hoe: number;
    Hoe_to_BB: number;
    Pimp_to_Kingpin: number;
  };
}
