function sparklineSVG(history) {
  if (!history || history.length === 0) return '';
  const ranks = history.map(h => h.rank);
  const W = 60, H = 24, maxRank = 10;
  const pts = ranks.map((r, i) => {
    const x = (i / (ranks.length - 1)) * W;
    const y = ((r - 1) / (maxRank - 1)) * H;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return `<svg class="sparkline" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  </svg>`;
}

async function renderResults(app, gameId, playerId) {
  setZombieTheme(false);
  app.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Beregner slutresultat…</p></div>`;

  let data, game;
  try {
    [data, game] = await Promise.all([API.getResults(gameId), API.getGame(gameId)]);
  } catch (e) {
    app.innerHTML = `<div class="error-state"><p>⚠ Kunne ikke hente resultater</p></div>`;
    return;
  }

  if (game.status === 'zombie_win') {
    window.location.hash = `#/game/${gameId}/zombie-win`;
    return;
  }

  const results = data.results;
  const winner = results[0];
  const isPlayerPov = !!playerId;

  const historyData = {};
  await Promise.all(results.map(async r => {
    const h = await API.getHistory(gameId, r.playerId);
    historyData[r.playerId] = h.history;
  }));

  const survivors = results.filter(r => r.daysNormal >= r.daysZombie);
  const zombies   = results.filter(r => r.daysNormal <  r.daysZombie);

  function resultRow(r, section) {
    const isMe = isPlayerPov && String(r.playerId) === String(playerId);
    const hist = historyData[r.playerId] || [];
    const pct = Math.round((r.daysNormal / 7) * 100);
    const zombiePct = Math.round((r.daysZombie / 7) * 100);
    const barPct = section === 'survivors' ? pct : zombiePct;
    const spark = sparklineSVG(hist);
    const days = section === 'survivors'
      ? `${r.daysNormal}/7 dage normal`
      : `${r.daysZombie}/7 dage zombie`;
    return `
      <div class="result-row ${isMe ? 'result-row--me' : ''}">
        <span style="font-size:1.3rem">${r.emoji}</span>
        <div class="result-row-info">
          <div class="result-row-name">
            ${r.name.split(' ')[0]}
            ${isMe ? `<span class="du-badge">Dig</span>` : ''}
          </div>
          <div class="result-row-days">${days}</div>
        </div>
        <div class="days-bar-wrap">
          <div class="days-bar-fill" style="width:${barPct}%"></div>
        </div>
        <div style="color:var(--muted);font-size:.7rem">${spark}</div>
      </div>
    `;
  }

  const myResult = isPlayerPov ? results.find(r => String(r.playerId) === String(playerId)) : null;
  const myBanner = myResult ? `
    <div class="my-result-banner ${myResult.daysNormal >= myResult.daysZombie ? 'normal' : 'zombie'}">
      <span style="font-size:1.5rem">${myResult.emoji}</span>
      <div>
        <strong>Din slutplacering</strong>
        <div>${myResult.daysNormal >= myResult.daysZombie
          ? `Du overlevede som normal i ${myResult.daysNormal}/7 dage 🎉`
          : `Du var zombie i ${myResult.daysZombie}/7 dage 🧟`
        }</div>
      </div>
    </div>
  ` : '';

  const backHref = isPlayerPov
    ? `#/game/${gameId}/player/${playerId}/day/8`
    : `#/game/${gameId}/day/8`;

  app.innerHTML = `
    <div class="results-header">
      <h2>🏁 Slutresultat</h2>
      <p>14 dage er gået. Her er den endelige rangliste.</p>
    </div>

    ${myBanner}

    <div class="winner-card">
      <div class="winner-crown">👑</div>
      <h3>${winner.emoji} ${winner.name.split(' ')[0]}</h3>
      <p>${winner.name}</p>
      <div class="winner-days">Vinder — ${winner.daysNormal} af 7 dage som normal</div>
    </div>

    <div class="results-grid">
      <div class="results-section survivors">
        <h3>🏃 De overlevende</h3>
        ${survivors.map(r => resultRow(r, 'survivors')).join('') || '<p style="font-size:.85rem;color:var(--muted)">Ingen</p>'}
      </div>
      <div class="results-section zombies">
        <h3>🧟 Zombierne</h3>
        ${zombies.map(r => resultRow(r, 'zombies')).join('') || '<p style="font-size:.85rem;color:var(--muted)">Ingen</p>'}
      </div>
    </div>

    <p class="results-tiebreak">Ved lighed i dage: flest skridt i alt vinder</p>

    <div class="results-cta">
      <button class="btn btn-primary" id="btn-replay">▶ Spil igen</button>
      <a href="${backHref}" class="btn btn-ghost">← Se Zombie-fasen</a>
    </div>
  `;

  app.querySelector('#btn-replay').addEventListener('click', async () => {
    await API.deleteGame(gameId);
    localStorage.removeItem('lastGameId');
    localStorage.removeItem('lastPlayerId');
    window.location.hash = '#/';
  });
}
