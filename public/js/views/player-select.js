// CURATED_EMOJIS er defineret i characters.js — emoji-valget bestemmer også figuren på kortet

async function renderPlayerSelect(app, gameId) {
  setZombieTheme(false);
  app.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Henter spillere…</p></div>`;

  let data;
  try {
    data = await API.getPlayers(gameId);
  } catch (e) {
    app.innerHTML = `<div class="error-state"><p>⚠ Kunne ikke hente spillere</p></div>`;
    return;
  }

  function renderGrid() {
    const playerCards = data.players.map(p => `
      <button class="player-card" data-id="${p.id}" data-name="${p.name}" data-emoji="${p.emoji}">
        <span class="player-card-emoji">${p.emoji}</span>
        <span class="player-card-name">${p.name.split(' ')[0]}</span>
        <span class="player-card-full">${p.name}</span>
      </button>
    `).join('');

    app.innerHTML = `
      <div class="lb-header">
        <h2>Vælg din spiller</h2>
        <p>Du er et wild card — du indtaster selv dine skridt hver dag. De andre 9 spillere kører på simulerede data.</p>
      </div>
      <div class="player-grid">${playerCards}</div>
      <div style="text-align:center;margin-top:1rem">
        <a href="#/" class="btn btn-ghost btn-sm">← Tilbage</a>
      </div>
    `;

    app.querySelectorAll('.player-card').forEach(card => {
      const player = data.players.find(p => String(p.id) === card.dataset.id);
      card.addEventListener('click', () => showProfileEditor(player.id, player.name, player.emoji, player.customization || '{}'));
    });
  }

  function showProfileEditor(playerId, fullName, currentEmoji, currentCustomJson) {
    const firstName = fullName.split(' ')[0];
    let selectedEmoji = currentEmoji;
    let customization = {};
    try { customization = JSON.parse(currentCustomJson || '{}'); } catch (_) {}

    const emojiButtons = CURATED_EMOJIS.map(e => `
      <button class="pe-emoji-btn ${e === selectedEmoji ? 'selected' : ''}" data-emoji="${e}">${e}</button>
    `).join('');

    app.innerHTML = `
      <div class="lb-header">
        <h2>Tilpas din spiller</h2>
        <p>Vælg dit navn og din emoji — dette er hvad holdet ser.</p>
      </div>
      <div class="profile-editor">
        <div class="pe-header">
          <span class="pe-emoji-preview" id="pe-emoji-display">${currentEmoji}</span>
          <div>
            <div class="pe-title">Din spiller</div>
            <span class="pe-name-preview" id="pe-name-preview">${firstName}</span>
          </div>
        </div>

        <div class="pe-field">
          <label class="pe-label">Navn (1–20 tegn)</label>
          <input type="text" id="pe-name" class="pe-name-input"
                 value="${firstName}" maxlength="20" placeholder="Dit navn…" />
          <p id="pe-name-error" class="pe-error" style="display:none"></p>
        </div>

        <div class="pe-field">
          <label class="pe-label">Vælg emoji</label>
          <div class="pe-emoji-grid" id="pe-emoji-grid">${emojiButtons}</div>
        </div>

        <div class="pe-field">
          <label class="pe-label">Hudfarve</label>
          <div class="pe-swatches" id="pe-skin-swatches">
            ${SKIN_TONES.map(t => `
              <button class="pe-swatch ${customization.skin === t.id ? 'selected' : ''}"
                      data-type="skin" data-id="${t.id}"
                      style="background:${t.skin}" title="${t.id}"></button>
            `).join('')}
          </div>
        </div>

        <div class="pe-field">
          <label class="pe-label">Tøjfarve</label>
          <div class="pe-swatches" id="pe-jacket-swatches">
            ${JACKET_COLORS.map(t => `
              <button class="pe-swatch ${customization.jacket === t.id ? 'selected' : ''}"
                      data-type="jacket" data-id="${t.id}"
                      style="background:${t.color}" title="${t.id}"></button>
            `).join('')}
          </div>
        </div>

        <div class="pe-field">
          <label class="pe-label">Hårfarve</label>
          <div class="pe-swatches" id="pe-hair-swatches">
            ${HAIR_COLORS.map(t => `
              <button class="pe-swatch ${customization.hair === t.id ? 'selected' : ''}"
                      data-type="hair" data-id="${t.id}"
                      style="background:${t.color}" title="${t.id}"></button>
            `).join('')}
          </div>
        </div>

        <div class="pe-field">
          <label class="pe-label">Din figur på kortet</label>
          <div class="pe-char-row">
            <div class="pe-char">
              <div class="pe-char-svg" id="pe-char-normal"></div>
              <span class="pe-char-label">Overlever</span>
            </div>
            <div class="pe-char pe-char--zombie">
              <div class="pe-char-svg" id="pe-char-zombie"></div>
              <span class="pe-char-label">Hvis du inficeres…</span>
            </div>
          </div>
        </div>

        <div class="pe-actions">
          <button class="btn btn-ghost btn-sm" id="pe-cancel">← Tilbage</button>
          <button class="btn btn-primary" id="pe-confirm">Vælg og start →</button>
        </div>
      </div>
    `;

    const nameInput = app.querySelector('#pe-name');
    const namePreview = app.querySelector('#pe-name-preview');
    const emojiDisplay = app.querySelector('#pe-emoji-display');
    const nameError = app.querySelector('#pe-name-error');

    const charNormal = app.querySelector('#pe-char-normal');
    const charZombie = app.querySelector('#pe-char-zombie');
    function updateCharPreview() {
      const idx = getCharacterIndex(selectedEmoji, playerId);
      const customOpts = parseCustomization(customization);
      charNormal.innerHTML = renderCharacterSVG(idx, customOpts);
      charZombie.innerHTML = renderCharacterSVG(idx, { zombie: true, ...customOpts });
    }
    updateCharPreview();

    nameInput.focus();
    nameInput.addEventListener('input', () => {
      namePreview.textContent = nameInput.value || firstName;
    });

    app.querySelectorAll('.pe-emoji-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        app.querySelectorAll('.pe-emoji-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedEmoji = btn.dataset.emoji;
        emojiDisplay.textContent = selectedEmoji;
        updateCharPreview();
      });
    });

    app.querySelectorAll('.pe-swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        customization[type] = btn.dataset.id;
        app.querySelectorAll(`.pe-swatch[data-type="${type}"]`).forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        updateCharPreview();
      });
    });

    app.querySelector('#pe-cancel').addEventListener('click', renderGrid);

    app.querySelector('#pe-confirm').addEventListener('click', async () => {
      const name = nameInput.value.trim();
      if (!name || name.length < 1 || name.length > 20) {
        nameError.textContent = 'Navn skal være 1–20 tegn';
        nameError.style.display = 'block';
        nameInput.focus();
        return;
      }
      nameError.style.display = 'none';

      const confirmBtn = app.querySelector('#pe-confirm');
      confirmBtn.disabled = true;
      confirmBtn.textContent = '…';

      await API.makeWildcard(gameId, playerId);
      const result = await API.updateProfile(gameId, playerId, { name, emoji: selectedEmoji, customization });

      if (result.error) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Vælg og start →';
        nameError.textContent = result.error;
        nameError.style.display = 'block';
        return;
      }

      localStorage.setItem('lastPlayerId', playerId);
      window.location.hash = `#/game/${gameId}/player/${playerId}/day/1`;
    });
  }

  renderGrid();
}
