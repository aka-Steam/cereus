import type { Category, Project, Range } from "../types";
import { clipIntervalToDaySeconds, formatDurationLong } from "./time";

export type DayReport = {
  totalSeconds: number;
  entryCount: number;
  byProject: {
    projectId: string | null;
    projectName: string;
    totalSeconds: number;
    byCategory: {
      categoryId: string | null;
      categoryName: string;
      seconds: number;
    }[];
  }[];
};

export function buildDayReport(
  ranges: Range[],
  dayKey: string,
  projects: Project[],
  categories: Category[],
): DayReport {
  const projectMap = new Map(projects.map((p) => [p.id, p.name]));
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const secondsByProject = new Map<
    string | null,
    Map<string | null, number>
  >();

  let totalSeconds = 0;
  let entryCount = 0;

  for (const range of ranges) {
    const seconds = clipIntervalToDaySeconds(
      range.startedAt,
      range.endedAt,
      dayKey,
    );
    if (seconds <= 0) continue;
    entryCount += 1;
    totalSeconds += seconds;
    const projectKey = range.projectId;
    const categoryKey = range.projectId ? range.categoryId : null;
    if (!secondsByProject.has(projectKey)) {
      secondsByProject.set(projectKey, new Map());
    }
    const catMap = secondsByProject.get(projectKey)!;
    catMap.set(categoryKey, (catMap.get(categoryKey) ?? 0) + seconds);
  }

  const byProject = [...secondsByProject.entries()].map(
    ([projectId, catMap]) => {
      const projectName =
        projectId === null
          ? "No project"
          : (projectMap.get(projectId) ?? "Unknown");
      const byCategory = [...catMap.entries()].map(([categoryId, seconds]) => ({
        categoryId,
        categoryName:
          categoryId === null
            ? "No category"
            : (categoryMap.get(categoryId) ?? "Unknown"),
        seconds,
      }));
      byCategory.sort((a, b) => b.seconds - a.seconds);
      const totalForProject = byCategory.reduce((s, c) => s + c.seconds, 0);
      return {
        projectId,
        projectName,
        totalSeconds: totalForProject,
        byCategory,
      };
    },
  );

  byProject.sort((a, b) => b.totalSeconds - a.totalSeconds);

  return { totalSeconds, entryCount, byProject };
}

export function formatReportTotal(seconds: number): string {
  return formatDurationLong(seconds);
}