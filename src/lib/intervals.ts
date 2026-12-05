import type { Range } from "../types";

/** Half-open [start, end) overlap in epoch ms. */
export function intervalsOverlapMs(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function findOverlap(
  ranges: Range[],
  startIso: string,
  endIso: string,
  excludeId?: string,
): Range | undefined {
  const start = Date.parse(startIso);
  const end = Date.parse(endIso);
  return ranges.find((r) => {
    if (excludeId && r.id === excludeId) return false;
    const rs = Date.parse(r.startedAt);
    const re = Date.parse(r.endedAt);
    return intervalsOverlapMs(start, end, rs, re);
  });
}

export function validateRangeTimes(
  startedAt: string,
  endedAt: string,
  allRanges: Range[],
  excludeId?: string,
): string | null {
  const start = Date.parse(startedAt);
  const end = Date.parse(endedAt);
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return "Invalid date or time.";
  }
  if (end <= start) {
    return "End time must be after start time.";
  }
  const now = Date.now();
  if (end > now) {
    return "Future intervals are not allowed.";
  }
  if (start > now) {
    return "Future intervals are not allowed.";
  }
  const overlap = findOverlap(allRanges, startedAt, endedAt, excludeId);
  if (overlap) {
    return "This interval overlaps another entry.";
  }
  return null;
}