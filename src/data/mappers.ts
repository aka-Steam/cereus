import type { Category, Project, Range } from "../types";

type CategoryRow = { id: string; name: string };
type ProjectRow = { id: string; name: string };
type RangeRow = {
  id: string;
  started_at: string;
  ended_at: string;
  description: string;
  project_id: string | null;
  category_id: string | null;
  duration_seconds: number;
  created_at: string;
  updated_at: string;
};

export function mapCategory(row: CategoryRow): Category {
  return { id: row.id, name: row.name };
}

export function mapRange(row: RangeRow): Range {
  return {
    id: row.id,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    description: row.description,
    projectId: row.project_id,
    categoryId: row.category_id,
    durationSeconds: row.duration_seconds,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProject(row: ProjectRow, categoryIds: string[]): Project {
  return { id: row.id, name: row.name, categories: categoryIds };
}