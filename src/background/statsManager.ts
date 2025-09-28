import { differenceInMilliseconds, parseISO } from "date-fns";
import type {
  WatchSession,
  DailyTotals,
  ChannelAggregate,
  GenreAggregate,
  StatsSnapshot
} from "@shared/types";
import { toDateKey, nowIso } from "@shared/time";

function safeDuration(session: WatchSession): number {
  if (!session.endedAt) {
    return 0;
  }
  return Math.max(0, differenceInMilliseconds(parseISO(session.endedAt), parseISO(session.startedAt)));
}

function incrementTotals(map: Map<string, DailyTotals>, session: WatchSession, duration: number) {
  const key = toDateKey(session.startedAt);
  const existing = map.get(key) ?? {
    date: key,
    totalMs: 0,
    longMs: 0,
    shortMs: 0,
    liveMs: 0,
    videoCount: 0,
    longCount: 0,
    shortCount: 0,
    liveCount: 0
  } satisfies DailyTotals;

  existing.totalMs += duration;
  existing.videoCount += 1;

  switch (session.kind) {
    case "long":
      existing.longMs += duration;
      existing.longCount += 1;
      break;
    case "short":
      existing.shortMs += duration;
      existing.shortCount += 1;
      break;
    case "live":
      existing.liveMs += duration;
      existing.liveCount += 1;
      break;
    default:
      break;
  }

  map.set(key, existing);
}

function incrementChannel(map: Map<string, ChannelAggregate>, session: WatchSession, duration: number) {
  if (!session.channelId) {
    return;
  }
  const existing = map.get(session.channelId) ?? {
    channelId: session.channelId,
    channelTitle: session.channelTitle,
    totalMs: 0,
    watchCount: 0
  } satisfies ChannelAggregate;

  existing.totalMs += duration;
  existing.watchCount += 1;
  existing.channelTitle = session.channelTitle ?? existing.channelTitle;

  map.set(session.channelId, existing);
}

function incrementGenre(map: Map<string, GenreAggregate>, session: WatchSession, duration: number) {
  if (!session.genre) {
    return;
  }
  const existing = map.get(session.genre) ?? {
    genre: session.genre,
    totalMs: 0,
    watchCount: 0
  } satisfies GenreAggregate;

  existing.totalMs += duration;
  existing.watchCount += 1;

  map.set(session.genre, existing);
}

export function buildSnapshot(sessions: WatchSession[]): StatsSnapshot {
  const totals = new Map<string, DailyTotals>();
  const channels = new Map<string, ChannelAggregate>();
  const genres = new Map<string, GenreAggregate>();

  for (const session of sessions) {
    const duration = safeDuration(session);
    if (duration <= 0) {
      continue;
    }
    incrementTotals(totals, session, duration);
    incrementChannel(channels, session, duration);
    incrementGenre(genres, session, duration);
  }

  return {
    totals: Array.from(totals.values()).sort((a, b) => (a.date < b.date ? 1 : -1)),
    channels: Array.from(channels.values()).sort((a, b) => b.totalMs - a.totalMs).slice(0, 25),
    genres: Array.from(genres.values()).sort((a, b) => b.totalMs - a.totalMs),
    updatedAt: nowIso()
  } satisfies StatsSnapshot;
}
