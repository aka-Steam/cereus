import { useEffect, useMemo, useState } from "react";
import { OTHER_CATEGORY_ID } from "../constants";
import { validateRangeTimes } from "../lib/intervals";
import { isoToLocalInput, localInputToIso } from "../lib/time";
import type { Category, Project, Range } from "../types";

type Props = {
  range: Range;
  ranges: Range[];
  projects: Project[];
  categories: Category[];
  onClose: () => void;
  onSave: (
    id: string,
    input: {
      startedAt: string;
      endedAt: string;
      description: string;
      projectId: string | null;
      categoryId: string | null;
    },
  ) => Promise<string | null>;
  onDelete: (id: string) => Promise<string | null>;
};

export function RangeEditModal({
  range,
  ranges,
  projects,
  categories,
  onClose,
  onSave,
  onDelete,
}: Props) {
  const [description, setDescription] = useState(range.description);
  const [projectId, setProjectId] = useState(range.projectId ?? "");
  const [categoryId, setCategoryId] = useState(
    range.categoryId ?? OTHER_CATEGORY_ID,
  );
  const [startLocal, setStartLocal] = useState(isoToLocalInput(range.startedAt));
  const [endLocal, setEndLocal] = useState(isoToLocalInput(range.endedAt));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDescription(range.description);
    setProjectId(range.projectId ?? "");
    setCategoryId(range.categoryId ?? OTHER_CATEGORY_ID);
    setStartLocal(isoToLocalInput(range.startedAt));
    setEndLocal(isoToLocalInput(range.endedAt));
    setError(null);
  }, [range]);

  const project = projects.find((p) => p.id === projectId);
  const linkedCategories = useMemo(() => {
    if (!project) return [];
    return categories.filter((c) => project.categories.includes(c.id));
  }, [project, categories]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const startedAt = localInputToIso(startLocal);
    const endedAt = localInputToIso(endLocal);
    const validation = validateRangeTimes(
      startedAt,
      endedAt,
      ranges,
      range.id,
    );
    if (validation) {
      setError(validation);
      return;
    }
    setSaving(true);
    const err = await onSave(range.id, {
      startedAt,
      endedAt,
      description,
      projectId: projectId || null,
      categoryId: projectId ? categoryId || OTHER_CATEGORY_ID : null,
    });
    setSaving(false);
    if (err) {
      setError(err);
      return;
    }
    onClose();
  }

  async function handleDelete() {
    if (
      !window.confirm("Delete this time entry? This cannot be undone.")
    ) {
      return;
    }
    setSaving(true);
    const err = await onDelete(range.id);
    setSaving(false);
    if (err) {
      setError(err);
      return;
    }
    onClose();
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-entry-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="edit-entry-title">Edit entry</h2>
        <form onSubmit={handleSave}>
          <label>
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.currentTarget.value)}
              rows={3}
            />
          </label>
          <div className="entry-form__row">
            <label>
              Project
              <select
                value={projectId}
                onChange={(e) => {
                  const next = e.currentTarget.value;
                  setProjectId(next);
                  if (!next) return;
                  const p = projects.find((x) => x.id === next);
                  const linked = p
                    ? categories.filter((c) => p.categories.includes(c.id))
                    : [];
                  setCategoryId(
                    linked.find((c) => c.id === OTHER_CATEGORY_ID)?.id ??
                      linked[0]?.id ??
                      OTHER_CATEGORY_ID,
                  );
                }}
              >
                <option value="">—</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select
                value={categoryId}
                disabled={!projectId}
                onChange={(e) => setCategoryId(e.currentTarget.value)}
              >
                {!projectId ? (
                  <option value="">—</option>
                ) : (
                  linkedCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>
          <div className="entry-form__row">
            <label>
              Start
              <input
                type="datetime-local"
                value={startLocal}
                onChange={(e) => setStartLocal(e.currentTarget.value)}
              />
            </label>
            <label>
              End
              <input
                type="datetime-local"
                value={endLocal}
                onChange={(e) => setEndLocal(e.currentTarget.value)}
              />
            </label>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="modal__actions">
            <button
              type="button"
              className="btn btn--danger"
              disabled={saving}
              onClick={handleDelete}
            >
              Delete
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}