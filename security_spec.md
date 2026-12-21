# Security Specification — Pimps & Hoes Online Multiplayer

## Phase 0: Data Invariants & Access Matrix

### Collections & Ownership
1. `/users/{uid}`
   - **Owner**: `request.auth.uid == uid` (Google Auth with `email_verified == true`).
   - **Reads (`get`, `list`)**: Owner only. No cross-user scraping.
   - **Creates**: Owner only; `uid == request.auth.uid`, `displayName` string `1..80`, `photoURL` optional string `<= 512`, `createdAt == request.time`, `updatedAt == request.time`.
   - **Updates**: Owner only; `uid` & `createdAt` immutable, `updatedAt == request.time`.
   - **Deletes**: Owner only.

2. `/games/{roomId}`
   - **Identifiers**: `roomId` matches `^[A-Za-z0-9_-]{4,24}$` (no path traversal, no `.` or `..`).
   - **PII Isolation**: Only non-PII `displayName` (`<= 60` chars) and `uid` are stored; no emails, phone numbers, or tokens.
   - **Reads (`get`)**: Signed-in verified user who is EITHER in `resource.data.participantUids` OR inspecting a specific room by exact `roomId` while `resource.data.status == 'lobby'`. Once `'active'` or `'finished'`, only `participantUids` can `get`.
   - **Lists (`list`)**: Signed-in verified user strictly constrained to `request.auth.uid in resource.data.participantUids`. Unscoped `list` is denied.
   - **Creates**: Signed-in verified user becomes `hostUid == request.auth.uid`, `roomId == roomId`, `status == 'lobby'`, `maxPlayers` in `2..4`, `participantUids == [request.auth.uid]`, `seats` size `1..4`, `turnUid == request.auth.uid`, `stateSeq == 0`, `createdAt == request.time`, `updatedAt == request.time`.
   - **Updates (4 Explicit Transitions)**:
     1. **Join Lobby**: Non-member joins `'lobby'` room where `existing.participantUids.size() < existing.maxPlayers`. Can ONLY modify `participantUids`, `seats`, `updatedAt`, `lastEvent`. Must append ONLY `request.auth.uid` to `participantUids` while preserving all existing UIDs.
     2. **Leave Lobby**: Non-host member removes ONLY themselves from `'lobby'` `participantUids`.
     3. **Member Seat Pick in Lobby**: Existing `'lobby'` member updates ONLY `seats`, `updatedAt`, `lastEvent`. Cannot alter `hostUid`, `participantUids`, `status`, `maxPlayers`, or `name`.
     4. **Host Start / Config in Lobby**: `hostUid` updates `'lobby'` room to configure seats or transition `status` from `'lobby'` to `'active'` with initial `gameState` map and `turnUid in participantUids`.
     5. **Active Turn Sync**: While `existing.status == 'active'`, ONLY `existing.turnUid == request.auth.uid` (which is the active human player's UID, or `hostUid` while host steps an AI turn) may update `gameState`, `turnUid`, `turnPlayerId`, `round`, `turn`, `stateSeq`, `status`, `lastEvent`, `updatedAt`. Requires `incoming.stateSeq == existing.stateSeq + 1`, immutable `hostUid`, `roomId`, `participantUids`, `createdAt`, `maxPlayers`. Once `status == 'finished'`, gameplay writes are locked (terminal state).
   - **Deletes**: Only `hostUid == request.auth.uid`.

3. **Catch-all**: Global deny-all (`match /{document=**} { allow read, write: if false; }`) at the top of rules.

## Dirty Dozen Test Payloads (Mapped to Rules)
1. Unauthenticated read/list of `/games` -> Denied (`isVerifiedUser()` false).
2. `list` on `/games` without `array-contains` on `participantUids` -> Denied (`request.auth.uid in resource.data.participantUids` fails query evaluation).
3. Non-member `get` on an `'active'` or `'finished'` game -> Denied (`status != 'lobby'`).
4. Stranger trying to join a full game (`participantUids.size() >= maxPlayers`) -> Denied.
5. Stranger trying to add someone else's UID or wipe existing UIDs on join -> Denied (`incoming.participantUids.hasAll(existing.participantUids)` and `size() == existing + 1` and `uid in incoming`).
6. Non-turn player trying to overwrite `gameState` or steal `turnUid` during active game -> Denied (`request.auth.uid == existing.turnUid` fails).
7. Replaying/downgrading `stateSeq` (`stateSeq <= existing.stateSeq`) -> Denied (`incoming.stateSeq == existing.stateSeq + 1`).
8. Mutating `finished` game (`status == 'finished'`) -> Denied (no update path allows `existing.status == 'finished'`).
9. Non-host starting a `'lobby'` game or changing `maxPlayers` / `hostUid` -> Denied.
10. Overlong `name` / `hostName` (`> 60` chars) or `participantUids.size() > 4` -> Denied.
11. Backdated `createdAt` or `updatedAt` timestamp -> Denied (`== request.time`).
12. `roomId` traversal or malformed ID (`"../users/x"`) -> Denied (`isValidId(roomId)`).
