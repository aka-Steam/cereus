import { useMemo, useState } from "react";
import { useAppData } from "../context/AppDataContext";
import { rangesForDay } from "../lib/dayRanges";
import { buildDayReport, formatReportTotal } from "../lib/report";
import { formatSelectedDateHeader, isFutureDay } from "../lib/time";
import { DayReportPanel } from "./DayReportPanel";
import { EntryForm } from "./EntryForm";
import { RangeEditModal } from "./RangeEditModal";
import { RangeRow } from "./RangeRow";
import type { Range } from "../types";

type Props = {
  selectedDayKey: string;
};

export function LogbookView({ selectedDayKey }: Props) {
  const {
    ranges,
    projects,
    categories,
    settings,
    createRange,
    updateRange,
    deleteRange,
    refresh,
  } = useAppData();
  const [editing, setEditing] = useState<Range | null>(null);

  const dayRanges = useMemo(
    () => rangesForDay(ranges, selectedDayKey),
    [ranges, selectedDayKey],
  );
  const report = useMemo(
    () => buildDayReport(ranges, selectedDayKey, projects, categories),
    [ranges, selectedDayKey, projects, categories],
  );

  async function handleCreate(input: Parameters<typeof createRange>[0]) {
    try {
      await createRange(input);
      await refresh();
      return null;
    } catch (e) {
      return String(e);
    }
  }

  async function handleSave(
    id: string,
    input: Parameters<typeof updateRange>[1],
  ) {
    try {
      await updateRange(id, input);
      await refresh();
      return null;
    } catch (e) {
      return String(e);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteRange(id);
      await refresh();
      return null;
    } catch (e) {
      return String(e);
    }
  }

  return (
    <div className="logbook">
      <div className="logbook__main">
        <header className="logbook__header">
          <div>
            <h1>Logbook</h1>
            <p className="logbook__subtitle">
              {formatSelectedDateHeader(selectedDayKey)}
            </p>
          </div>
          <div className="logbook__stats">
            <span>{dayRanges.length} entries</span>
            <span>{formatReportTotal(report.totalSeconds)} tracked</span>
          </div>
        </header>

        <div className="logbook__journal scroll-area">
          {dayRanges.length === 0 ? (
            <p className="empty-state">
              No entries for this day yet. Add what you worked on below.
            </p>
          ) : (
            <ul className="range-list">
              {dayRanges.map((range) => (
                <li key={range.id}>
                  <RangeRow
                    range={range}
                    dayKey={selectedDayKey}
                    projects={projects}
                    categories={categories}
                    onEdit={setEditing}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        {!isFutureDay(selectedDayKey) ? (
          <EntryForm
            selectedDayKey={selectedDayKey}
            ranges={ranges}
            projects={projects}
            categories={categories}
            defaultProjectId={settings.defaultProjectId}
            defaultCategoryId={settings.defaultCategoryId}
            onSubmit={handleCreate}
          />
        ) : (
          <p className="muted">You cannot add entries on future days.</p>
        )}
      </div>

      <DayReportPanel
        dayKey={selectedDayKey}
        ranges={ranges}
        projects={projects}
        categories={categories}
      />

      {editing && (
        <RangeEditModal
          range={editing}
          ranges={ranges}
          projects={projects}
          categories={categories}
          onClose={() => setEditing(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}