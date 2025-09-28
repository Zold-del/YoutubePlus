import type { Settings, StatsSnapshot, RewardState, ExtensionState } from "./types";
import { generateUserId } from "./licensing";

export const defaultSettings: Settings = {
  tier: "free",
  autoLikeThresholdSeconds: 120,
  quickComments: ["Super vidéo ! 🔥", "Merci pour le partage !", "J'adore cette analyse 😊"],
  selectedThemeId: "ultra-dark",
  enableDynamicBackground: false,
  enableActionSounds: false,
  enablePlaybackSkins: false,
  productivityTimerMinutes: 25,
  focusModeEnabled: false,
  allowAutoQuality: true,
  userId: generateUserId(),
  licenseToken: undefined,
  licenseExpiresAt: undefined,
  licenseStatus: "inactive"
};

export const emptyStats: StatsSnapshot = {
  totals: [],
  channels: [],
  genres: [],
  updatedAt: new Date().toISOString()
};

export const emptyRewards: RewardState = {
  points: 0,
  unlockedCosmetics: []
};

export const initialState: ExtensionState = {
  sessions: [],
  stats: emptyStats,
  settings: defaultSettings,
  rewards: emptyRewards,
  friendScores: []
};
