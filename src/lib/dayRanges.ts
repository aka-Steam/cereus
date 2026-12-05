import type { Range } from "../types";
import { rangeTouchesDay } from "./time";

export function rangesForDay(ranges: Range[], dayKey: string): Range[] {
  return ranges
    .filter((r) => rangeTouchesDay(r.startedAt, r.endedAt, dayKey))
    .sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt));
}

export function lastRangeEndOnDay(
  ranges: Range[],
  dayKey: string,
): string | null {
  const dayRanges = rangesForDay(ranges, dayKey);
  if (dayRanges.length === 0) return null;
  let best = dayRanges[0];
  for (const r of dayRanges) {
    if (Date.parse(r.endedAt) > Date.parse(best.endedAt)) {
      best = r;
    }
  }
  return best.endedAt;
}