import type { ExtensionState, Settings, StatsSnapshot, WatchSession, RewardState, FriendScore } from "./types";
import { defaultSettings, emptyRewards, emptyStats } from "./defaults";
import { ensureChromeApi } from "./chrome";

const STORAGE_KEY = "youtubeplus.state";

async function readState(): Promise<ExtensionState | null> {
  const chromeApi = ensureChromeApi();
  const result = await chromeApi.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY] ?? null;
}

async function writeState(state: ExtensionState): Promise<void> {
  const chromeApi = ensureChromeApi();
  await chromeApi.storage.local.set({ [STORAGE_KEY]: state });
}

async function ensureState(): Promise<ExtensionState> {
  const existing = await readState();
  if (existing) {
    return existing;
  }

  const seed = {
    sessions: [],
    stats: emptyStats,
    settings: defaultSettings,
    rewards: emptyRewards,
    friendScores: []
  } satisfies ExtensionState;

  await writeState(seed);
  return seed;
}

export async function getState(): Promise<ExtensionState> {
  return ensureState();
}

export async function getSettings(): Promise<Settings> {
  const state = await ensureState();
  return state.settings;
}

export async function updateSettings(partial: Partial<Settings>): Promise<Settings> {
  const state = await ensureState();
  const settings = { ...state.settings, ...partial };
  state.settings = settings;
  await writeState(state);
  return settings;
}

export async function appendSession(session: WatchSession): Promise<void> {
  const state = await ensureState();
  state.sessions = [...state.sessions.filter((s) => s.id !== session.id), session];
  await writeState(state);
}

export async function upsertSessions(sessions: WatchSession[]): Promise<void> {
  const state = await ensureState();
  const map = new Map<string, WatchSession>();
  for (const session of state.sessions) {
    map.set(session.id, session);
  }
  for (const session of sessions) {
    map.set(session.id, session);
  }
  state.sessions = Array.from(map.values());
  await writeState(state);
}

export async function saveStats(snapshot: StatsSnapshot): Promise<void> {
  const state = await ensureState();
  state.stats = snapshot;
  await writeState(state);
}

export async function saveRewards(rewardState: RewardState): Promise<void> {
  const state = await ensureState();
  state.rewards = rewardState;
  await writeState(state);
}

export async function saveFriendScores(scores: FriendScore[]): Promise<void> {
  const state = await ensureState();
  state.friendScores = scores;
  await writeState(state);
}

export async function resetAll(): Promise<void> {
  const chromeApi = ensureChromeApi();
  await chromeApi.storage.local.remove(STORAGE_KEY);
}
