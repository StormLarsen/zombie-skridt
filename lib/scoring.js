const db = require('../db');

function computeInfectionStatuses(stepsMap, playerIds, game) {
  const TOTAL = game.total_days;
  const ZSTART = game.zombie_start;
  const TOP_N = game.top_n;
  const THROUGH = Math.min(game.current_day, TOTAL);

  const cumulatives = {};
  playerIds.forEach(pid => { cumulatives[pid] = 0; });

  const permanentZombies = new Set();
  const byDay = new Map();

  for (let day = 1; day <= TOTAL; day++) {
    playerIds.forEach(pid => { cumulatives[pid] += stepsMap[pid][day - 1]; });

    const sorted = [...playerIds].sort((a, b) => {
      const diff = cumulatives[b] - cumulatives[a];
      return diff !== 0 ? diff : a - b;
    });
    const rankMap = {};
    sorted.forEach((pid, idx) => { rankMap[pid] = idx + 1; });

    const dayMap = new Map();
    byDay.set(day, dayMap);

    if (day > THROUGH || day < ZSTART) {
      const status = day < ZSTART ? 'pending' : null;
      sorted.forEach((pid, idx) => {
        dayMap.set(pid, {
          rank: idx + 1,
          status: status || (permanentZombies.has(pid) ? 'zombie' : 'normal'),
          cumulative: cumulatives[pid],
          dailySteps: stepsMap[pid][day - 1],
          flipped: 0,
        });
      });
      continue;
    }

    if (day === ZSTART) {
      sorted.forEach((pid, idx) => {
        const rank = idx + 1;
        const status = rank <= TOP_N ? 'normal' : 'zombie';
        if (status === 'zombie') permanentZombies.add(pid);
        dayMap.set(pid, {
          rank,
          status,
          cumulative: cumulatives[pid],
          dailySteps: stepsMap[pid][day - 1],
          flipped: status === 'zombie' ? 1 : 0,
        });
      });
      continue;
    }

    // Day 9+: spredning — normals med daglige skridt < hurtigste zombies daglige skridt → inficeret
    const newlyInfected = new Set();
    let fastestZombieDaily = 0;
    permanentZombies.forEach(zid => {
      const d = stepsMap[zid][day - 1];
      if (d > fastestZombieDaily) fastestZombieDaily = d;
    });
    if (fastestZombieDaily > 0) {
      playerIds.forEach(pid => {
        if (permanentZombies.has(pid) || newlyInfected.has(pid)) return;
        if (stepsMap[pid][day - 1] < fastestZombieDaily) newlyInfected.add(pid);
      });
    }
    newlyInfected.forEach(pid => permanentZombies.add(pid));

    sorted.forEach((pid, idx) => {
      dayMap.set(pid, {
        rank: idx + 1,
        status: permanentZombies.has(pid) ? 'zombie' : 'normal',
        cumulative: cumulatives[pid],
        dailySteps: stepsMap[pid][day - 1],
        flipped: newlyInfected.has(pid) ? 1 : 0,
      });
    });
  }

  return byDay;
}

function recomputeDailyStatuses(gameId) {
  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);
  const players = db.prepare('SELECT id FROM players WHERE game_id = ? ORDER BY display_order').all(gameId);
  const allSteps = db.prepare('SELECT player_id, day, step_count FROM steps WHERE game_id = ?').all(gameId);

  const playerIds = players.map(p => p.id);
  const stepsMap = {};
  playerIds.forEach(pid => { stepsMap[pid] = new Array(game.total_days).fill(0); });
  allSteps.forEach(r => { stepsMap[r.player_id][r.day - 1] = r.step_count; });

  const byDay = computeInfectionStatuses(stepsMap, playerIds, game);

  // Check zombie_win: alle spillere zombie ved current_day?
  let allZombie = game.current_day >= game.zombie_start;
  if (allZombie) {
    const dayData = byDay.get(Math.min(game.current_day, game.total_days));
    for (const [, row] of dayData) {
      if (row.status !== 'zombie') { allZombie = false; break; }
    }
  }

  const insert = db.prepare(
    'INSERT INTO daily_status (game_id, player_id, day, cumulative_steps, rank, status, flipped) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM daily_status WHERE game_id = ?').run(gameId);
    for (let day = 1; day <= game.total_days; day++) {
      const dayData = byDay.get(day);
      for (const [pid, row] of dayData) {
        insert.run(gameId, pid, day, row.cumulative, row.rank, row.status, row.flipped);
      }
    }
    if (allZombie && game.status !== 'finished') {
      db.prepare("UPDATE games SET status = 'zombie_win' WHERE id = ?").run(gameId);
    } else if (!allZombie && game.status === 'zombie_win') {
      db.prepare("UPDATE games SET status = 'active' WHERE id = ?").run(gameId);
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

function getLeaderboard(gameId, day) {
  return db.prepare(`
    SELECT
      p.id        AS playerId,
      p.name,
      p.emoji,
      p.color,
      d.rank,
      d.cumulative_steps  AS cumulativeSteps,
      d.status,
      d.flipped,
      s.step_count        AS dayStepCount,
      prev.rank             AS prevRank,
      prev.status           AS prevStatus,
      prev.cumulative_steps AS prevCumulativeSteps,
      p.customization
    FROM players p
    JOIN daily_status d   ON d.player_id = p.id AND d.game_id = ? AND d.day = ?
    JOIN steps s          ON s.player_id = p.id AND s.game_id = ? AND s.day = ?
    LEFT JOIN daily_status prev
                          ON prev.player_id = p.id AND prev.game_id = ? AND prev.day = ?
    WHERE p.game_id = ?
    ORDER BY d.rank
  `).all(gameId, day, gameId, day, gameId, day - 1, gameId);
}

function getResults(gameId) {
  return db.prepare(`
    SELECT
      p.id    AS playerId,
      p.name,
      p.emoji,
      p.color,
      SUM(CASE WHEN d.status = 'normal' THEN 1 ELSE 0 END) AS daysNormal,
      SUM(CASE WHEN d.status = 'zombie' THEN 1 ELSE 0 END) AS daysZombie,
      (SELECT SUM(step_count) FROM steps WHERE player_id = p.id AND game_id = ?) AS totalSteps
    FROM players p
    JOIN daily_status d ON d.player_id = p.id AND d.game_id = ?
    WHERE p.game_id = ? AND d.day BETWEEN 8 AND 14
    GROUP BY p.id
    ORDER BY daysNormal DESC, totalSteps DESC
  `).all(gameId, gameId, gameId);
}

function getPlayerHistory(gameId, playerId) {
  return db.prepare(`
    SELECT d.day, d.cumulative_steps AS cumulativeSteps, d.rank, d.status
    FROM daily_status d
    WHERE d.game_id = ? AND d.player_id = ?
    ORDER BY d.day
  `).all(gameId, playerId);
}

module.exports = { recomputeDailyStatuses, getLeaderboard, getResults, getPlayerHistory, computeInfectionStatuses };
