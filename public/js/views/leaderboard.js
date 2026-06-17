function trendArrow(rank, prevRank) {
  if (!prevRank) return { text: '—', cls: '' };
  if (rank < prevRank) return { text: '▲', cls: 'up' };
  if (rank > prevRank) return { text: '▼', cls: 'down' };
  return { text: '—', cls: '' };
}

function statusPill(status, flipped) {
  if (flipped && status === 'zombie') return `<span class="pill pill--flip">🧟 INFICERET I DAG</span>`;
  if (status === 'normal')  return `<span class="pill pill--normal">✓ NORMAL</span>`;
  if (status === 'zombie')  return `<span class="pill pill--zombie">🧟 ZOMBIE</span>`;
  return `<span class="pill pill--pending">— OPTAKT</span>`;
}

function lbDisplayEmoji(row, isZombiePhase) {
  return (isZombiePhase && row.status === 'zombie') ? '🧟' : row.emoji;
}

function lbInfectionRiskText(row, rows, isZombiePhase) {
  if (!isZombiePhase) return '';
  const zombieRows = rows.filter(r => r.status === 'zombie');
  const normalRows = rows.filter(r => r.status === 'normal');

  if (row.status === 'zombie') {
    if (normalRows.length === 0) return '';
    const target = normalRows.reduce((min, r) => r.cumulativeSteps < min.cumulativeSteps ? r : min);
    const gap = target.cumulativeSteps - row.cumulativeSteps;
    if (gap > 0) return `<div class="steps-safety zombie">⚠ ${fmt(gap)} skridt fra ${target.name.split(' ')[0]}</div>`;
    return `<div class="steps-safety zombie">🧟 Overtager ${target.name.split(' ')[0]} i dag!</div>`;
  }

  if (zombieRows.length === 0) return '';
  const threat = zombieRows.reduce((max, r) => r.cumulativeSteps > max.cumulativeSteps ? r : max);
  const gap = row.cumulativeSteps - threat.cumulativeSteps;
  if (gap > 0) return `<div class="steps-safety safe">+${fmt(gap)} foran nærmeste zombie</div>`;
  return `<div class="steps-safety zombie">⚠ Zombie er ${fmt(-gap)} foran dig!</div>`;
}

async function renderLeaderboard(app, gameId, requestedDay) {
  app.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Henter missionsstatus…</p></div>`;

  let game, lbData;
  try {
    [game, lbData] = await Promise.all([
      API.getGame(gameId),
      API.getLeaderboard(gameId, requestedDay),
    ]);
  } catch (e) {
    app.innerHTML = `<div class="error-state"><p>⚠ Kunne ikke hente data</p><button class="btn btn-ghost btn-sm" onclick="window.location.hash='#/'">Tilbage</button></div>`;
    return;
  }

  if (game.status === 'zombie_win') {
    window.location.hash = `#/game/${gameId}/zombie-win`;
    return;
  }

  const day = lbData.day;
  const currentDay = lbData.currentDay;
  const ZOMBIE_START = 8;
  const isZombiePhase = day >= ZOMBIE_START;
  const event = lbData.event || null;
  const hordePos = lbData.hordePos ?? (day * 75000);

  setZombieTheme(isZombiePhase);

  const phaseBanner = isZombiePhase
    ? `<div class="phase-banner active">🧟 ZOMBIE-FASEN AKTIV — DAG ${ZOMBIE_START}–${game.totalDays}</div>`
    : `<div class="phase-banner pending">🏃 OPTAKTSFASEN — DAG 1–${ZOMBIE_START - 1} · INGEN ZOMBIER ENDNU</div>`;

  const dayPills = Array.from({ length: game.totalDays }, (_, i) => {
    const d = i + 1;
    const isFuture = d > currentDay;
    const isActive = d === day;
    const isZombie = d >= ZOMBIE_START;
    let cls = 'day-pill';
    if (isActive) cls += ' active';
    if (isZombie && !isActive) cls += ' zombie-phase';
    if (isFuture) cls += ' future';
    return `<button class="${cls}" data-day="${d}" ${isFuture ? 'disabled' : ''}>${d}</button>`;
  }).join('');

  const rows = lbData.rows.map(r => {
    const trend = trendArrow(r.rank, r.prevRank);
    let rowCls = 'lb-row';
    if (isZombiePhase) {
      if (r.flipped) rowCls += ' is-flipped';
      else if (r.status === 'normal') rowCls += ' is-normal';
      else if (r.status === 'zombie') rowCls += ' is-zombie';
    }
    const rankBadgeCls = `rank-badge${r.rank <= 3 ? ` rank-${r.rank}` : ''}`;
    const badges = getMilestoneBadges(r.cumulativeSteps);
    const riskText = lbInfectionRiskText(r, lbData.rows, isZombiePhase);
    return `
      <div class="${rowCls}">
        <div class="${rankBadgeCls}">${r.rank}</div>
        <div class="lb-player">
          <div class="lb-player-name">
            <span class="lb-player-emoji">${lbDisplayEmoji(r, isZombiePhase)}</span>
            ${r.name.split(' ')[0]}
            ${badges}
          </div>
        </div>
        <div class="lb-steps">
          <div class="lb-steps-total">${fmt(r.cumulativeSteps)}</div>
          <div class="lb-steps-today">+${fmt(r.dayStepCount)} i dag</div>
          ${riskText}
        </div>
        <div class="lb-status">${statusPill(r.status, r.flipped)}</div>
        <div class="lb-trend ${trend.cls}">${trend.text}</div>
      </div>
    `;
  }).join('');

  const isLast = currentDay >= game.totalDays;
  const navRight = isLast
    ? `<a href="#/game/${gameId}/results" class="btn btn-primary btn-sm">Se slutresultat 🏆</a>`
    : `<button class="btn btn-primary btn-sm" id="btn-next">Næste dag →</button>`;

  app.innerHTML = `
    ${renderGameScene(lbData.teamTotal || 0, lbData.teamTotalToday || 0, day, hordePos, isZombiePhase, lbData.rows, event)}

    <div class="lb-section-header">
      <span class="lb-section-title">// HOLDSTATUS — DAG ${day}</span>
      <span class="lb-section-sub">10 overlevende · ${game.totalDays} dage i alt</span>
    </div>

    ${phaseBanner}
    <div class="day-picker">${dayPills}</div>
    <div class="leaderboard">${rows}</div>

    <div class="lb-nav">
      <button class="btn btn-ghost btn-sm" id="btn-prev" ${day <= 1 ? 'disabled' : ''}>← Forrige dag</button>
      <div class="lb-nav-center">
        <span style="font-family:var(--font-mono);font-size:.78rem;color:var(--muted)">DAG ${day} / ${game.totalDays}</span>
      </div>
      ${navRight}
    </div>
  `;

  app.querySelectorAll('.day-pill[data-day]').forEach(btn => {
    btn.addEventListener('click', () => {
      window.location.hash = `#/game/${gameId}/day/${btn.dataset.day}`;
    });
  });

  const btnPrev = app.querySelector('#btn-prev');
  if (btnPrev) btnPrev.addEventListener('click', () => {
    window.location.hash = `#/game/${gameId}/day/${day - 1}`;
  });

  const btnNext = app.querySelector('#btn-next');
  if (btnNext) btnNext.addEventListener('click', async () => {
    btnNext.disabled = true;
    btnNext.textContent = '…';
    const result = await API.advanceDay(gameId);
    window.location.hash = `#/game/${gameId}/day/${result.currentDay}`;
  });
}
