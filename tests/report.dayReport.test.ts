import { describe, expect, it } from "vitest";
import { buildDayReport, formatReportTotal } from "../src/lib/report";
import {
  dayKey,
  localIso,
  makeRange,
  sampleCategories,
  sampleProjects,
} from "./fixtures";

describe("buildDayReport", () => {
  const d = dayKey(2024, 3, 27);

  it("aggregates seconds by project and category for one day", () => {
    const ranges = [
      makeRange({
        id: "1",
        startedAt: localIso(2024, 3, 27, 9, 0),
        endedAt: localIso(2024, 3, 27, 11, 0),
        projectId: "p-work",
        categoryId: "cat-code",
      }),
      makeRange({
        id: "2",
        startedAt: localIso(2024, 3, 27, 14, 0),
        endedAt: localIso(2024, 3, 27, 15, 0),
        projectId: "p-work",
        categoryId: "cat_other",
      }),
    ];

    const report = buildDayReport(ranges, d, sampleProjects, sampleCategories);

    expect(report.entryCount).toBe(2);
    expect(report.totalSeconds).toBe(3 * 3600);
    expect(report.byProject).toHaveLength(1);
    expect(report.byProject[0].projectName).toBe("Work");
    expect(report.byProject[0].totalSeconds).toBe(3 * 3600);
    const cats = report.byProject[0].byCategory;
    expect(cats.find((c) => c.categoryName === "Code")?.seconds).toBe(
      2 * 3600,
    );
    expect(cats.find((c) => c.categoryName === "other")?.seconds).toBe(3600);
  });

  it("puts entries without project in No project group", () => {
    const ranges = [
      makeRange({
        startedAt: localIso(2024, 3, 27, 10, 0),
        endedAt: localIso(2024, 3, 27, 11, 0),
        projectId: null,
        categoryId: null,
      }),
    ];
    const report = buildDayReport(ranges, d, sampleProjects, sampleCategories);
    expect(report.byProject[0].projectName).toBe("No project");
    expect(report.byProject[0].byCategory[0].categoryName).toBe("No category");
  });

  it("clips overnight range per day in report", () => {
    const ranges = [
      makeRange({
        id: "night",
        startedAt: localIso(2024, 3, 27, 23, 0),
        endedAt: localIso(2024, 3, 28, 2, 0),
      }),
    ];
    const day1 = buildDayReport(ranges, dayKey(2024, 3, 27), [], []);
    const day2 = buildDayReport(ranges, dayKey(2024, 3, 28), [], []);
    expect(day1.totalSeconds).toBe(3600);
    expect(day2.totalSeconds).toBe(2 * 3600);
    expect(day1.entryCount).toBe(1);
    expect(day2.entryCount).toBe(1);
  });

  it("ignores ranges that do not touch the selected day", () => {
    const ranges = [
      makeRange({
        startedAt: localIso(2024, 3, 26, 10, 0),
        endedAt: localIso(2024, 3, 26, 11, 0),
      }),
    ];
    const report = buildDayReport(ranges, d, [], []);
    expect(report.totalSeconds).toBe(0);
    expect(report.entryCount).toBe(0);
  });
});

describe("formatReportTotal", () => {
  it("delegates to long duration format", () => {
    expect(formatReportTotal(5400)).toBe("1 h 30 m");
  });
});