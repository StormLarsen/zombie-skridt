const express = require('express');
const router = express.Router();
const db = require('../db');
const { buildSimulation } = require('../lib/seed');
const { recomputeDailyStatuses } = require('../lib/scoring');

const CURATED_EMOJIS = [
  '🏃','💪','🎯','🌅','🎲','🔄','🚀','📈','💀','🐢',
  '⚡','🔥','🌊','🦅','🎪','🏆','💎','🌟','🎵','🎨',
];

router.post('/', (req, res) => {
  const seed = req.body?.seed ?? 42424242;

  try {
    const { playerData, seedUsed } = buildSimulation(seed);

    const insertGame = db.prepare('INSERT INTO games (seed) VALUES (?)');
    const insertPlayer = db.prepare(
      'INSERT INTO players (game_id, display_order, name, archetype, emoji, color) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const insertStep = db.prepare(
      'INSERT INTO steps (game_id, player_id, day, step_count) VALUES (?, ?, ?, ?)'
    );

    db.exec('BEGIN');
    try {
      const gameResult = insertGame.run(seedUsed);
      const gameId = gameResult.lastInsertRowid;

      playerData.forEach((p, i) => {
        const pr = insertPlayer.run(gameId, i + 1, p.name, p.archetype, p.emoji, p.color);
        const playerId = pr.lastInsertRowid;
        for (let day = 1; day <= 14; day++) {
          insertStep.run(gameId, playerId, day, p.steps[day - 1]);
        }
      });

      db.exec('COMMIT');

      recomputeDailyStatuses(gameId);

      return res.json({ gameId, currentDay: 1 });
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(req.params.id);
  if (!game) return res.status(404).json({ error: 'Not found' });
  res.json({
    id: game.id,
    currentDay: game.current_day,
    totalDays: game.total_days,
    zombieStart: game.zombie_start,
    topN: game.top_n,
    status: game.status,
    createdAt: game.created_at,
  });
});

router.post('/:id/advance', (req, res) => {
  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(req.params.id);
  if (!game) return res.status(404).json({ error: 'Not found' });
  if (game.status === 'finished' || game.status === 'zombie_win') {
    return res.json({ currentDay: game.current_day, status: game.status });
  }

  const newDay = Math.min(game.current_day + 1, game.total_days);
  const newStatus = newDay >= game.total_days ? 'finished' : 'active';
  db.prepare('UPDATE games SET current_day = ?, status = ? WHERE id = ?').run(newDay, newStatus, game.id);
  recomputeDailyStatuses(game.id);
  const updatedGame = db.prepare('SELECT status FROM games WHERE id = ?').get(game.id);
  res.json({ currentDay: newDay, status: updatedGame.status });
});

router.post('/:id/players/:playerId/wildcard', (req, res) => {
  const gameId = parseInt(req.params.id, 10);
  const playerId = parseInt(req.params.playerId, 10);
  db.prepare('UPDATE steps SET step_count = 0 WHERE game_id = ? AND player_id = ?').run(gameId, playerId);
  recomputeDailyStatuses(gameId);
  res.json({ ok: true });
});

router.put('/:id/players/:playerId/steps/:day', (req, res) => {
  const gameId   = parseInt(req.params.id, 10);
  const playerId = parseInt(req.params.playerId, 10);
  const day      = parseInt(req.params.day, 10);
  const stepCount = Math.max(0, parseInt(req.body?.stepCount ?? 0, 10));
  if (isNaN(stepCount)) return res.status(400).json({ error: 'Ugyldigt antal skridt' });

  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);
  if (!game) return res.status(404).json({ error: 'Not found' });
  if (game.status === 'finished' || game.status === 'zombie_win') {
    return res.status(409).json({ error: 'Spillet er slut' });
  }

  db.prepare('UPDATE steps SET step_count = ? WHERE game_id = ? AND player_id = ? AND day = ?')
    .run(stepCount, gameId, playerId, day);
  recomputeDailyStatuses(gameId);
  res.json({ ok: true });
});

router.put('/:id/players/:playerId/profile', (req, res) => {
  const gameId   = parseInt(req.params.id, 10);
  const playerId = parseInt(req.params.playerId, 10);
  const { name, emoji, customization } = req.body || {};

  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Navn er påkrævet' });
  }
  const trimmed = name.trim();
  if (trimmed.length < 1 || trimmed.length > 20) {
    return res.status(400).json({ error: 'Navn skal være 1–20 tegn' });
  }
  if (emoji && !CURATED_EMOJIS.includes(emoji)) {
    return res.status(400).json({ error: 'Ugyldig emoji' });
  }

  // Valider og rens customization-objekt (kun kendte palette-IDs accepteres)
  const VALID_SKIN   = new Set(['s1','s2','s3','s4','s5']);
  const VALID_JACKET = new Set(['j1','j2','j3','j4','j5','j6','j7','j8']);
  const VALID_HAIR   = new Set(['h1','h2','h3','h4','h5','h6']);
  let customJson = '{}';
  if (customization) {
    try {
      const c = typeof customization === 'string' ? JSON.parse(customization) : customization;
      const clean = {};
      if (VALID_SKIN.has(c.skin))     clean.skin   = c.skin;
      if (VALID_JACKET.has(c.jacket)) clean.jacket = c.jacket;
      if (VALID_HAIR.has(c.hair))     clean.hair   = c.hair;
      customJson = JSON.stringify(clean);
    } catch (_) {}
  }

  const player = db.prepare('SELECT id FROM players WHERE id = ? AND game_id = ?').get(playerId, gameId);
  if (!player) return res.status(404).json({ error: 'Spiller ikke fundet' });

  try {
    db.prepare('UPDATE players SET name = ?, emoji = ?, customization = ? WHERE id = ? AND game_id = ?')
      .run(trimmed, emoji || '🏃', customJson, playerId, gameId);
    res.json({ ok: true });
  } catch (e) {
    if (e.message && e.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Dette navn er allerede taget' });
    }
    throw e;
  }
});

router.get('/:id/players', (req, res) => {
  const players = db.prepare(
    'SELECT id, name, emoji, color, customization FROM players WHERE game_id = ? ORDER BY display_order'
  ).all(req.params.id);
  if (!players.length) return res.status(404).json({ error: 'Not found' });
  res.json({ players });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM games WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
