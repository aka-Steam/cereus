import { describe, expect, it } from "vitest";
import {
  addDaysToDayKey,
  isFutureDay,
  localDayKey,
} from "../src/lib/time";
import { dayKey } from "./fixtures";

describe("localDayKey / addDaysToDayKey", () => {
  it("formats calendar date from local Date", () => {
    expect(localDayKey(new Date(2024, 2, 27, 15, 30))).toBe("2024-03-27");
  });

  it("adds and subtracts days on day keys", () => {
    expect(addDaysToDayKey("2024-03-27", -1)).toBe("2024-03-26");
    expect(addDaysToDayKey("2024-03-27", 1)).toBe("2024-03-28");
  });
});

describe("isFutureDay", () => {
  it("returns true for days after today", () => {
    const today = localDayKey();
    const tomorrow = addDaysToDayKey(today, 1);
    expect(isFutureDay(tomorrow)).toBe(true);
    expect(isFutureDay(today)).toBe(false);
    expect(isFutureDay(addDaysToDayKey(today, -1))).toBe(false);
  });
});

describe("dayKey fixture", () => {
  it("matches localDayKey for same calendar date", () => {
    expect(dayKey(2024, 3, 27)).toBe("2024-03-27");
  });
});