// SQLite persistence. Patchbay's own database is the single source of truth for the pipeline:
// agents never write here, they only report back.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS episodes (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  seed TEXT,
  thesis TEXT,
  target_seconds INTEGER,
  origin TEXT NOT NULL DEFAULT 'new',
  status TEXT NOT NULL,
  current_step TEXT,
  spec_json TEXT,
  composition_id TEXT,
  duration REAL,
  youtube_url TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS steps (
  episode_id TEXT NOT NULL,
  id TEXT NOT NULL,
  status TEXT NOT NULL,
  attempt INTEGER NOT NULL DEFAULT 0,
  fix_rounds INTEGER NOT NULL DEFAULT 0,
  mode TEXT NOT NULL DEFAULT 'fresh',
  input_json TEXT,
  output_json TEXT,
  report_json TEXT,
  error TEXT,
  started_at INTEGER,
  ended_at INTEGER,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (episode_id, id)
);
CREATE TABLE IF NOT EXISTS runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  episode_id TEXT NOT NULL,
  step_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  profile TEXT,
  status TEXT NOT NULL,
  session_id TEXT,
  session_name TEXT,
  exit_code INTEGER,
  final_text TEXT,
  report_json TEXT,
  error TEXT,
  tokens_in INTEGER NOT NULL DEFAULT 0,
  tokens_out INTEGER NOT NULL DEFAULT 0,
  tokens_cached INTEGER NOT NULL DEFAULT 0,
  changes_json TEXT,
  started_at INTEGER NOT NULL,
  ended_at INTEGER
);
CREATE TABLE IF NOT EXISTS trace (
  run_id INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  ts INTEGER NOT NULL,
  type TEXT NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (run_id, seq)
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts INTEGER NOT NULL,
  episode_id TEXT,
  type TEXT NOT NULL,
  actor TEXT NOT NULL,
  message TEXT NOT NULL,
  data TEXT
);
CREATE TABLE IF NOT EXISTS decisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts INTEGER NOT NULL,
  episode_id TEXT NOT NULL,
  step_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT,
  note TEXT,
  actor TEXT NOT NULL DEFAULT 'you'
);
CREATE TABLE IF NOT EXISTS artifacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  episode_id TEXT NOT NULL,
  step_id TEXT,
  run_id INTEGER,
  kind TEXT NOT NULL,
  path TEXT NOT NULL,
  title TEXT,
  size INTEGER,
  mtime INTEGER,
  created_at INTEGER NOT NULL,
  UNIQUE (episode_id, step_id, path)
);
CREATE INDEX IF NOT EXISTS idx_runs_episode ON runs(episode_id, id);
CREATE INDEX IF NOT EXISTS idx_events_ts ON events(id);
CREATE INDEX IF NOT EXISTS idx_decisions_episode ON decisions(episode_id, id);
CREATE INDEX IF NOT EXISTS idx_artifacts_episode ON artifacts(episode_id, id);
`;

export type Row = Record<string, unknown>;

/** Columns added to tables that already exist on an operator's machine, in the order they were added. */
const ADDED_COLUMNS: ReadonlyArray<readonly [table: string, column: string, definition: string]> = [["runs", "tokens_cached", "INTEGER NOT NULL DEFAULT 0"]];

export class Store {
  readonly db: DatabaseSync;

  constructor(file: string) {
    if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
    this.db = new DatabaseSync(file);
    this.db.exec("PRAGMA journal_mode = WAL");
    this.db.exec(SCHEMA);
    // `CREATE TABLE IF NOT EXISTS` leaves a table that already exists exactly as it is.
    for (const [table, column, definition] of ADDED_COLUMNS) {
      const present = this.db.prepare(`PRAGMA table_info(${table})`).all().some((row) => row.name === column);
      if (!present) this.db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
  }

  all(sql: string, ...params: unknown[]): Row[] {
    return this.db.prepare(sql).all(...(params as SQLInputValue[])).map((row) => ({ ...(row as object) }));
  }

  get(sql: string, ...params: unknown[]): Row | undefined {
    const row = this.db.prepare(sql).get(...(params as SQLInputValue[]));
    return row ? { ...(row as object) } : undefined;
  }

  run(sql: string, ...params: unknown[]): { changes: number; lastInsertRowid: number } {
    const result = this.db.prepare(sql).run(...(params as SQLInputValue[]));
    return { changes: Number(result.changes), lastInsertRowid: Number(result.lastInsertRowid) };
  }

  /** Run `fn` inside one transaction; rolls back if it throws. */
  txn<T>(fn: () => T): T {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const out = fn();
      this.db.exec("COMMIT");
      return out;
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }

  close() {
    this.db.close();
  }
}

export const parse = <T>(value: unknown, fallback: T): T => {
  if (typeof value !== "string" || !value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};
