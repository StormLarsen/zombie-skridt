const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

const db = new DatabaseSync(path.join(DATA_DIR, 'zombie.db'));

db.exec('PRAGMA foreign_keys = ON');
db.exec('PRAGMA journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS games (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL DEFAULT 'Zombie Skridt Sim',
    total_days   INTEGER NOT NULL DEFAULT 14,
    zombie_start INTEGER NOT NULL DEFAULT 8,
    top_n        INTEGER NOT NULL DEFAULT 5,
    seed         INTEGER NOT NULL,
    current_day  INTEGER NOT NULL DEFAULT 1,
    status       TEXT    NOT NULL DEFAULT 'active',
    created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS players (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id       INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL,
    name          TEXT    NOT NULL,
    archetype     TEXT    NOT NULL,
    emoji         TEXT    NOT NULL DEFAULT '🏃',
    color         TEXT    NOT NULL DEFAULT '#1F4FA0',
    UNIQUE(game_id, name)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS steps (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id     INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    player_id   INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    day         INTEGER NOT NULL CHECK(day BETWEEN 1 AND 14),
    step_count  INTEGER NOT NULL CHECK(step_count >= 0),
    UNIQUE(game_id, player_id, day)
  )
`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_steps_game_day ON steps(game_id, day)`);

// Migration: tilføj customization-kolonne hvis den ikke allerede findes
try {
  db.exec("ALTER TABLE players ADD COLUMN customization TEXT NOT NULL DEFAULT '{}'");
} catch (e) {
  if (!e.message?.includes('duplicate column')) throw e;
}

db.exec(`
  CREATE TABLE IF NOT EXISTS daily_status (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id          INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    player_id        INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    day              INTEGER NOT NULL,
    cumulative_steps INTEGER NOT NULL,
    rank             INTEGER NOT NULL,
    status           TEXT    NOT NULL,
    flipped          INTEGER NOT NULL DEFAULT 0,
    UNIQUE(game_id, player_id, day)
  )
`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_status_game_day ON daily_status(game_id, day)`);

module.exports = db;
