import { sendMessage } from "@shared/messaging";
import type { WatchSession, VideoKind } from "@shared/types";
import { nowIso } from "@shared/time";

let currentSession: WatchSession | null = null;
let lastUpdate = 0;

function getVideoIdFromUrl(url: URL): string | null {
  if (url.pathname.startsWith("/watch")) {
    return url.searchParams.get("v");
  }
  if (url.pathname.startsWith("/shorts/")) {
    return url.pathname.split("/")[2] ?? null;
  }
  if (url.pathname.startsWith("/live")) {
    return url.searchParams.get("v");
  }
  return null;
}

function detectKind(url: URL): VideoKind {
  if (url.pathname.startsWith("/shorts/")) {
    return "short";
  }
  if (url.pathname.includes("live")) {
    return "live";
  }
  if (url.pathname.startsWith("/watch")) {
    return "long";
  }
  return "unknown";
}

function getChannelId(): string | null {
  const meta = document.querySelector("ytd-video-owner-renderer a") as HTMLAnchorElement | null;
  if (meta?.href) {
    const url = new URL(meta.href, window.location.origin);
    return url.pathname.replace("/@", "").replace("/channel/", "");
  }
  return null;
}

function getChannelTitle(): string | undefined {
  const title = document.querySelector("ytd-channel-name a")?.textContent?.trim();
  return title || undefined;
}

function getVideoTitle(): string | undefined {
  return document.querySelector("h1.title yt-formatted-string")?.textContent?.trim() ?? undefined;
}

function getGenre(): string | undefined {
  const badge = document.querySelector("ytd-badge-supported-renderer .badge-text")?.textContent?.trim();
  return badge || undefined;
}

function buildSession(tabId?: number): WatchSession | null {
  const url = new URL(window.location.href);
  const videoId = getVideoIdFromUrl(url);
  if (!videoId) {
    return null;
  }

  const now = nowIso();
  return {
    id: `${videoId}-${now}`,
    videoId,
    channelId: getChannelId() ?? "",
    channelTitle: getChannelTitle(),
    title: getVideoTitle(),
    startedAt: now,
    kind: detectKind(url),
    genre: getGenre(),
    tabId
  } satisfies WatchSession;
}

async function startSession(tabId?: number) {
  const session = buildSession(tabId);
  if (!session) {
    return;
  }
  currentSession = session;
  lastUpdate = Date.now();
  await sendMessage("watch:started", { session });
}

async function updateSession(progressSeconds: number) {
  if (!currentSession) {
    return;
  }
  const now = Date.now();
  if (now - lastUpdate < 30_000) {
    return;
  }
  lastUpdate = now;
  currentSession.lastPositionSeconds = progressSeconds;
  await sendMessage("watch:updated", { session: currentSession });
}

async function endSession() {
  if (!currentSession) {
    return;
  }
  currentSession.endedAt = nowIso();
  const started = new Date(currentSession.startedAt).getTime();
  const ended = Date.now();
  currentSession.durationMs = Math.max(0, ended - started);
  await sendMessage("watch:ended", { session: currentSession });
  currentSession = null;
}

function observeVideo() {
  const video = document.querySelector("video");
  if (!video) {
    return;
  }

  video.addEventListener("play", () => startSession());
  video.addEventListener("pause", () => endSession());
  video.addEventListener("ended", () => endSession());
  video.addEventListener("timeupdate", () => updateSession(video.currentTime));
}

let currentUrl = window.location.href;

const observer = new MutationObserver(() => {
  if (currentUrl !== window.location.href) {
    currentUrl = window.location.href;
    endSession();
    observeVideo();
  }
});

observer.observe(document.body, { childList: true, subtree: true });

if (document.readyState === "complete" || document.readyState === "interactive") {
  observeVideo();
} else {
  window.addEventListener("DOMContentLoaded", observeVideo, { once: true });
}

window.addEventListener("beforeunload", () => {
  void endSession();
});
