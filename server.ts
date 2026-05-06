import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("silatkick.db");

// Initialize Database with flexible schema
db.exec(`
  CREATE TABLE IF NOT EXISTS athletes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    athlete_id TEXT,
    condition TEXT,
    trial INTEGER,
    date TEXT,
    metrics_json TEXT,
    FOREIGN KEY(athlete_id) REFERENCES athletes(id)
  );

  CREATE TABLE IF NOT EXISTS time_series (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER,
    time REAL,
    knee_angle REAL,
    hip_angle REAL,
    frame TEXT,
    FOREIGN KEY(session_id) REFERENCES sessions(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '100mb' }));

  // API Routes
  app.post("/api/athletes", (req, res) => {
    const { id, name } = req.body;
    try {
      const stmt = db.prepare("INSERT OR IGNORE INTO athletes (id, name) VALUES (?, ?)");
      stmt.run(id, name);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post("/api/sessions", (req, res) => {
    const { athlete_id, condition, trial, date, metrics, timeSeries } = req.body;
    try {
      const insertSession = db.prepare(`
        INSERT INTO sessions (athlete_id, condition, trial, date, metrics_json)
        VALUES (?, ?, ?, ?, ?)
      `);
      
      const result = insertSession.run(
        athlete_id, 
        condition, 
        trial, 
        date, 
        JSON.stringify(metrics)
      );
      
      const sessionId = result.lastInsertRowid;

      const insertTimeSeries = db.prepare(`
        INSERT INTO time_series (session_id, time, knee_angle, hip_angle, frame) VALUES (?, ?, ?, ?, ?)
      `);

      const transaction = db.transaction((data) => {
        for (const item of data) {
          insertTimeSeries.run(sessionId, item.time, item.kneeAngle, item.hipAngle, item.frame || null);
        }
      });

      transaction(timeSeries);
      res.json({ success: true, sessionId });
    } catch (err) {
      console.error("SESSION_SAVE_ERROR:", err);
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get("/api/history", (req, res) => {
    try {
      const rows = db.prepare(`
        SELECT s.*, a.name as athlete_name 
        FROM sessions s 
        JOIN athletes a ON s.athlete_id = a.id 
        ORDER BY s.date DESC
      `).all();
      
      // Parse metrics_json
      const history = rows.map((row: any) => ({
        ...row,
        metrics: JSON.parse(row.metrics_json || '{}')
      }));
      
      res.json(history);
    } catch (err) {
      console.error("HISTORY_FETCH_ERROR:", err);
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Research Server Active: http://localhost:${PORT}`);
  });
}

startServer();
