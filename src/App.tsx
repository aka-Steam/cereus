import { useState } from "react";
import "./App.css";
import { LeftPanel } from "./components/LeftPanel";
import { LogbookView } from "./components/LogbookView";
import { SettingsView } from "./components/SettingsView";
import { AppDataProvider, useAppData } from "./context/AppDataContext";
import { localDayKey } from "./lib/time";
import type { ViewId } from "./types";

function AppShell() {
  const { loading, error } = useAppData();
  const [view, setView] = useState<ViewId>("logbook");
  const [selectedDayKey, setSelectedDayKey] = useState(() => localDayKey());
  const [anchorDayKey, setAnchorDayKey] = useState(() => localDayKey());

  function returnToToday() {
    const today = localDayKey();
    setSelectedDayKey(today);
    setAnchorDayKey(today);
  }

  if (loading) {
    return <div className="app app--loading">Loading…</div>;
  }

  return (
    <div className="app">
      <LeftPanel
        view={view}
        selectedDayKey={selectedDayKey}
        anchorDayKey={anchorDayKey}
        onSelectDay={setSelectedDayKey}
        onAnchorChange={setAnchorDayKey}
        onReturnToToday={returnToToday}
        onOpenSettings={() =>
          setView((v) => (v === "settings" ? "logbook" : "settings"))
        }
        onReportsStub={() =>
          window.alert("Weekly and monthly reports are planned for a future release.")
        }
      />

      <main className="app__content">
        {error && (
          <p className="form-error app__banner" role="alert">
            {error}
          </p>
        )}
        <div className="app__view">
          {view === "logbook" && <LogbookView selectedDayKey={selectedDayKey} />}
          {view === "settings" && (
            <SettingsView onBack={() => setView("logbook")} />
          )}
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <AppDataProvider>
      <AppShell />
    </AppDataProvider>
  );
}

export default App;