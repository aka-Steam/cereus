import { describe, expect, it } from "vitest";
import { lastRangeEndOnDay, rangesForDay } from "../src/lib/dayRanges";
import { dayKey, localIso, makeRange } from "./fixtures";

describe("rangesForDay", () => {
  const d = dayKey(2024, 3, 27);

  it("returns ranges touching the day sorted by start", () => {
    const ranges = [
      makeRange({
        id: "b",
        startedAt: localIso(2024, 3, 27, 14, 0),
        endedAt: localIso(2024, 3, 27, 15, 0),
      }),
      makeRange({
        id: "a",
        startedAt: localIso(2024, 3, 27, 9, 0),
        endedAt: localIso(2024, 3, 27, 10, 0),
      }),
      makeRange({
        id: "c",
        startedAt: localIso(2024, 3, 26, 9, 0),
        endedAt: localIso(2024, 3, 26, 10, 0),
      }),
    ];
    const list = rangesForDay(ranges, d);
    expect(list.map((r) => r.id)).toEqual(["a", "b"]);
  });

  it("includes midnight-spanning range on both days", () => {
    const ranges = [
      makeRange({
        id: "x",
        startedAt: localIso(2024, 3, 27, 23, 0),
        endedAt: localIso(2024, 3, 28, 1, 0),
      }),
    ];
    expect(rangesForDay(ranges, dayKey(2024, 3, 27))).toHaveLength(1);
    expect(rangesForDay(ranges, dayKey(2024, 3, 28))).toHaveLength(1);
  });
});

describe("lastRangeEndOnDay", () => {
  it("returns latest endedAt among ranges on that day", () => {
    const ranges = [
      makeRange({
        startedAt: localIso(2024, 3, 27, 9, 0),
        endedAt: localIso(2024, 3, 27, 10, 0),
      }),
      makeRange({
        startedAt: localIso(2024, 3, 27, 14, 0),
        endedAt: localIso(2024, 3, 27, 16, 0),
      }),
    ];
    expect(lastRangeEndOnDay(ranges, dayKey(2024, 3, 27))).toBe(
      localIso(2024, 3, 27, 16, 0),
    );
  });

  it("returns null when no ranges on day", () => {
    expect(lastRangeEndOnDay([], dayKey(2024, 3, 27))).toBeNull();
  });
});