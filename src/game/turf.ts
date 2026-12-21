import type { Piece, Player, Side } from './types';

export const TURF_TOLL_RATES: Record<Side, number> = {
  North: 300,
  West: 300,
  South: 300,
  East: 300,
};

export const TURF_EARNINGS_CUT_RATE = 0.15;

export const MIN_CREW_FOR_TURF_DOMINANCE = 3;

export interface TurfStatus {
  side: Side;
  owner: Player | null;
  crewCount: number;
  tollAmount: number;
  totalPiecesOnSide: number;
  breakdown: Array<{ player: Player; count: number }>;
}

/**
 * Calculates territory dominance across all 4 quadrants:
 * A player holds Turf Dominance on a side if they have at least 3 living pieces
 * on that side AND strictly more pieces than any other player on that side.
 */
export function getCityTurfDominance(
  pieces: Piece[],
  players: Player[],
): Record<Side, TurfStatus> {
  const sides: Side[] = ['North', 'East', 'South', 'West'];
  const res = {} as Record<Side, TurfStatus>;

  for (const side of sides) {
    const alivePieces = pieces.filter((p) => p.side === side);
    const countsByOwner = new Map<number, number>();

    for (const p of alivePieces) {
      const owner = players.find((pl) => pl.id === p.ownerId);
      if (owner && !owner.eliminated) {
        countsByOwner.set(owner.id, (countsByOwner.get(owner.id) ?? 0) + 1);
      }
    }

    const breakdown: Array<{ player: Player; count: number }> = [];
    countsByOwner.forEach((count, ownerId) => {
      const pl = players.find((x) => x.id === ownerId);
      if (pl) breakdown.push({ player: pl, count });
    });
    breakdown.sort((a, b) => b.count - a.count);

    let owner: Player | null = null;
    let dominantCount = 0;

    if (breakdown.length > 0) {
      const top = breakdown[0];
      const second = breakdown[1];
      if (
        top.count >= MIN_CREW_FOR_TURF_DOMINANCE &&
        (!second || top.count > second.count)
      ) {
        owner = top.player;
        dominantCount = top.count;
      }
    }

    res[side] = {
      side,
      owner,
      crewCount: dominantCount,
      tollAmount: TURF_TOLL_RATES[side],
      totalPiecesOnSide: alivePieces.length,
      breakdown,
    };
  }

  return res;
}

/**
 * Checks if a moving player's piece stepped onto a side dominated by another rival player.
 * If so, returns the turf owner and the street toll that must be paid.
 */
export function checkTurfTollEvent(
  destSide: Side,
  movingPlayerId: number,
  pieces: Piece[],
  players: Player[],
): { turfOwner: Player; tollAmount: number; crewCount: number } | null {
  const visitor = players.find((pl) => pl.id === movingPlayerId);
  if (!visitor || visitor.eliminated) return null;

  const cityTurf = getCityTurfDominance(pieces, players);
  const turf = cityTurf[destSide];

  if (turf.owner && turf.owner.id !== visitor.id && !turf.owner.eliminated) {
    return {
      turfOwner: turf.owner,
      tollAmount: turf.tollAmount,
      crewCount: turf.crewCount,
    };
  }

  return null;
}

/**
 * Computes the 15% cut owed to a rival turf owner whenever a player earns cash
 * on that dominated side.
 */
export function computeTurfEarningsCut(
  side: Side,
  earnerId: number,
  earnedAmount: number,
  pieces: Piece[],
  players: Player[],
): { turfOwner: Player; cutAmount: number; crewCount: number } | null {
  if (earnedAmount <= 0) return null;
  const turf = checkTurfTollEvent(side, earnerId, pieces, players);
  if (!turf) return null;
  const cutAmount = Math.min(earnedAmount, Math.round(earnedAmount * TURF_EARNINGS_CUT_RATE));
  if (cutAmount <= 0) return null;
  return {
    turfOwner: turf.turfOwner,
    cutAmount,
    crewCount: turf.crewCount,
  };
}
