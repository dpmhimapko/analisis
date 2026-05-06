import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("silatkick.db");

// Initialize Database
try {
  // Check if sessions table has the new columns
  const tableInfo = db.prepare("PRAGMA table_info(sessions)").all() as any[];
  const hasNewColumn = tableInfo.some(col => col.name === 'knee_kuda');
  
  if (tableInfo.length > 0 && !hasNewColumn) {
    console.log("Old schema detected, dropping tables...");
    db.exec("DROP TABLE IF EXISTS time_series");
    db.exec("DROP TABLE IF EXISTS sessions");
    db.exec("DROP TABLE IF EXISTS athletes");
  }
} catch (e) {
  console.error("Error checking schema:", e);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS athletes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    athlete_id TEXT,
    condition TEXT, -- 'pra' or 'pasca'
    trial INTEGER,
    date TEXT,
    -- Kuda-kuda
    knee_kuda REAL,
    hip_kuda REAL,
    -- Ancang-ancang
    knee_ancang REAL,
    hip_ancang REAL,
    vel_knee_ancang REAL,
    vel_hip_ancang REAL,
    -- Impact
    hip_abd_dom REAL,
    hip_abd_non REAL,
    vel_knee_impact REAL,
    valid_ratio REAL,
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

  app.use(express.json({ limit: '50mb' }));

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
        INSERT INTO sessions (
          athlete_id, condition, trial, date, 
          knee_kuda, hip_kuda, 
          knee_ancang, hip_ancang, vel_knee_ancang, vel_hip_ancang,
          hip_abd_dom, hip_abd_non, vel_knee_impact,
          valid_ratio
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      const result = insertSession.run(
        athlete_id, 
        condition, 
        trial, 
        date, 
        metrics.knee_kuda,
        metrics.hip_kuda,
        metrics.knee_ancang,
        metrics.hip_ancang,
        metrics.vel_knee_ancang,
        metrics.vel_hip_ancang,
        metrics.hip_abd_dom,
        metrics.hip_abd_non,
        metrics.vel_knee_impact,
        metrics.valid_ratio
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
      console.log(`Fetched ${rows.length} history records`);
      res.json(rows);
    } catch (err) {
      console.error("Error fetching history:", err);
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get("/api/session/:id", (req, res) => {
    try {
      const session = db.prepare("SELECT * FROM sessions WHERE id = ?").get(req.params.id);
      const timeSeries = db.prepare("SELECT time, angle FROM time_series WHERE session_id = ? ORDER BY time ASC").all(req.params.id);
      res.json({ session, timeSeries });
    } catch (err) {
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
