import { formatISO, parseISO, startOfDay, differenceInMilliseconds } from "date-fns";

export function nowIso(): string {
  return formatISO(new Date());
}

export function toDateKey(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return formatISO(startOfDay(d), { representation: "date" });
}

export function durationMs(startIso: string, endIso?: string): number {
  const start = parseISO(startIso);
  const end = endIso ? parseISO(endIso) : new Date();
  return Math.max(0, differenceInMilliseconds(end, start));
}
