import { useEffect, useMemo, useState } from "react";
import { OTHER_CATEGORY_ID } from "../constants";
import { lastRangeEndOnDay, rangesForDay } from "../lib/dayRanges";
import { validateRangeTimes } from "../lib/intervals";
import {
  formatDuration,
  formatTimeLocal,
  isoToLocalInput,
  isToday,
  localInputToIso,
  nowIso,
} from "../lib/time";
import type { Category, Project, Range } from "../types";

type Props = {
  selectedDayKey: string;
  ranges: Range[];
  projects: Project[];
  categories: Category[];
  defaultProjectId: string | null;
  defaultCategoryId: string | null;
  onSubmit: (input: {
    startedAt: string;
    endedAt: string;
    description: string;
    projectId: string | null;
    categoryId: string | null;
  }) => Promise<string | null>;
};

export function EntryForm({
  selectedDayKey,
  ranges,
  projects,
  categories,
  defaultProjectId,
  defaultCategoryId,
  onSubmit,
}: Props) {
  const today = isToday(selectedDayKey);
  const dayRanges = useMemo(
    () => rangesForDay(ranges, selectedDayKey),
    [ranges, selectedDayKey],
  );
  const autoMode = today && dayRanges.length > 0;

  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>(OTHER_CATEGORY_ID);
  const [showTimeFields, setShowTimeFields] = useState(!autoMode);
  const [startLocal, setStartLocal] = useState("");
  const [endLocal, setEndLocal] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setShowTimeFields(!autoMode);
    if (!autoMode) {
      const lastEnd = lastRangeEndOnDay(ranges, selectedDayKey);
      setStartLocal(lastEnd ? isoToLocalInput(lastEnd) : "");
      setEndLocal("");
    }
  }, [selectedDayKey, autoMode, today, ranges]);

  useEffect(() => {
    if (defaultProjectId && projects.some((p) => p.id === defaultProjectId)) {
      setProjectId(defaultProjectId);
    } else {
      setProjectId("");
    }
  }, [defaultProjectId, projects]);

  const project = projects.find((p) => p.id === projectId);
  const linkedCategories = useMemo(() => {
    if (!project) return [];
    return categories.filter((c) => project.categories.includes(c.id));
  }, [project, categories]);

  useEffect(() => {
    if (!projectId) {
      setCategoryId("");
      return;
    }
    const other = linkedCategories.find((c) => c.id === OTHER_CATEGORY_ID);
    const preferred =
      defaultCategoryId &&
      linkedCategories.some((c) => c.id === defaultCategoryId)
        ? defaultCategoryId
        : (other?.id ?? linkedCategories[0]?.id ?? OTHER_CATEGORY_ID);
    setCategoryId((prev) =>
      prev && linkedCategories.some((c) => c.id === prev)
        ? prev
        : preferred,
    );
  }, [projectId, linkedCategories, defaultCategoryId]);

  const autoPreview = useMemo(() => {
    if (!autoMode || showTimeFields) return null;
    const start = lastRangeEndOnDay(ranges, selectedDayKey);
    if (!start) return null;
    const end = nowIso();
    const seconds = Math.max(
      0,
      Math.floor((Date.parse(end) - Date.parse(start)) / 1000),
    );
    return {
      start,
      end,
      label: `Auto interval ${formatTimeLocal(start)} – ${formatTimeLocal(end)} · ${formatDuration(seconds)}`,
    };
  }, [autoMode, showTimeFields, ranges, selectedDayKey]);

  const timeRequired = !autoMode || showTimeFields;

  const canSubmit =
    description.trim().length > 0 &&
    !submitting &&
    (timeRequired ? startLocal.length > 0 && endLocal.length > 0 : true);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    let startedAt: string;
    let endedAt: string;
    if (autoMode && !showTimeFields) {
      const start = lastRangeEndOnDay(ranges, selectedDayKey);
      if (!start) {
        setFormError("Specify a start time for the first entry today.");
        setShowTimeFields(true);
        return;
      }
      startedAt = start;
      endedAt = nowIso();
    } else {
      startedAt = localInputToIso(startLocal);
      endedAt = localInputToIso(endLocal);
    }

    const validation = validateRangeTimes(startedAt, endedAt, ranges);
    if (validation) {
      setFormError(validation);
      return;
    }

    setSubmitting(true);
    const err = await onSubmit({
      startedAt,
      endedAt,
      description,
      projectId: projectId || null,
      categoryId: projectId ? categoryId || OTHER_CATEGORY_ID : null,
    });
    setSubmitting(false);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setDescription("");
    if (!autoMode) {
      setEndLocal("");
      setStartLocal(isoToLocalInput(endedAt));
    } else if (showTimeFields) {
      setShowTimeFields(false);
    }
  }

  function onProjectChange(nextId: string) {
    setProjectId(nextId);
    if (!nextId) return;
    const nextProject = projects.find((p) => p.id === nextId);
    if (!nextProject) return;
    const linked = categories.filter((c) =>
      nextProject.categories.includes(c.id),
    );
    setCategoryId((prev) =>
      prev && linked.some((c) => c.id === prev)
        ? prev
        : (linked.find((c) => c.id === OTHER_CATEGORY_ID)?.id ??
          linked[0]?.id ??
          OTHER_CATEGORY_ID),
    );
  }

  return (
    <form className="entry-form" onSubmit={handleSubmit}>
      <textarea
        className="entry-form__description"
        placeholder="What were you doing?"
        value={description}
        onChange={(e) => setDescription(e.currentTarget.value)}
        rows={3}
      />
      <div className="entry-form__row">
        <label>
          Project
          <select
            value={projectId}
            onChange={(e) => onProjectChange(e.currentTarget.value)}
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
      <div className="entry-form__row entry-form__row--actions">
        {autoMode && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setShowTimeFields((v) => !v)}
          >
            {showTimeFields ? "Use auto interval" : "Specify time"}
          </button>
        )}
        {timeRequired && (
          <>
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
          </>
        )}
        <button type="submit" className="btn btn--primary" disabled={!canSubmit}>
          Add ↵
        </button>
      </div>
      {autoPreview && !showTimeFields && (
        <p className="entry-form__hint">{autoPreview.label}</p>
      )}
      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}
    </form>
  );
}