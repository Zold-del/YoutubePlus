import type { Tier } from "./types";
export interface TierCapability {
  id: string;
  label: string;
  minTier: Tier;
}

export const tierOrder: Tier[] = ["free", "plus", "premium"];

export function canAccess(requestedTier: Tier, minTier: Tier): boolean {
  return tierOrder.indexOf(requestedTier) >= tierOrder.indexOf(minTier);
}

export function requireTier<T>(currentTier: Tier, minTier: Tier, value: T): T | null {
  return canAccess(currentTier, minTier) ? value : null;
}
