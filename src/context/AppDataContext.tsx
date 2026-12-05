import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createCategory,
  createProject,
  createRange,
  deleteCategory,
  deleteProject,
  deleteRange,
  loadCategories,
  loadProjects,
  loadRanges,
  loadSettings,
  renameCategory,
  setDefaultCategory,
  setDefaultProject,
  updateProject,
  updateRange,
} from "../data/repository";
import type { AppSettings, Category, Project, Range } from "../types";

type AppDataContextValue = {
  loading: boolean;
  error: string | null;
  categories: Category[];
  projects: Project[];
  ranges: Range[];
  settings: AppSettings;
  refresh: () => Promise<void>;
  createCategory: typeof createCategory;
  renameCategory: typeof renameCategory;
  deleteCategory: typeof deleteCategory;
  createProject: typeof createProject;
  updateProject: typeof updateProject;
  deleteProject: typeof deleteProject;
  createRange: typeof createRange;
  updateRange: typeof updateRange;
  deleteRange: typeof deleteRange;
  setDefaultProject: typeof setDefaultProject;
  setDefaultCategory: typeof setDefaultCategory;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [ranges, setRanges] = useState<Range[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    defaultProjectId: null,
    defaultCategoryId: null,
  });

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const [cats, projs, rngs, st] = await Promise.all([
        loadCategories(),
        loadProjects(),
        loadRanges(),
        loadSettings(),
      ]);
      setCategories(cats);
      setProjects(projs);
      setRanges(rngs);
      setSettings(st);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      loading,
      error,
      categories,
      projects,
      ranges,
      settings,
      refresh,
      createCategory,
      renameCategory,
      deleteCategory,
      createProject,
      updateProject,
      deleteProject,
      createRange,
      updateRange,
      deleteRange,
      setDefaultProject,
      setDefaultCategory,
    }),
    [loading, error, categories, projects, ranges, settings, refresh],
  );

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error("useAppData must be used within AppDataProvider");
  }
  return ctx;
}