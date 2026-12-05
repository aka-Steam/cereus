import { useCallback, type WheelEvent } from "react";
import type { ViewId } from "../types";
import {
  addDaysToDayKey,
  formatDayChip,
  formatSelectedDateHeader,
  isToday,
  localDayKey,
} from "../lib/time";

const VISIBLE_DAYS = 7;

type Props = {
  view: ViewId;
  selectedDayKey: string;
  anchorDayKey: string;
  onSelectDay: (dayKey: string) => void;
  onAnchorChange: (dayKey: string) => void;
  onReturnToToday: () => void;
  onOpenSettings: () => void;
  onOpenLogbook: () => void;
  onReportsStub: () => void;
};

export function LeftPanel({
  view,
  selectedDayKey,
  anchorDayKey,
  onSelectDay,
  onAnchorChange,
  onReturnToToday,
  onOpenSettings,
  onOpenLogbook,
  onReportsStub,
}: Props) {
  const today = localDayKey();
  const visibleDays = Array.from({ length: VISIBLE_DAYS }, (_, i) =>
    addDaysToDayKey(anchorDayKey, -i),
  ).filter((dayKey) => dayKey <= today);

  const onWheel = useCallback(
    (e: WheelEvent) => {
      if (view !== "logbook") return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? 1 : -1;
      const next = addDaysToDayKey(anchorDayKey, delta);
      if (next > today) return;
      onAnchorChange(next);
    },
    [anchorDayKey, onAnchorChange, today, view],
  );

  const { day, weekday } = formatDayChip(selectedDayKey);

  return (
    <aside className="left-panel">
      {/* <div className="brand">CEREUS</div> */}
      {view === "settings" ? (
        <button
          type="button"
          className="date-square date-square--button"
          onClick={onOpenLogbook}
          title="Back to logbook"
          aria-label="Back to logbook"
        >
          <span className="date-square__day">{day}</span>
          <span className="date-square__weekday">{weekday}</span>
        </button>
      ) : (
        <header className="date-square">
          <span className="date-square__day">{day}</span>
          <span className="date-square__weekday">{weekday}</span>
        </header>
      )}

      {view === "logbook" && (
        <>
          {!isToday(selectedDayKey) && (
            <button
              type="button"
              className="btn btn--ghost btn--small return-today"
              onClick={onReturnToToday}
            >
              Return to today
            </button>
          )}
          <nav
            className="day-chain"
            aria-label="Day navigation"
            onWheel={onWheel}
          >
            {visibleDays.map((dayKey) => {
              const chip = formatDayChip(dayKey);
              const selected = dayKey === selectedDayKey;
              return (
                <button
                  key={dayKey}
                  type="button"
                  className={`day-chain__item${selected ? " day-chain__item--selected" : ""}`}
                  onClick={() => onSelectDay(dayKey)}
                >
                  <span className="day-chain__dot" />
                  <span className="day-chain__label">
                    {chip.day} {chip.weekday}
                  </span>
                </button>
              );
            })}
          </nav>
        </>
      )}

      {view === "settings" && (
        <p className="left-panel__hint">{formatSelectedDateHeader(selectedDayKey)}</p>
      )}

      <div className="left-panel__footer">
        <button
          type="button"
          className="btn btn--icon"
          aria-label="Settings"
          onClick={onOpenSettings}
          title="Settings"
        >
          ⚙
        </button>
        <button
          type="button"
          className="btn btn--flower"
          onClick={onReportsStub}
          title="Reports (coming soon)"
        >
          <img src="/flower.png" alt="" width={52} height={52} />
        </button>
      </div>
    </aside>
  );
}