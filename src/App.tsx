import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { getDatabase } from "./db";

type SmokeRow = {
  id: number;
  message: string;
  created_at: string;
};

function App() {
  const [message, setMessage] = useState("");
  const [rows, setRows] = useState<SmokeRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const db = await getDatabase();
      const result = await db.select<SmokeRow[]>(
        "SELECT id, message, created_at FROM dev_smoke_test ORDER BY id DESC LIMIT 10",
      );
      setRows(result);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    try {
      setError(null);
      const db = await getDatabase();
      await db.execute("INSERT INTO dev_smoke_test (message) VALUES ($1)", [
        text,
      ]);
      setMessage("");
      await refresh();
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <main className="container">
      <h1>Cereus — dev OK</h1>

      <section>
        <h2>SQLite smoke test (step 7)</h2>
        <p>
          Temporary table <code>dev_smoke_test</code>. After verification we
          can delete this demo or fold it into the real schema.
        </p>

        <form className="row" onSubmit={save}>
          <input
            value={message}
            onChange={(e) => setMessage(e.currentTarget.value)}
            placeholder="Note to save in SQLite..."
          />
          <button type="submit">Save</button>
        </form>

        {error && <p role="alert">{error}</p>}

        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              #{row.id} — {row.message} <small>({row.created_at})</small>
            </li>
          ))}
        </ul>
        {rows.length === 0 && !error && <p>No rows yet.</p>}
      </section>
    </main>
  );
}

export default App;