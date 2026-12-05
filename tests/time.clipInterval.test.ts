import { describe, expect, it } from "vitest";
import {
  clipIntervalToDaySeconds,
  rangeTouchesDay,
} from "../src/lib/time";
import { dayKey, localIso } from "./fixtures";

describe("clipIntervalToDaySeconds", () => {
  const d = dayKey(2024, 3, 27);

  it("returns full length when interval lies inside one day", () => {
    const start = localIso(2024, 3, 27, 14, 0, 0);
    const end = localIso(2024, 3, 27, 16, 0, 0);
    expect(clipIntervalToDaySeconds(start, end, d)).toBe(2 * 3600);
  });

  it("uses half-open end: adjacent days share boundary at midnight", () => {
    const firstStart = localIso(2024, 3, 27, 14, 0, 0);
    const sharedEnd = localIso(2024, 3, 27, 16, 0, 0);
    const secondEnd = localIso(2024, 3, 27, 17, 0, 0);
    expect(clipIntervalToDaySeconds(firstStart, sharedEnd, d)).toBe(2 * 3600);
    expect(clipIntervalToDaySeconds(sharedEnd, secondEnd, d)).toBe(3600);
    expect(
      clipIntervalToDaySeconds(firstStart, secondEnd, d),
    ).toBe(3 * 3600);
  });

  it("splits interval across midnight between two days", () => {
    const start = localIso(2024, 3, 27, 23, 0, 0);
    const end = localIso(2024, 3, 28, 1, 0, 0);
    expect(clipIntervalToDaySeconds(start, end, dayKey(2024, 3, 27))).toBe(
      3600,
    );
    expect(clipIntervalToDaySeconds(start, end, dayKey(2024, 3, 28))).toBe(
      3600,
    );
  });

  it("returns 0 when interval does not touch the day", () => {
    const start = localIso(2024, 3, 26, 10, 0, 0);
    const end = localIso(2024, 3, 26, 11, 0, 0);
    expect(clipIntervalToDaySeconds(start, end, d)).toBe(0);
  });
});

describe("rangeTouchesDay", () => {
  it("is true when clip > 0", () => {
    const start = localIso(2024, 3, 27, 9, 0, 0);
    const end = localIso(2024, 3, 27, 10, 0, 0);
    expect(rangeTouchesDay(start, end, dayKey(2024, 3, 27))).toBe(true);
    expect(rangeTouchesDay(start, end, dayKey(2024, 3, 28))).toBe(false);
  });
});