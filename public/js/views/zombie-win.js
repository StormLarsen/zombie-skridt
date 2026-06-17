async function renderZombieWin(app, gameId) {
  if (typeof setZombieTheme === 'function') setZombieTheme(true);

  const leaderboard = await API.getLeaderboard(gameId).catch(() => null);
  const rows = leaderboard?.rows || [];

  const rowsHtml = rows.map(r => `
    <div class="zw-player-row">
      <span class="zw-player-emoji">${renderCharacterSVG(getCharacterIndex(r.emoji, r.playerId), { zombie: true, ...parseCustomization(r.customization) })}</span>
      <span class="zw-player-name">${r.name.split(' ')[0]}</span>
      <span class="zw-player-steps">${fmt(r.cumulativeSteps)} skridt</span>
    </div>
  `).join('');

  app.innerHTML = `
    <div class="zombie-win-screen">
      <div class="zw-icon">🧟</div>
      <h1 class="zw-title">Zombierne har vundet</h1>
      <p class="zw-sub">Alle ${rows.length || 10} overlevende er inficerede.<br>Ingen undslap hordet.</p>
      <div class="zw-separator">// SPILLET ER SLUT //</div>
      ${rowsHtml ? `<div class="zw-players">${rowsHtml}</div>` : ''}
      <div class="zw-actions">
        <button class="btn btn-primary btn-lg" id="btn-replay-zombie">▶ Prøv igen</button>
        <a href="#/" class="btn btn-ghost">← Tilbage til start</a>
      </div>
    </div>
  `;

  document.getElementById('btn-replay-zombie').addEventListener('click', async () => {
    await API.deleteGame(gameId);
    localStorage.removeItem('lastGameId');
    localStorage.removeItem('lastPlayerId');
    window.location.hash = '#/';
  });
}
