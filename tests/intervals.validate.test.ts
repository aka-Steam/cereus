import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { validateRangeTimes } from "../src/lib/intervals";
import { makeRange, localIso } from "./fixtures";

describe("validateRangeTimes", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2024, 2, 27, 20, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const empty: ReturnType<typeof makeRange>[] = [];

  it("rejects end <= start", () => {
    const t = localIso(2024, 3, 27, 16, 0);
    expect(validateRangeTimes(t, t, empty)).toMatch(/after start/);
  });

  it("rejects future end time", () => {
    const start = localIso(2024, 3, 27, 19, 0);
    const end = localIso(2024, 3, 27, 21, 0);
    expect(validateRangeTimes(start, end, empty)).toMatch(/Future/);
  });

  it("rejects overlapping interval", () => {
    const ranges = [
      makeRange({
        id: "a",
        startedAt: localIso(2024, 3, 27, 14, 0),
        endedAt: localIso(2024, 3, 27, 16, 0),
      }),
    ];
    expect(
      validateRangeTimes(
        localIso(2024, 3, 27, 15, 59),
        localIso(2024, 3, 27, 17, 0),
        ranges,
      ),
    ).toMatch(/overlap/);
  });

  it("accepts valid adjacent interval", () => {
    const ranges = [
      makeRange({
        id: "a",
        startedAt: localIso(2024, 3, 27, 14, 0),
        endedAt: localIso(2024, 3, 27, 16, 0),
      }),
    ];
    expect(
      validateRangeTimes(
        localIso(2024, 3, 27, 16, 0),
        localIso(2024, 3, 27, 18, 0),
        ranges,
      ),
    ).toBeNull();
  });
});