const mulberry32 = require('./prng');

const ROSTER = [
  { name: 'Frederik Christensen', archetype: 'apex',           emoji: '⚡', color: '#1F4FA0' },
  { name: 'Caroline Hansen',      archetype: 'strong_steady',  emoji: '💪', color: '#2E7D9B' },
  { name: 'Mikkel Jensen',        archetype: 'steady_mid',     emoji: '🎯', color: '#3A7D44' },
  { name: 'Sofie Nielsen',        archetype: 'fader',          emoji: '🌅', color: '#8B6914' },
  { name: 'Emma Pedersen',        archetype: 'chaotic_bubble', emoji: '🎲', color: '#7B3FAB' },
  { name: 'Oliver Madsen',        archetype: 'bubble_mid',     emoji: '🔄', color: '#C0600A' },
  { name: 'Ida Rasmussen',        archetype: 'late_surger',    emoji: '🚀', color: '#0D7377' },
  { name: 'Lars Andersen',        archetype: 'slow_riser',     emoji: '📈', color: '#5C6BC0' },
  { name: 'Anna Moller',          archetype: 'one_hit_zombie', emoji: '💀', color: '#8D6E63' },
  { name: 'Jonas Sorensen',       archetype: 'floor',          emoji: '🐢', color: '#757575' },
];

const ARCHETYPES = {
  apex:           { base: 15500, noise: 1000, trend:    0 },
  strong_steady:  { base: 13500, noise: 1200, trend:    0 },
  steady_mid:     { base: 11500, noise:  600, trend:    0 },
  fader:          { base: 12500, noise: 1500, trend: -650 },
  chaotic_bubble: { base: 10200, noise: 3800, trend:    0 },
  bubble_mid:     { base: 10000, noise: 1800, trend:    0 },
  late_surger:    { base:  6800, noise:  900, trend:    0, surgeFromDay: 8, surgeBoost: 5500 },
  slow_riser:     { base:  8200, noise:  700, trend:  450 },
  one_hit_zombie: { base:  7200, noise:  900, trend:    0, spikeDay: 11, spikeBoost: 7000 },
  floor:          { base:  5500, noise:  800, trend:    0 },
};

function generateSteps(archetype, rng) {
  const a = ARCHETYPES[archetype];
  const steps = [];
  for (let day = 1; day <= 14; day++) {
    let v = a.base
      + (a.trend || 0) * (day - 1)
      + (rng() * 2 - 1) * a.noise;
    if (a.surgeFromDay && day >= a.surgeFromDay) v += a.surgeBoost;
    if (a.spikeDay && day === a.spikeDay) v += a.spikeBoost;
    steps.push(Math.max(500, Math.round(v)));
  }
  return steps;
}

function countDramaticSpreadDays(playerData) {
  const ZSTART = 8;
  const TOP_N = 5;
  const n = playerData.length;

  const cumulatives = new Array(n).fill(0);
  for (let d = 1; d <= 8; d++) {
    playerData.forEach((p, i) => { cumulatives[i] += p.steps[d - 1]; });
  }

  const ranked8 = playerData
    .map((_, i) => i)
    .sort((a, b) => cumulatives[b] - cumulatives[a]);
  const permanentZombies = new Set(ranked8.slice(TOP_N));

  let spreadDays = 0;
  for (let day = 9; day <= 14; day++) {
    playerData.forEach((p, i) => { cumulatives[i] += p.steps[day - 1]; });

    let fastest = -1;
    permanentZombies.forEach(i => {
      const s = playerData[i].steps[day - 1];
      if (s > fastest) fastest = s;
    });

    let infected = 0;
    playerData.forEach((p, i) => {
      if (!permanentZombies.has(i) && p.steps[day - 1] < fastest) {
        permanentZombies.add(i);
        infected++;
      }
    });
    if (infected > 0) spreadDays++;
  }
  return spreadDays;
}

function buildSimulation(seed = 42424242) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const rng = mulberry32(seed + attempt * 997);
    const playerData = ROSTER.map(p => ({
      ...p,
      steps: generateSteps(p.archetype, rng),
    }));
    if (countDramaticSpreadDays(playerData) >= 2) {
      return { playerData, seedUsed: seed + attempt * 997 };
    }
  }
  throw new Error('Drama check failed after 20 attempts');
}

module.exports = { buildSimulation, ROSTER };
