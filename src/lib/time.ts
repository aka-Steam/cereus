import { DISPLAY_LOCALE } from "../constants";

export function localDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDayKey(dayKey: string): { y: number; m: number; d: number } {
  const [y, m, d] = dayKey.split("-").map(Number);
  return { y, m, d };
}

export function startOfLocalDayMs(dayKey: string): number {
  const { y, m, d } = parseDayKey(dayKey);
  return new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
}

/** Exclusive end of local calendar day. */
export function endExclusiveLocalDayMs(dayKey: string): number {
  const { y, m, d } = parseDayKey(dayKey);
  return new Date(y, m - 1, d + 1, 0, 0, 0, 0).getTime();
}

export function addDaysToDayKey(dayKey: string, delta: number): string {
  const { y, m, d } = parseDayKey(dayKey);
  const date = new Date(y, m - 1, d + delta);
  return localDayKey(date);
}

export function isToday(dayKey: string): boolean {
  return dayKey === localDayKey();
}

export function isFutureDay(dayKey: string): boolean {
  return dayKey > localDayKey();
}

/** Seconds of [startedAt, endedAt) clipped to local day. */
export function clipIntervalToDaySeconds(
  startedAt: string,
  endedAt: string,
  dayKey: string,
): number {
  const start = Date.parse(startedAt);
  const end = Date.parse(endedAt);
  const dayStart = startOfLocalDayMs(dayKey);
  const dayEnd = endExclusiveLocalDayMs(dayKey);
  const clipStart = Math.max(start, dayStart);
  const clipEnd = Math.min(end, dayEnd);
  if (clipStart >= clipEnd) return 0;
  return Math.floor((clipEnd - clipStart) / 1000);
}

export function rangeTouchesDay(
  startedAt: string,
  endedAt: string,
  dayKey: string,
): boolean {
  return clipIntervalToDaySeconds(startedAt, endedAt, dayKey) > 0;
}

export function formatTimeLocal(isoUtc: string): string {
  const d = new Date(isoUtc);
  return d.toLocaleTimeString(DISPLAY_LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0 && m > 0) return `${h} h ${m} m`;
  if (h > 0) return `${h} h`;
  if (m > 0) return `${m} m`;
  return "<1 m";
}

export function formatDurationLong(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h} h ${m} m`;
}

export function formatSelectedDateHeader(dayKey: string): string {
  const { y, m, d } = parseDayKey(dayKey);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(DISPLAY_LOCALE, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function formatDayChip(dayKey: string): { day: string; weekday: string } {
  const { y, m, d } = parseDayKey(dayKey);
  const date = new Date(y, m - 1, d);
  return {
    day: String(d),
    weekday: date
      .toLocaleDateString(DISPLAY_LOCALE, { weekday: "short" })
      .toUpperCase(),
  };
}

export function isoToLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function localInputToIso(localValue: string): string {
  return new Date(localValue).toISOString();
}

export function nowIso(): string {
  return new Date().toISOString();
}