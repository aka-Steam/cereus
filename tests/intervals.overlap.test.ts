import { describe, expect, it } from "vitest";
import {
  findOverlap,
  intervalsOverlapMs,
} from "../src/lib/intervals";
import { makeRange, localIso } from "./fixtures";

describe("intervalsOverlapMs [start, end)", () => {
  it("detects overlapping intervals", () => {
    const a0 = Date.parse(localIso(2024, 3, 27, 14, 0));
    const a1 = Date.parse(localIso(2024, 3, 27, 16, 0));
    const b0 = Date.parse(localIso(2024, 3, 27, 15, 59));
    const b1 = Date.parse(localIso(2024, 3, 27, 17, 0));
    expect(intervalsOverlapMs(a0, a1, b0, b1)).toBe(true);
  });

  it("allows adjacent intervals 14:00-16:00 and 16:00-17:00", () => {
    const a0 = Date.parse(localIso(2024, 3, 27, 14, 0));
    const a1 = Date.parse(localIso(2024, 3, 27, 16, 0));
    const b0 = Date.parse(localIso(2024, 3, 27, 16, 0));
    const b1 = Date.parse(localIso(2024, 3, 27, 17, 0));
    expect(intervalsOverlapMs(a0, a1, b0, b1)).toBe(false);
  });
});

describe("findOverlap", () => {
  const existing = [
    makeRange({
      id: "r1",
      startedAt: localIso(2024, 3, 27, 14, 0),
      endedAt: localIso(2024, 3, 27, 16, 0),
    }),
  ];

  it("finds overlap with 15:59-17:00", () => {
    const hit = findOverlap(
      existing,
      localIso(2024, 3, 27, 15, 59),
      localIso(2024, 3, 27, 17, 0),
    );
    expect(hit?.id).toBe("r1");
  });

  it("allows 16:00-17:00 after 14:00-16:00", () => {
    const hit = findOverlap(
      existing,
      localIso(2024, 3, 27, 16, 0),
      localIso(2024, 3, 27, 17, 0),
    );
    expect(hit).toBeUndefined();
  });

  it("ignores excluded id when editing", () => {
    const hit = findOverlap(
      existing,
      localIso(2024, 3, 27, 14, 30),
      localIso(2024, 3, 27, 15, 30),
      "r1",
    );
    expect(hit).toBeUndefined();
  });
});