const express = require('express');
const router = express.Router({ mergeParams: true });
const db = require('../db');
const { getResults, getPlayerHistory } = require('../lib/scoring');

router.get('/', (req, res) => {
  const gameId = parseInt(req.params.id, 10);
  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);
  if (!game) return res.status(404).json({ error: 'Not found' });

  const results = getResults(gameId);
  res.json({ results });
});

router.get('/history/:playerId', (req, res) => {
  const gameId = parseInt(req.params.id, 10);
  const playerId = parseInt(req.params.playerId, 10);
  const history = getPlayerHistory(gameId, playerId);
  res.json({ history });
});

module.exports = router;
