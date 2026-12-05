import {
  clipIntervalToDaySeconds,
  formatDuration,
  formatTimeLocal,
} from "../lib/time";
import type { Category, Project, Range } from "../types";

type Props = {
  range: Range;
  dayKey: string;
  projects: Project[];
  categories: Category[];
  onEdit: (range: Range) => void;
};

export function RangeRow({
  range,
  dayKey,
  projects,
  categories,
  onEdit,
}: Props) {
  const seconds = clipIntervalToDaySeconds(
    range.startedAt,
    range.endedAt,
    dayKey,
  );
  const project = range.projectId
    ? projects.find((p) => p.id === range.projectId)
    : null;
  const category = range.categoryId
    ? categories.find((c) => c.id === range.categoryId)
    : null;

  return (
    <button
      type="button"
      className="range-row"
      onClick={() => onEdit(range)}
    >
      <div className="range-row__time">
        <span className="range-row__interval">
          {formatTimeLocal(range.startedAt)} – {formatTimeLocal(range.endedAt)}
        </span>
        <span className="range-row__tags">
          {project && <span className="tag tag--project">{project.name}</span>}
          {category && (
            <span className="tag tag--category">{category.name}</span>
          )}
          {!project && <span className="tag tag--muted">No project</span>}
        </span>
        <span className="range-row__duration">{formatDuration(seconds)}</span>
      </div>
      <p className="range-row__description">{range.description}</p>
    </button>
  );
}