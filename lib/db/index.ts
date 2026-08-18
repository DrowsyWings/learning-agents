import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

// Local, zero-native-dependency persistence using Node's built-in SQLite.
// Single-user app: one implicit user (id = 1) is seeded on init. All progress,
// notes, bookmarks, attempts, and diagnostic results hang off that user.
//
// The DB handle is cached on globalThis so Next's dev hot-reload doesn't open
// a new connection on every module re-evaluation.

const DB_PATH =
  process.env.LEARN_DB_PATH ?? path.join(process.cwd(), "data", "learn.db");

export const SINGLE_USER_ID = 1;

declare global {
  var __learnDb: DatabaseSync | undefined;
}

function createDb(): DatabaseSync {
  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  migrate(db);
  seed(db);
  return db;
}

function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY,
      name       TEXT NOT NULL DEFAULT 'Learner',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      user_id      INTEGER NOT NULL,
      lesson_id    TEXT NOT NULL,
      status       TEXT NOT NULL DEFAULT 'not_started', -- not_started | in_progress | completed
      completed_at TEXT,
      updated_at   TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS exercise_attempts (
      user_id           INTEGER NOT NULL,
      lesson_id         TEXT NOT NULL,
      exercise_id       TEXT NOT NULL,
      attempts          INTEGER NOT NULL DEFAULT 0,
      solved            INTEGER NOT NULL DEFAULT 0,
      revealed_solution INTEGER NOT NULL DEFAULT 0,
      last_answer       TEXT,
      updated_at        TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, lesson_id, exercise_id)
    );

    CREATE TABLE IF NOT EXISTS notes (
      user_id    INTEGER NOT NULL,
      lesson_id  TEXT NOT NULL,
      body       TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      user_id    INTEGER NOT NULL,
      lesson_id  TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS diagnostic_results (
      user_id            INTEGER NOT NULL,
      answers_json       TEXT NOT NULL,
      score              INTEGER NOT NULL,
      total              INTEGER NOT NULL,
      recommended_stage  TEXT NOT NULL,
      taken_at           TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, taken_at)
    );

    CREATE TABLE IF NOT EXISTS flashcards (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL,
      lesson_id   TEXT,
      front       TEXT NOT NULL,
      back        TEXT NOT NULL,
      -- SM-2-style spaced repetition state:
      interval    INTEGER NOT NULL DEFAULT 0,    -- days
      ease        REAL NOT NULL DEFAULT 2.5,
      due_at      TEXT NOT NULL DEFAULT (datetime('now')),
      reps        INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seed(db: DatabaseSync) {
  db.prepare(
    "INSERT OR IGNORE INTO users (id, name) VALUES (?, 'Learner')",
  ).run(SINGLE_USER_ID);
}

export function getDb(): DatabaseSync {
  if (!globalThis.__learnDb) {
    globalThis.__learnDb = createDb();
  }
  return globalThis.__learnDb;
}
