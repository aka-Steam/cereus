export type Category = {
  id: string;
  name: string;
};

export type Project = {
  id: string;
  name: string;
  categories: string[];
};

export type Range = {
  id: string;
  startedAt: string;
  endedAt: string;
  description: string;
  projectId: string | null;
  categoryId: string | null;
  durationSeconds: number;
  createdAt: string;
  updatedAt: string;
};

export type AppSettings = {
  defaultProjectId: string | null;
  defaultCategoryId: string | null;
};

export type ViewId = "logbook" | "settings";