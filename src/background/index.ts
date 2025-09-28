import { ensureChromeApi } from "@shared/chrome";
import { onMessage } from "@shared/messaging";
import {
  appendSession,
  getSettings,
  updateSettings,
  saveStats,
  saveRewards,
  getState
} from "@shared/storage";
import { buildSnapshot } from "./statsManager";
import type { Message, Settings, WatchSession, StatsSnapshot, RewardState } from "@shared/types";
import { evaluateRewards } from "./rewards";
import { defaultSettings } from "@shared/defaults";
import { getLicenseStatus, shouldRefreshLicense, isLicenseExpired } from "@shared/licensing";

const chromeApi = ensureChromeApi();

interface WatchEventPayload {
  session: WatchSession;
}

async function handleWatchEvent({ session }: WatchEventPayload) {
  await appendSession(session);
  const settings = await getSettings();
  const state = await getState();
  const snapshot = buildSnapshot(state.sessions ?? []);
  await saveStats(snapshot);

  const rewards = evaluateRewards(state.rewards ?? { points: 0, unlockedCosmetics: [] }, session, settings.tier);
  await saveRewards(rewards);

  chromeApi.runtime.sendMessage({ type: "stats:updated", payload: snapshot } satisfies Message);
  chromeApi.runtime.sendMessage({ type: "rewards:updated", payload: rewards } satisfies Message);
}

onMessage("watch:started", handleWatchEvent);
onMessage("watch:updated", handleWatchEvent);
onMessage("watch:ended", handleWatchEvent);

onMessage("settings:get", async () => {
  const settings = await getSettings();
  return settings;
});

onMessage("settings:update", async (payload: Partial<Settings>) => {
  const settings = await updateSettings(payload);
  chromeApi.runtime.sendMessage({ type: "settings:updated", payload: settings } satisfies Message);
  return settings;
});

onMessage("stats:get", async () => {
  const state = await getState();
  return state.stats satisfies StatsSnapshot;
});

onMessage("rewards:get", async () => {
  const state = await getState();
  return state.rewards satisfies RewardState;
});

onMessage("license:refresh", async () => {
  return refreshLicense();
});

async function refreshLicense() {
  try {
    const settings = await getSettings();
    if (!settings.userId) {
      return { tier: "free", status: "inactive" };
    }

    const licenseStatus = await getLicenseStatus(settings.userId);
    
    // Update settings with new license info
    const updatedSettings = await updateSettings({
      tier: licenseStatus.tier,
      licenseToken: licenseStatus.token,
      licenseExpiresAt: licenseStatus.expiresAt,
      licenseStatus: licenseStatus.status
    });

    chromeApi.runtime.sendMessage({ type: "license:updated", payload: licenseStatus } satisfies Message);
    return licenseStatus;
  } catch (error) {
    console.error("Failed to refresh license:", error);
    // Downgrade to free on error
    await updateSettings({ tier: "free", licenseStatus: "error" });
    return { tier: "free", status: "error" };
  }
}

chromeApi.runtime.onInstalled.addListener(async () => {
  const current = await getSettings().catch(() => defaultSettings);
  if (!current) {
    await updateSettings(defaultSettings);
  }
  
  // Set up alarms
  chromeApi.alarms.create("daily-summary", { when: Date.now() + 5_000, periodInMinutes: 60 * 24 });
  chromeApi.alarms.create("license-refresh", { when: Date.now() + 10_000, periodInMinutes: 60 * 6 }); // Every 6 hours
  
  // Initial license check
  setTimeout(() => refreshLicense(), 2000);
});

chromeApi.alarms.onAlarm.addListener(async (alarm: any) => {
  switch (alarm.name) {
    case "daily-summary":
      const state = await getState();
      await chromeApi.runtime.sendMessage({ type: "stats:daily", payload: state.stats } satisfies Message);
      break;
    case "license-refresh":
      await refreshLicense();
      break;
  }
});
