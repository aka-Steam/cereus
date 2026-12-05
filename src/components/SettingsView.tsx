import { useState } from "react";
import { OTHER_CATEGORY_ID } from "../constants";
import {
  countRangesUsingCategory,
  countRangesUsingProject,
} from "../data/repository";
import { useAppData } from "../context/AppDataContext";
import { Checkbox } from "./Checkbox";

function CategoryCheckboxes({
  categories,
  selected,
  onChange,
}: {
  categories: { id: string; name: string }[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="settings__checkboxes">
      {categories.map((c) => (
        <Checkbox
          key={c.id}
          label={c.name}
          checked={selected.includes(c.id)}
          onChange={(checked) => {
            onChange(
              checked
                ? [...selected, c.id]
                : selected.filter((id) => id !== c.id),
            );
          }}
        />
      ))}
    </div>
  );
}

type SettingsViewProps = {
  onBack: () => void;
};

export function SettingsView({ onBack }: SettingsViewProps) {
  const {
    categories,
    projects,
    settings,
    createCategory,
    renameCategory,
    deleteCategory,
    createProject,
    updateProject,
    deleteProject,
    setDefaultProject,
    setDefaultCategory,
    refresh,
  } = useAppData();

  const [error, setError] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectCategories, setNewProjectCategories] = useState<string[]>([
    OTHER_CATEGORY_ID,
  ]);

  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editProjectName, setEditProjectName] = useState("");
  const [editProjectCategories, setEditProjectCategories] = useState<string[]>(
    [],
  );

  const defaultProject = projects.find((p) => p.id === settings.defaultProjectId);
  const defaultCategoryOptions = defaultProject
    ? categories.filter((c) => defaultProject.categories.includes(c.id))
    : [];

  async function withRefresh(fn: () => Promise<void>) {
    setError(null);
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(String(e));
    }
  }

  return (
    <div className="settings">
      <header className="settings__header">
        <div className="settings__inner">
          <button type="button" className="btn btn--ghost btn--small" onClick={onBack}>
            ← Logbook
          </button>
          <h1>Settings</h1>
          <p className="muted">Projects, categories, and defaults.</p>
        </div>
      </header>

      <div className="settings__scroll scroll-area">
        <div className="settings__inner">
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <section className="settings__section">
        <h2>Defaults</h2>
        <label>
          Default project (log form)
          <select
            className="field"
            value={settings.defaultProjectId ?? ""}
            onChange={(e) =>
              void withRefresh(async () => {
                const v = e.currentTarget.value || null;
                await setDefaultProject(v);
                if (
                  v &&
                  settings.defaultCategoryId &&
                  !projects
                    .find((p) => p.id === v)
                    ?.categories.includes(settings.defaultCategoryId)
                ) {
                  await setDefaultCategory(null);
                }
              })
            }
          >
            <option value="">— None —</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Default category (when project selected)
          <select
            className="field"
            value={settings.defaultCategoryId ?? ""}
            disabled={!settings.defaultProjectId}
            onChange={(e) =>
              void withRefresh(async () => {
                await setDefaultCategory(e.currentTarget.value || null);
              })
            }
          >
            <option value="">— Auto (other) —</option>
            {defaultCategoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="settings__section">
        <h2>Categories</h2>
        <ul className="settings__list">
          {categories.map((c) => (
            <li key={c.id} className="settings__list-item">
              <input
                className="field"
                key={c.name}
                defaultValue={c.name}
                onBlur={(e) => {
                  const name = e.currentTarget.value.trim();
                  if (name && name !== c.name) {
                    void withRefresh(() => renameCategory(c.id, name));
                  }
                }}
              />
              {c.id !== OTHER_CATEGORY_ID && (
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() =>
                    void withRefresh(async () => {
                      if (settings.defaultCategoryId === c.id) {
                        throw new Error(
                          "Cannot delete: category is selected as default.",
                        );
                      }
                      const used = await countRangesUsingCategory(c.id);
                      if (used > 0) {
                        throw new Error(
                          "Cannot delete: category is used in time entries.",
                        );
                      }
                      await deleteCategory(c.id);
                    })
                  }
                >
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
        <form
          className="settings__inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            void withRefresh(async () => {
              if (!newCategoryName.trim()) return;
              await createCategory(newCategoryName);
              setNewCategoryName("");
            });
          }}
        >
          <input
            className="field"
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.currentTarget.value)}
            placeholder="New category name"
          />
          <button type="submit" className="btn btn--primary btn--small">
            Add category
          </button>
        </form>
      </section>

      <section className="settings__section">
        <h2>Projects</h2>
        <ul className="settings__list">
          {projects.map((p) => (
            <li key={p.id} className="settings__project">
              {editingProjectId === p.id ? (
                <>
                  <input
                    className="field"
                    type="text"
                    value={editProjectName}
                    onChange={(e) => setEditProjectName(e.currentTarget.value)}
                  />
                  <CategoryCheckboxes
                    categories={categories}
                    selected={editProjectCategories}
                    onChange={setEditProjectCategories}
                  />
                  <div className="settings__inline-form">
                    <button
                      type="button"
                      className="btn btn--primary btn--small"
                      onClick={() =>
                        void withRefresh(async () => {
                          if (editProjectCategories.length === 0) {
                            throw new Error(
                              "Link at least one category to the project.",
                            );
                          }
                          await updateProject(
                            p.id,
                            editProjectName,
                            editProjectCategories,
                          );
                          setEditingProjectId(null);
                        })
                      }
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--small"
                      onClick={() => setEditingProjectId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <strong>{p.name}</strong>
                    <p className="muted settings__project-cats">
                      {p.categories
                        .map(
                          (id) =>
                            categories.find((c) => c.id === id)?.name ?? id,
                        )
                        .join(", ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={() => {
                      setEditingProjectId(p.id);
                      setEditProjectName(p.name);
                      setEditProjectCategories([...p.categories]);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={() =>
                      void withRefresh(async () => {
                        if (settings.defaultProjectId === p.id) {
                          throw new Error(
                            "Cannot delete: project is selected as default.",
                          );
                        }
                        const used = await countRangesUsingProject(p.id);
                        if (used > 0) {
                          throw new Error(
                            "Cannot delete: project is used in time entries.",
                          );
                        }
                        await deleteProject(p.id);
                      })
                    }
                  >
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        <form
          className="settings__new-project"
          onSubmit={(e) => {
            e.preventDefault();
            void withRefresh(async () => {
              if (!newProjectName.trim()) return;
              if (newProjectCategories.length === 0) {
                throw new Error("Link at least one category.");
              }
              await createProject(newProjectName, newProjectCategories);
              setNewProjectName("");
              setNewProjectCategories([OTHER_CATEGORY_ID]);
            });
          }}
        >
          <input
            className="field"
            type="text"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.currentTarget.value)}
            placeholder="New project name"
          />
          <CategoryCheckboxes
            categories={categories}
            selected={newProjectCategories}
            onChange={setNewProjectCategories}
          />
          <button type="submit" className="btn btn--primary btn--small">
            Add project
          </button>
        </form>
      </section>
        </div>
      </div>
    </div>
  );
}