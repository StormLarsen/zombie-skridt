const express = require('express');
const router = express.Router({ mergeParams: true });
const db = require('../db');
const { getLeaderboard } = require('../lib/scoring');
const { getEventForDay, getCumulativeHordePos } = require('../lib/events');

router.get('/', (req, res) => {
  const gameId = parseInt(req.params.id, 10);
  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);
  if (!game) return res.status(404).json({ error: 'Not found' });

  const day = Math.min(
    Math.max(parseInt(req.query.day, 10) || game.current_day, 1),
    game.current_day
  );

  const rows = getLeaderboard(gameId, day);
  const teamTotal = rows.reduce((sum, r) => sum + (r.cumulativeSteps || 0), 0);
  const teamTotalToday = rows.reduce((sum, r) => sum + (r.dayStepCount || 0), 0);
  const event = getEventForDay(day);
  const hordePos = getCumulativeHordePos(day);
  res.json({ day, currentDay: game.current_day, rows, teamTotal, teamTotalToday, event, hordePos });
});

module.exports = router;
