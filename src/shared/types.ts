export type VideoKind = "long" | "short" | "live" | "unknown";

export interface WatchSession {
  id: string;
  videoId: string;
  channelId: string;
  channelTitle?: string;
  title?: string;
  startedAt: string;
  endedAt?: string;
  durationMs?: number;
  kind: VideoKind;
  genre?: string;
  lastPositionSeconds?: number;
  tabId?: number;
}

export interface DailyTotals {
  date: string; // ISO date (YYYY-MM-DD)
  totalMs: number;
  longMs: number;
  shortMs: number;
  liveMs: number;
  videoCount: number;
  longCount: number;
  shortCount: number;
  liveCount: number;
}

export interface ChannelAggregate {
  channelId: string;
  channelTitle?: string;
  totalMs: number;
  watchCount: number;
}

export interface GenreAggregate {
  genre: string;
  totalMs: number;
  watchCount: number;
}

export interface StatsSnapshot {
  totals: DailyTotals[];
  channels: ChannelAggregate[];
  genres: GenreAggregate[];
  updatedAt: string;
}

export type Tier = "free" | "plus" | "premium";

export interface Settings {
  tier: Tier;
  autoLikeThresholdSeconds: number;
  quickComments: string[];
  selectedThemeId: string;
  enableDynamicBackground: boolean;
  enableActionSounds: boolean;
  enablePlaybackSkins: boolean;
  productivityTimerMinutes: number;
  focusModeEnabled: boolean;
  allowAutoQuality: boolean;
  // License management
  userId?: string;
  licenseToken?: string;
  licenseExpiresAt?: string;
  licenseStatus?: string;
}

export interface LicenseStatus {
  tier: Tier;
  status: string;
  expiresAt?: string;
  token?: string;
  updatedAt: string;
}

export interface RewardState {
  points: number;
  lastClaimedAt?: string;
  unlockedCosmetics: string[];
}

export interface FriendScore {
  friendId: string;
  displayName: string;
  totalMs: number;
  updatedAt: string;
}

export interface ExtensionState {
  sessions: WatchSession[];
  stats: StatsSnapshot;
  settings: Settings;
  rewards: RewardState;
  friendScores: FriendScore[];
}

export interface Message<T extends string = string, P = unknown> {
  type: T;
  payload?: P;
}
