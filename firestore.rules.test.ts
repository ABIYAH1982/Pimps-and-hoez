// Phase 0 Security Rules Verification Checklist (Dirty Dozen Cases)
// Used as reference test scenarios for Firebase Rules Unit Testing.
export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated list /games is denied', path: '/games', op: 'list', expectAllow: false },
  { id: 2, name: 'Unfiltered list /games without participantUids filter is denied', path: '/games', op: 'list', expectAllow: false },
  { id: 3, name: 'Non-participant get on active /games/{roomId} is denied', path: '/games/ROOM01', op: 'get', expectAllow: false },
  { id: 4, name: 'Non-participant get on lobby /games/{roomId} by exact code is allowed for verified user', path: '/games/ROOM01', op: 'get', expectAllow: true },
  { id: 5, name: 'Stranger cannot join full lobby (participantUids.size() == maxPlayers)', path: '/games/ROOM01', op: 'update', expectAllow: false },
  { id: 6, name: 'Joiner cannot remove existing participants or forge another UID', path: '/games/ROOM01', op: 'update', expectAllow: false },
  { id: 7, name: 'Off-turn participant cannot mutate active gameState', path: '/games/ROOM01', op: 'update', expectAllow: false },
  { id: 8, name: 'Active turn owner cannot replay stale stateSeq', path: '/games/ROOM01', op: 'update', expectAllow: false },
  { id: 9, name: 'Terminal finished game blocks further gameplay mutations', path: '/games/ROOM01', op: 'update', expectAllow: false },
  { id: 10, name: 'Non-host cannot start game or delete room', path: '/games/ROOM01', op: 'delete', expectAllow: false },
  { id: 11, name: 'Cross-user read/write on /users/{otherUid} is denied', path: '/users/otherUid', op: 'get', expectAllow: false },
  { id: 12, name: 'Oversized strings (>60 room name) or forged timestamps are denied', path: '/games/ROOM01', op: 'create', expectAllow: false },
] as const;
