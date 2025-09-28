import { ensureChromeApi } from "@shared/chrome";
import type { StatsSnapshot } from "@shared/types";

function getIconPath(): string {
  return "assets/icon-128.png";
}

export async function notifyProductivityReminder(minutesWatched: number) {
  const chromeApi = ensureChromeApi();
  await chromeApi.notifications.create(undefined, {
    type: "basic",
    iconUrl: getIconPath(),
    title: "Pause bien méritée",
    message: `Tu as regardé ${Math.round(minutesWatched)} minutes. On fait une pause ?`
  });
}

export async function notifySubscription(channelTitle: string, videoTitle: string) {
  const chromeApi = ensureChromeApi();
  await chromeApi.notifications.create(undefined, {
    type: "basic",
    iconUrl: getIconPath(),
    title: `${channelTitle} vient de publier !`,
    message: videoTitle
  });
}

export async function notifyDailySummary(stats: StatsSnapshot) {
  const chromeApi = ensureChromeApi();
  const today = stats.totals[0];
  if (!today) {
    return;
  }
  const minutes = Math.round(today.totalMs / 60000);
  await chromeApi.notifications.create(undefined, {
    type: "basic",
    iconUrl: getIconPath(),
    title: "Bilan YouTube du jour",
    message: `Tu as passé ${minutes} minutes sur YouTube.`
  });
}
