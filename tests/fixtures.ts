import type { Category, Project, Range } from "../src/types";

/** Local calendar date/time converted to ISO UTC (uses system timezone). */
export function localIso(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
): string {
  return new Date(year, month - 1, day, hour, minute, second).toISOString();
}

export function dayKey(year: number, month: number, day: number): string {
  const m = String(month).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function makeRange(
  partial: Partial<Range> & Pick<Range, "startedAt" | "endedAt">,
): Range {
  return {
    id: partial.id ?? crypto.randomUUID(),
    description: partial.description ?? "Activity",
    projectId: partial.projectId ?? null,
    categoryId: partial.categoryId ?? null,
    durationSeconds: partial.durationSeconds ?? 0,
    createdAt: partial.createdAt ?? partial.startedAt,
    updatedAt: partial.updatedAt ?? partial.endedAt,
    startedAt: partial.startedAt,
    endedAt: partial.endedAt,
  };
}

export const sampleProjects: Project[] = [
  { id: "p-work", name: "Work", categories: ["cat_other"] },
  { id: "p-home", name: "Home", categories: ["cat_other"] },
];

export const sampleCategories: Category[] = [
  { id: "cat_other", name: "other" },
  { id: "cat-code", name: "Code" },
];