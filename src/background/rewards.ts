import type { RewardState, WatchSession } from "@shared/types";
import { nowIso } from "@shared/time";

const POINTS_PER_MINUTE = 5;
const BONUS_PREMIUM = 1.5;

export function evaluateRewards(state: RewardState, session: WatchSession, tier: string): RewardState {
  const durationMinutes = ((session.durationMs ?? 0) / 1000) / 60;
  if (durationMinutes <= 0) {
    return state;
  }

  const basePoints = durationMinutes * POINTS_PER_MINUTE;
  const multiplier = tier === "premium" ? BONUS_PREMIUM : tier === "plus" ? 1.2 : 1;
  const earned = Math.round(basePoints * multiplier);

  const updated: RewardState = {
    ...state,
    points: state.points + earned,
    lastClaimedAt: nowIso()
  };

  if (updated.points >= 100 && !updated.unlockedCosmetics.includes("cosmetic-neon-bar")) {
    updated.unlockedCosmetics = [...updated.unlockedCosmetics, "cosmetic-neon-bar"];
  }

  if (updated.points >= 250 && !updated.unlockedCosmetics.includes("cosmetic-cyber-frame")) {
    updated.unlockedCosmetics = [...updated.unlockedCosmetics, "cosmetic-cyber-frame"];
  }

  return updated;
}
