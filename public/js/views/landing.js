async function renderLanding(app) {
  setZombieTheme(false);
  let selectedPov = localStorage.getItem('lastPov') || 'admin';

  app.innerHTML = `
    <div class="landing-hero">
      <h1>Det er begyndt.<br>Gå skridt — eller bliv <span class="zombie-word">zombie</span>.</h1>
      <p>Et 14-dages forløb med konsekvenser. Hold dig foran zombierne — eller bliv smittet. Permanent.</p>
    </div>

    <div class="stats-section">
      <div class="stat-card">
        <div class="stat-number">94%</div>
        <div class="stat-label">Fuldfører hele forløbet</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">2,3×</div>
        <div class="stat-label">Mere aktive end uden konkurrence</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">10.000</div>
        <div class="stat-label">Skridt pr. dag hos top-3</div>
      </div>
    </div>

    <div class="how-it-works">
      <div class="how-step">
        <span class="how-step-icon">🏃</span>
        <span class="how-step-num">1</span>
        <strong>Gå skridt</strong>
        <p>Registrér dine daglige skridt i 14 dage. Jo flere skridt, jo højere på ranglisten.</p>
      </div>
      <span class="how-arrow">→</span>
      <div class="how-step">
        <span class="how-step-icon">☣️</span>
        <span class="how-step-num">2</span>
        <strong>Dag 8: Smitte begynder</strong>
        <p>De 5 med færrest skridt bliver zombier — permanent. Fra dag 9 kan de smitte andre.</p>
      </div>
      <span class="how-arrow">→</span>
      <div class="how-step">
        <span class="how-step-icon">🏆</span>
        <span class="how-step-num">3</span>
        <strong>Overlev og vind</strong>
        <p>Vinderen er den, der forblev normal i flest dage. Inficeres alle? Zombierne har vundet.</p>
      </div>
    </div>

    <div class="card pov-card">
      <h2>Vælg din rolle</h2>
      <div class="pov-toggle">
        <button class="pov-btn ${selectedPov === 'admin' ? 'active' : ''}" data-pov="admin">
          <span class="pov-icon">🎮</span>
          <strong>Admin</strong>
          <small>Se hele forløbet udefra</small>
        </button>
        <button class="pov-btn ${selectedPov === 'player' ? 'active' : ''}" data-pov="player">
          <span class="pov-icon">🏃</span>
          <strong>Spiller</strong>
          <small>Deltag som wild card</small>
        </button>
      </div>
    </div>

    <div class="landing-cta">
      <button class="btn btn-primary" id="btn-start">
        ▶&nbsp;&nbsp;Start simulation
      </button>
      <span id="btn-continue" class="continue-link" style="display:none">
        ↩ Fortsæt sidste spil
      </span>
      <p style="font-size:.78rem;color:var(--muted);margin-top:.25rem;">
        10 spillere · 14 dage · deterministisk simulation
      </p>
    </div>
  `;

  app.querySelectorAll('.pov-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedPov = btn.dataset.pov;
      localStorage.setItem('lastPov', selectedPov);
      app.querySelectorAll('.pov-btn').forEach(b => b.classList.toggle('active', b.dataset.pov === selectedPov));
    });
  });

  const lastId = localStorage.getItem('lastGameId');
  const lastPlayerId = localStorage.getItem('lastPlayerId');
  if (lastId) {
    const cont = app.querySelector('#btn-continue');
    cont.style.display = 'inline';
    cont.addEventListener('click', async () => {
      const game = await API.getGame(lastId).catch(() => null);
      const currentDay = game?.currentDay || 1;
      if (selectedPov === 'player' && lastPlayerId) {
        window.location.hash = `#/game/${lastId}/player/${lastPlayerId}/day/${currentDay}`;
      } else if (selectedPov === 'player') {
        window.location.hash = `#/game/${lastId}/select-player`;
      } else {
        window.location.hash = `#/game/${lastId}/day/${currentDay}`;
      }
    });
  }

  app.querySelector('#btn-start').addEventListener('click', async () => {
    const btn = app.querySelector('#btn-start');
    btn.disabled = true;
    btn.textContent = 'Starter…';
    try {
      const { gameId } = await API.createGame();
      localStorage.setItem('lastGameId', gameId);
      localStorage.removeItem('lastPlayerId');
      if (selectedPov === 'player') {
        window.location.hash = `#/game/${gameId}/select-player`;
      } else {
        window.location.hash = `#/game/${gameId}/day/1`;
      }
    } catch (e) {
      btn.disabled = false;
      btn.textContent = '▶  Start simulation';
      alert('Fejl ved opstart: ' + e.message);
    }
  });
}
