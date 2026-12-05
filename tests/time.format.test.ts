import { describe, expect, it } from "vitest";
import {
  formatDayChip,
  formatDuration,
  formatDurationLong,
  formatSelectedDateHeader,
} from "../src/lib/time";

describe("formatDuration", () => {
  it("formats hours and minutes", () => {
    expect(formatDuration(3600 + 30 * 60)).toBe("1 h 30 m");
    expect(formatDuration(3600)).toBe("1 h");
    expect(formatDuration(45 * 60)).toBe("45 m");
    expect(formatDuration(30)).toBe("<1 m");
  });
});

describe("formatDurationLong", () => {
  it("always shows h and m", () => {
    expect(formatDurationLong(90 * 60)).toBe("1 h 30 m");
    expect(formatDurationLong(0)).toBe("0 h 0 m");
  });
});

describe("locale formatters (en-US)", () => {
  it("formatSelectedDateHeader uses English month name", () => {
    const text = formatSelectedDateHeader("2024-03-27");
    expect(text.toLowerCase()).toContain("march");
    expect(text).toContain("27");
  });

  it("formatDayChip uses English weekday", () => {
    const chip = formatDayChip("2024-03-27");
    expect(chip.day).toBe("27");
    expect(chip.weekday).toMatch(/^[A-Z]{3}$/);
  });
});