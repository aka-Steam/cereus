import { buildDayReport, formatReportTotal } from "../lib/report";
import { formatDuration } from "../lib/time";
import type { Category, Project, Range } from "../types";

type Props = {
  dayKey: string;
  ranges: Range[];
  projects: Project[];
  categories: Category[];
};

export function DayReportPanel({
  dayKey,
  ranges,
  projects,
  categories,
}: Props) {
  const report = buildDayReport(ranges, dayKey, projects, categories);
  const maxSeconds = Math.max(
    report.totalSeconds,
    ...report.byProject.map((p) => p.totalSeconds),
    1,
  );

  return (
    <aside className="day-report">
      <div className="day-report__head">
        <h2 className="day-report__title">Day summary</h2>
      </div>
      <div className="day-report__body scroll-area">
        <p className="day-report__total">
          {formatReportTotal(report.totalSeconds)} tracked
        </p>
        <div
          className="day-report__bar day-report__bar--total"
          style={{ width: `${(report.totalSeconds / maxSeconds) * 100}%` }}
        />

        {report.byProject.length === 0 ? (
          <p className="muted">No time logged for this day.</p>
        ) : (
          <ul className="day-report__list">
            {report.byProject.map((group) => (
              <li key={group.projectId ?? "none"} className="day-report__group">
                <div className="day-report__group-head">
                  <span>{group.projectName}</span>
                  <span>{formatDuration(group.totalSeconds)}</span>
                </div>
                <div
                  className="day-report__bar"
                  style={{
                    width: `${(group.totalSeconds / maxSeconds) * 100}%`,
                  }}
                />
                <ul className="day-report__categories">
                  {group.byCategory.map((cat) => (
                    <li key={`${group.projectId}-${cat.categoryId}`}>
                      <span>{cat.categoryName}</span>
                      <span>{formatDuration(cat.seconds)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}

        <p className="day-report__meta">Entries: {report.entryCount}</p>
      </div>
    </aside>
  );
}