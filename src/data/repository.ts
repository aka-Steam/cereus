import { getDatabase } from "../db";
import { OTHER_CATEGORY_ID, SETTINGS_KEYS } from "../constants";
import type { AppSettings, Category, Project, Range } from "../types";
import { mapCategory, mapProject, mapRange } from "./mappers";

function newId(): string {
  return crypto.randomUUID();
}

export async function loadCategories(): Promise<Category[]> {
  const db = await getDatabase();
  const rows = await db.select<{ id: string; name: string }[]>(
    "SELECT id, name FROM categories ORDER BY name COLLATE NOCASE",
  );
  return rows.map(mapCategory);
}

export async function loadProjects(): Promise<Project[]> {
  const db = await getDatabase();
  const projectRows = await db.select<{ id: string; name: string }[]>(
    "SELECT id, name FROM projects ORDER BY name COLLATE NOCASE",
  );
  const links = await db.select<
    { project_id: string; category_id: string }[]
  >("SELECT project_id, category_id FROM project_categories");
  const byProject = new Map<string, string[]>();
  for (const link of links) {
    const list = byProject.get(link.project_id) ?? [];
    list.push(link.category_id);
    byProject.set(link.project_id, list);
  }
  return projectRows.map((row) =>
    mapProject(row, byProject.get(row.id) ?? []),
  );
}

export async function loadRanges(): Promise<Range[]> {
  const db = await getDatabase();
  const rows = await db.select<
    {
      id: string;
      started_at: string;
      ended_at: string;
      description: string;
      project_id: string | null;
      category_id: string | null;
      duration_seconds: number;
      created_at: string;
      updated_at: string;
    }[]
  >(
    "SELECT id, started_at, ended_at, description, project_id, category_id, duration_seconds, created_at, updated_at FROM ranges ORDER BY started_at",
  );
  return rows.map(mapRange);
}

async function readSetting(key: string): Promise<string | null> {
  const db = await getDatabase();
  const rows = await db.select<{ value: string | null }[]>(
    "SELECT value FROM app_settings WHERE key = $1",
    [key],
  );
  return rows[0]?.value ?? null;
}

async function writeSetting(key: string, value: string | null): Promise<void> {
  const db = await getDatabase();
  if (value === null) {
    await db.execute("DELETE FROM app_settings WHERE key = $1", [key]);
    return;
  }
  await db.execute(
    "INSERT INTO app_settings (key, value) VALUES ($1, $2) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    [key, value],
  );
}

export async function loadSettings(): Promise<AppSettings> {
  const defaultProjectId = await readSetting(SETTINGS_KEYS.defaultProjectId);
  const defaultCategoryId = await readSetting(SETTINGS_KEYS.defaultCategoryId);
  return {
    defaultProjectId,
    defaultCategoryId,
  };
}

export async function setDefaultProject(projectId: string | null): Promise<void> {
  await writeSetting(SETTINGS_KEYS.defaultProjectId, projectId);
}

export async function setDefaultCategory(categoryId: string | null): Promise<void> {
  await writeSetting(SETTINGS_KEYS.defaultCategoryId, categoryId);
}

export async function createCategory(name: string): Promise<Category> {
  const db = await getDatabase();
  const id = newId();
  await db.execute("INSERT INTO categories (id, name) VALUES ($1, $2)", [
    id,
    name.trim(),
  ]);
  return { id, name: name.trim() };
}

export async function renameCategory(id: string, name: string): Promise<void> {
  const db = await getDatabase();
  await db.execute("UPDATE categories SET name = $1 WHERE id = $2", [
    name.trim(),
    id,
  ]);
}

export async function deleteCategory(id: string): Promise<void> {
  const db = await getDatabase();
  await db.execute("DELETE FROM categories WHERE id = $1", [id]);
}

export async function countRangesUsingCategory(categoryId: string): Promise<number> {
  const db = await getDatabase();
  const rows = await db.select<{ c: number }[]>(
    "SELECT COUNT(*) as c FROM ranges WHERE category_id = $1",
    [categoryId],
  );
  return rows[0]?.c ?? 0;
}

export async function createProject(
  name: string,
  categoryIds: string[],
): Promise<Project> {
  const db = await getDatabase();
  const id = newId();
  const linkedIds = [
    ...new Set([...categoryIds, OTHER_CATEGORY_ID]),
  ];
  await db.execute("INSERT INTO projects (id, name) VALUES ($1, $2)", [
    id,
    name.trim(),
  ]);
  for (const categoryId of linkedIds) {
    await db.execute(
      "INSERT INTO project_categories (project_id, category_id) VALUES ($1, $2)",
      [id, categoryId],
    );
  }
  return { id, name: name.trim(), categories: linkedIds };
}

export async function updateProject(
  id: string,
  name: string,
  categoryIds: string[],
): Promise<void> {
  const db = await getDatabase();
  const linkedIds = [
    ...new Set([...categoryIds, OTHER_CATEGORY_ID]),
  ];
  await db.execute("UPDATE projects SET name = $1 WHERE id = $2", [
    name.trim(),
    id,
  ]);
  await db.execute("DELETE FROM project_categories WHERE project_id = $1", [
    id,
  ]);
  for (const categoryId of linkedIds) {
    await db.execute(
      "INSERT INTO project_categories (project_id, category_id) VALUES ($1, $2)",
      [id, categoryId],
    );
  }
}

export async function deleteProject(id: string): Promise<void> {
  const db = await getDatabase();
  await db.execute("DELETE FROM projects WHERE id = $1", [id]);
}

export async function countRangesUsingProject(projectId: string): Promise<number> {
  const db = await getDatabase();
  const rows = await db.select<{ c: number }[]>(
    "SELECT COUNT(*) as c FROM ranges WHERE project_id = $1",
    [projectId],
  );
  return rows[0]?.c ?? 0;
}

export async function createRange(input: {
  startedAt: string;
  endedAt: string;
  description: string;
  projectId: string | null;
  categoryId: string | null;
}): Promise<Range> {
  const db = await getDatabase();
  const id = newId();
  const now = new Date().toISOString();
  await db.execute(
    `INSERT INTO ranges (id, started_at, ended_at, description, project_id, category_id, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      input.startedAt,
      input.endedAt,
      input.description.trim(),
      input.projectId,
      input.projectId ? input.categoryId : null,
      now,
      now,
    ],
  );
  const rows = await db.select<
    {
      id: string;
      started_at: string;
      ended_at: string;
      description: string;
      project_id: string | null;
      category_id: string | null;
      duration_seconds: number;
      created_at: string;
      updated_at: string;
    }[]
  >(
    "SELECT id, started_at, ended_at, description, project_id, category_id, duration_seconds, created_at, updated_at FROM ranges WHERE id = $1",
    [id],
  );
  return mapRange(rows[0]);
}

export async function updateRange(
  id: string,
  input: {
    startedAt: string;
    endedAt: string;
    description: string;
    projectId: string | null;
    categoryId: string | null;
  },
): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE ranges SET started_at = $1, ended_at = $2, description = $3, project_id = $4, category_id = $5, updated_at = $6
     WHERE id = $7`,
    [
      input.startedAt,
      input.endedAt,
      input.description.trim(),
      input.projectId,
      input.projectId ? input.categoryId : null,
      now,
      id,
    ],
  );
}

export async function deleteRange(id: string): Promise<void> {
  const db = await getDatabase();
  await db.execute("DELETE FROM ranges WHERE id = $1", [id]);
}

export function ensureOtherCategory(categories: Category[]): Category | undefined {
  return categories.find((c) => c.id === OTHER_CATEGORY_ID);
}