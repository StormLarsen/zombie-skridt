let _deadlineInterval = null;

function getDeadlineToday() {
  const now = new Date();
  const deadline = new Date(now);
  // 10:00 AM local time today
  deadline.setHours(10, 0, 0, 0);
  return deadline;
}

function renderDeadlineBanner(day) {
  if (day <= 1) return ''; // Dag 1 har ingen deadline

  const deadline = getDeadlineToday();
  const now = new Date();
  const msLeft = deadline - now;

  if (msLeft <= 0) {
    return `<div class="deadline-countdown expired" id="deadline-timer">
      🔒 Fristen er overskredet (kl. 10:00) — du kan stadig indsende
    </div>`;
  }

  if (msLeft < 24 * 3600 * 1000) {
    const h = Math.floor(msLeft / 3600000);
    const m = Math.floor((msLeft % 3600000) / 60000);
    const s = Math.floor((msLeft % 60000) / 1000);
    return `<div class="deadline-countdown" id="deadline-timer">
      ⏱ Frist om ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}
    </div>`;
  }

  return '';
}

function startDeadlineCountdown(day) {
  if (_deadlineInterval) clearInterval(_deadlineInterval);
  if (day <= 1) return;

  _deadlineInterval = setInterval(() => {
    const el = document.getElementById('deadline-timer');
    if (!el) { clearInterval(_deadlineInterval); return; }
    const deadline = getDeadlineToday();
    const remaining = deadline - new Date();
    if (remaining <= 0) {
      el.className = 'deadline-countdown expired';
      el.textContent = '🔒 Fristen er overskredet (kl. 10:00) — du kan stadig indsende';
      clearInterval(_deadlineInterval);
      return;
    }
    const h = Math.floor(remaining / 3600000);
    const m = Math.floor((remaining % 3600000) / 60000);
    const s = Math.floor((remaining % 60000) / 1000);
    el.textContent = `⏱ Frist om ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }, 1000);
}

function displayEmoji(row, isZombiePhase) {
  return (isZombiePhase && row.status === 'zombie') ? '🧟' : row.emoji;
}

function getInfectionRiskText(row, rows, isZombiePhase) {
  if (!isZombiePhase) return '';

  const zombieRows = rows.filter(r => r.status === 'zombie');
  const normalRows = rows.filter(r => r.status === 'normal');

  if (row.status === 'zombie') {
    if (normalRows.length === 0) return '';
    // Nærmeste mål: normal med færrest kumulative skridt
    const target = normalRows.reduce((min, r) => r.cumulativeSteps < min.cumulativeSteps ? r : min);
    const gap = target.cumulativeSteps - row.cumulativeSteps;
    if (gap > 0) {
      return `<div class="steps-safety zombie">⚠ ${fmt(gap)} skridt fra at inficere ${target.name.split(' ')[0]}</div>`;
    }
    return `<div class="steps-safety zombie">🧟 Overtager ${target.name.split(' ')[0]} i dag!</div>`;
  }

  // Normal: vis nærmeste zombie (flest kumulative skridt)
  if (zombieRows.length === 0) return '';
  const threat = zombieRows.reduce((max, r) => r.cumulativeSteps > max.cumulativeSteps ? r : max);
  const gap = row.cumulativeSteps - threat.cumulativeSteps;
  if (gap > 0) {
    return `<div class="steps-safety safe">+${fmt(gap)} foran nærmeste zombie</div>`;
  }
  return `<div class="steps-safety zombie">⚠ Zombie er ${fmt(-gap)} foran dig!</div>`;
}

function getFocusTargetId(rows, playerId, isZombiePhase) {
  if (!isZombiePhase) return null;
  const myRow = rows.find(r => String(r.playerId) === String(playerId));
  if (!myRow) return null;
  const zombieRows = rows.filter(r => r.status === 'zombie');
  const normalRows = rows.filter(r => r.status === 'normal');
  if (myRow.status === 'zombie') {
    if (normalRows.length === 0) return null;
    return normalRows.reduce((min, r) => r.cumulativeSteps < min.cumulativeSteps ? r : min).playerId;
  } else {
    if (zombieRows.length === 0) return null;
    return zombieRows.reduce((max, r) => r.cumulativeSteps > max.cumulativeSteps ? r : max).playerId;
  }
}

function getFocusNote(rows, playerId, isZombiePhase) {
  if (!isZombiePhase) return '';
  const myRow = rows.find(r => String(r.playerId) === String(playerId));
  if (!myRow) return '';
  const zombieCount = rows.filter(r => r.status === 'zombie').length;
  const normalCount = rows.filter(r => r.status === 'normal').length;
  if (myRow.status === 'zombie' && normalCount === 0) {
    return `<div class="focus-note">🧟 Alle spillere er zombier</div>`;
  }
  if (myRow.status === 'normal' && zombieCount === 0) {
    return `<div class="focus-note">✓ Ingen zombier endnu — viser kun dig</div>`;
  }
  return '';
}

async function renderPlayerDay(app, gameId, playerId, requestedDay) {
  if (_deadlineInterval) { clearInterval(_deadlineInterval); _deadlineInterval = null; }
  app.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Henter missionsbriefing…</p></div>`;

  let game, lbData;
  try {
    [game, lbData] = await Promise.all([
      API.getGame(gameId),
      API.getLeaderboard(gameId, requestedDay),
    ]);
  } catch (e) {
    app.innerHTML = `<div class="error-state"><p>⚠ Kunne ikke hente data</p></div>`;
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
  setZombieTheme(isZombiePhase);

  const event = lbData.event || null;
  const hordePos = lbData.hordePos ?? (day * 75000);

  const myRow = lbData.rows.find(r => String(r.playerId) === String(playerId));
  if (!myRow) {
    app.innerHTML = `<div class="error-state"><p>⚠ Spiller ikke fundet</p><a href="#/" class="btn btn-ghost btn-sm">Tilbage</a></div>`;
    return;
  }

  const myStatus = isZombiePhase ? myRow.status : 'pending';
  const isZombie = myStatus === 'zombie';

  const submittedKey = `submitted_${gameId}_${playerId}_${day}`;
  const alreadySubmitted = sessionStorage.getItem(submittedKey) === '1';

  const focusModeKey = `focusMode_${gameId}`;
  const focusMode = localStorage.getItem(focusModeKey) === '1';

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

  function buildRows(rowsToShow, focusTargetId) {
    return rowsToShow.map(r => {
      const isMe = String(r.playerId) === String(playerId);
      const isFocusTarget = focusTargetId != null && String(r.playerId) === String(focusTargetId);
      const trend = trendArrow(r.rank, r.prevRank);
      let rowCls = 'lb-row';
      if (isMe) rowCls += ' lb-row--me';
      if (isFocusTarget) rowCls += ' lb-row--focus-target';
      if (isZombiePhase) {
        if (r.flipped) rowCls += ' is-flipped';
        else if (r.status === 'normal') rowCls += ' is-normal';
        else if (r.status === 'zombie') rowCls += ' is-zombie';
      }
      const rankBadgeCls = `rank-badge${r.rank <= 3 ? ` rank-${r.rank}` : ''}`;
      const badges = getMilestoneBadges(r.cumulativeSteps);
      const riskText = getInfectionRiskText(r, lbData.rows, isZombiePhase);
      return `
        <div class="${rowCls}" data-pid="${r.playerId}">
          <div class="${rankBadgeCls}">${r.rank}</div>
          <div class="lb-player">
            <div class="lb-player-name">
              <span class="lb-player-emoji">${displayEmoji(r, isZombiePhase)}</span>
              ${r.name.split(' ')[0]}
              ${isMe ? `<span class="du-badge">Dig</span>` : ''}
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
  }

  const focusTargetId = getFocusTargetId(lbData.rows, playerId, isZombiePhase);
  const focusNote = focusMode ? getFocusNote(lbData.rows, playerId, isZombiePhase) : '';
  const rows = buildRows(lbData.rows, focusTargetId);

  const isLast = currentDay >= game.totalDays;
  const navRight = isLast
    ? `<a href="#/game/${gameId}/player/${playerId}/results" class="btn btn-primary btn-sm">Se slutresultat 🏆</a>`
    : `<button class="btn btn-primary btn-sm" id="btn-next">Næste dag →</button>`;

  const phaseBanner = isZombiePhase
    ? `<div class="phase-banner active">🧟 ZOMBIE-FASEN AKTIV — DAG ${ZOMBIE_START}–${game.totalDays}</div>`
    : `<div class="phase-banner pending">🏃 OPTAKTSFASEN — DAG 1–${ZOMBIE_START - 1} · INGEN ZOMBIER ENDNU</div>`;

  const dayPills = Array.from({ length: game.totalDays }, (_, i) => {
    const d = i + 1;
    const isFuture = d > currentDay;
    const isActive = d === day;
    const isZombieDay = d >= ZOMBIE_START;
    let cls = 'day-pill';
    if (isActive) cls += ' active';
    if (isZombieDay && !isActive) cls += ' zombie-phase';
    if (isFuture) cls += ' future';
    return `<button class="${cls}" data-day="${d}" ${isFuture ? 'disabled' : ''}>${d}</button>`;
  }).join('');

  // Personal status banner
  const personalStatusHtml = isZombiePhase ? (
    myRow.flipped && myStatus === 'zombie'
      ? `<div class="personal-status flipped">
          <span class="ps-icon">🧟</span>
          <div><strong>DU ER INFICERET I DAG!</strong><div class="ps-sub">Du er nu permanent zombie — men du kan stadig sprede infektionen til de normale!</div></div>
        </div>`
      : isZombie
      ? `<div class="personal-status infected">
          <span class="ps-icon">🧟</span>
          <div>
            <strong>DU ER INFICERET</strong>
            <div class="ps-sub">Den hurtigste zombie sætter smitte-grænsen — normals med færre daglige skridt inficeres!</div>
          </div>
        </div>`
      : `<div class="personal-status safe">
          <span class="ps-icon">✓</span>
          <div><strong>DU ER NORMAL — Plads ${myRow.rank}</strong><div class="ps-sub">Gå flere daglige skridt end den hurtigste zombie — ellers inficeres du!</div></div>
        </div>`
  ) : `<div class="personal-status pending">
    <span class="ps-icon">🏃</span>
    <div><strong>OPTAKTSFASEN — Plads ${myRow.rank}</strong><div class="ps-sub">Ingen zombier endnu. Byg din buffer nu.</div></div>
  </div>`;

  const missionCompleteHtml = alreadySubmitted ? `
    <div class="mission-complete">
      <div class="mc-icon">✓</div>
      <div class="mc-title">MISSIONRAPPORT INDSENDT</div>
      <div class="mc-steps">${fmt(myRow.dayStepCount)} skridt registreret</div>
      <div class="mc-sub">Dag ${day} / ${game.totalDays}</div>
    </div>
  ` : '';

  const deadlineBanner = renderDeadlineBanner(day);

  const inputHtml = alreadySubmitted
    ? `<div class="mission-report-submitted">
        <div class="step-input-label">Dine skridt — Dag ${day}</div>
        <div class="step-input-value">${fmt(myRow.dayStepCount)}</div>
        <div class="step-input-sub">skridt registreret ✓</div>
      </div>`
    : `<div class="mission-report-form">
        <div class="step-input-label">// RAPPORTÉR DIN INDSATS — DAG ${day}</div>
        ${deadlineBanner}
        <div class="step-form-row">
          <div style="flex:1">
            <input id="step-input" type="number" min="0" max="100000"
              placeholder="Antal skridt…" class="step-number-input" autofocus />
            <div class="step-input-sub">Indtast dine skridt for i dag</div>
          </div>
          <button class="btn btn-primary" id="btn-submit">Indsend ›</button>
        </div>
        <p id="step-error" class="step-error" style="display:none">Indtast venligst et gyldigt antal skridt (0–100.000)</p>
      </div>`;

  // Bestem om animationen skal spille denne indlæsning
  const animKey     = `anim_seen_${gameId}_${playerId}`;
  const lastSeen    = parseInt(localStorage.getItem(animKey) || '0', 10);
  const animDay     = game.currentDay - 1;
  const willAnimate = animDay >= 1 && animDay > lastSeen && requestedDay === game.currentDay;

  // Kortet viser gårsdagens positioner når spilleren allerede har indsendt skridt —
  // nye positioner afsløres kun via animationen næste dag.
  // Når animationen ER ved at spille: vis nyligt inficerede som mennesker (prevStatus)
  // så animationen korrekt kan transformere dem til zombier i fase 3.
  const gsRows = alreadySubmitted
    ? lbData.rows.map(r => ({ ...r, cumulativeSteps: r.prevCumulativeSteps ?? 0 }))
    : willAnimate
      ? lbData.rows.map(r => r.flipped ? { ...r, status: r.prevStatus || 'normal', flipped: 0 } : r)
      : lbData.rows;

  app.innerHTML = `
    <div class="card mission-card">
      ${personalStatusHtml}

      ${renderGameScene(lbData.teamTotal || 0, lbData.teamTotalToday || 0, day, hordePos, isZombiePhase, gsRows, event, playerId, focusTargetId, focusMode)}

      <div class="mission-input-section">
        ${missionCompleteHtml}
        ${inputHtml}
      </div>

      ${phaseBanner}
      <div class="lb-section-header">
        <span class="lb-section-title">// HOLDSTATUS</span>
        ${isZombiePhase ? `
        <div class="focus-toggle">
          <button class="focus-btn ${!focusMode ? 'active' : ''}" id="btn-alle">Alle</button>
          <button class="focus-btn ${focusMode ? 'active' : ''}" id="btn-fokus">Fokus</button>
        </div>` : ''}
      </div>
      <div class="day-picker">${dayPills}</div>
      <div class="leaderboard" id="lb-rows" ${focusMode ? 'data-focus-mode="true"' : ''}>${rows}</div>
      <div id="lb-focus-note">${focusNote}</div>
      <div class="lb-nav">
        <button class="btn btn-ghost btn-sm" id="btn-prev" ${day <= 1 ? 'disabled' : ''}>← Forrige</button>
        <div class="lb-nav-center">
          <span style="font-family:var(--font-mono);font-size:.78rem;color:var(--muted)">DAG ${day} / ${game.totalDays}</span>
        </div>
        ${navRight}
      </div>
    </div>
  `;

  // Inline animation — første gang spilleren ser dette dags resultat
  if (willAnimate) {
    localStorage.setItem(animKey, String(animDay));
    animatePlayerDay(lbData.rows, isZombiePhase);
  }

  // Deadline countdown
  startDeadlineCountdown(day);

  // Focus toggle — CSS-baseret show/hide via data-focus-mode attribut
  function applyFocusMode(mode) {
    localStorage.setItem(focusModeKey, mode ? '1' : '0');
    for (const id of ['lb-rows', 'game-scene-el']) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (mode) el.setAttribute('data-focus-mode', 'true');
      else el.removeAttribute('data-focus-mode');
    }
    const noteEl = document.getElementById('lb-focus-note');
    if (noteEl) noteEl.innerHTML = mode ? getFocusNote(lbData.rows, playerId, isZombiePhase) : '';
    app.querySelector('#btn-alle')?.classList.toggle('active', !mode);
    app.querySelector('#btn-fokus')?.classList.toggle('active',  mode);
  }

  app.querySelector('#btn-alle')?.addEventListener('click', () => applyFocusMode(false));
  app.querySelector('#btn-fokus')?.addEventListener('click', () => applyFocusMode(true));

  // Submit
  const btnSubmit = app.querySelector('#btn-submit');
  if (btnSubmit) {
    btnSubmit.addEventListener('click', async () => {
      const input = app.querySelector('#step-input');
      const val = parseInt(input.value.replace(/\D/g, ''), 10);
      const errEl = app.querySelector('#step-error');
      if (isNaN(val) || val < 0 || val > 100000) {
        errEl.style.display = 'block';
        input.focus();
        return;
      }
      errEl.style.display = 'none';
      btnSubmit.disabled = true;
      btnSubmit.textContent = 'Sender…';
      const result = await API.submitSteps(gameId, playerId, day, val);
      if (result.error) {
        btnSubmit.disabled = false;
        btnSubmit.textContent = 'Indsend ›';
        errEl.textContent = result.error;
        errEl.style.display = 'block';
        return;
      }
      sessionStorage.setItem(submittedKey, '1');

      // Opdater kun mission-sektionen — kortet bevæger sig IKKE ved skridt-indberetning.
      // Nye positioner afsløres via animationen næste dag.
      const missionSection = app.querySelector('.mission-input-section');
      if (missionSection) {
        missionSection.innerHTML = `
          <div class="mission-complete">
            <div class="mc-icon">✓</div>
            <div class="mc-title">MISSIONRAPPORT INDSENDT</div>
            <div class="mc-steps">${fmt(val)} skridt registreret</div>
            <div class="mc-sub">Dag ${day} / ${game.totalDays}</div>
          </div>
        `;
      }
    });
    app.querySelector('#step-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') btnSubmit.click();
    });
  }

  app.querySelectorAll('.day-pill[data-day]').forEach(btn => {
    btn.addEventListener('click', () => {
      window.location.hash = `#/game/${gameId}/player/${playerId}/day/${btn.dataset.day}`;
    });
  });

  const btnPrev = app.querySelector('#btn-prev');
  if (btnPrev) btnPrev.addEventListener('click', () => {
    window.location.hash = `#/game/${gameId}/player/${playerId}/day/${day - 1}`;
  });

  const btnNext = app.querySelector('#btn-next');
  if (btnNext) btnNext.addEventListener('click', async () => {
    btnNext.disabled = true;
    btnNext.textContent = '…';
    const result = await API.advanceDay(gameId);
    window.location.hash = `#/game/${gameId}/player/${playerId}/day/${result.currentDay}`;
  });
}

async function animatePlayerDay(rows, isZombiePhase) {
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const allSteps = rows.map(r => r.cumulativeSteps);
  const rangeMax = Math.max(...allSteps, 1);
  const rangeMin = Math.min(...allSteps, 0);
  const spread   = Math.max(rangeMax - rangeMin, 40_000);
  const viewMin  = Math.max(0, rangeMin - spread * 0.08);
  const viewMax  = rangeMax + spread * 0.28;
  const viewRange = viewMax - viewMin || 1;
  const toX = s => Math.max(3, Math.min(95, ((s - viewMin) / viewRange) * 90 + 5));

  const sceneEl = document.getElementById('game-scene-el');
  if (!sceneEl) return;

  // Gem dagens push-apart-justerede slutpositioner fra DOM
  const endLeft = {};
  rows.forEach(r => {
    const el = sceneEl.querySelector(`[data-pid="${r.playerId}"]`);
    if (el) endLeft[r.playerId] = el.style.left;
  });

  // Sæt alle figurer til gårsdagens positioner (ingen transition)
  rows.forEach(r => {
    const el = sceneEl.querySelector(`[data-pid="${r.playerId}"]`);
    if (!el) return;
    el.style.transition = 'none';
    el.style.left = toX(r.prevCumulativeSteps ?? 0).toFixed(1) + '%';
  });
  void sceneEl.offsetWidth; // force reflow

  await sleep(80);

  // Fase 1: mennesker løber (2s)
  rows.forEach(r => {
    if (r.prevStatus === 'zombie') return;
    const el = sceneEl.querySelector(`[data-pid="${r.playerId}"]`);
    if (!el) return;
    el.style.transition = 'left 2s cubic-bezier(.22,.61,.36,1)';
    el.style.left = endLeft[r.playerId] || toX(r.cumulativeSteps).toFixed(1) + '%';
  });

  await sleep(350);

  // Fase 2: zombier jager (1.6s, lidt efter)
  rows.forEach(r => {
    if (r.prevStatus !== 'zombie') return;
    const el = sceneEl.querySelector(`[data-pid="${r.playerId}"]`);
    if (!el) return;
    el.style.transition = 'left 1.6s cubic-bezier(.55,.05,.67,.19)';
    el.style.left = endLeft[r.playerId] || toX(r.cumulativeSteps).toFixed(1) + '%';
  });

  await sleep(2100);

  // Fase 3: infektion (ingen tekst — kun glow + SVG-swap)
  if (isZombiePhase) {
    const newlyInfected = rows.filter(r => r.flipped === 1 && r.status === 'zombie');
    for (const r of newlyInfected) {
      if (!sceneEl.isConnected) break;
      const el = sceneEl.querySelector(`[data-pid="${r.playerId}"]`);
      if (!el) continue;

      el.classList.add('anim-player--infecting');
      await sleep(480);

      el.classList.add('anim-player--transforming');
      const charEl = el.querySelector('.gs-player-char');
      if (charEl) {
        const customOpts = parseCustomization(r.customization);
        charEl.innerHTML = renderCharacterSVG(getCharacterIndex(r.emoji, r.playerId), { zombie: true, ...customOpts });
      }
      await sleep(340);

      el.classList.remove('anim-player--infecting', 'anim-player--transforming');
      el.classList.add('gs-player--zombie');
      await sleep(280);
    }
  }

  await sleep(250);

  // Fase 4: rangliste FLIP-animation
  animateLbRows(rows);
}

function animateLbRows(rows) {
  const lbEl = document.getElementById('lb-rows');
  if (!lbEl) return;

  const rowEls = Array.from(lbEl.querySelectorAll('.lb-row[data-pid]'));
  if (!rowEls.length) return;

  const rowHeight = rowEls[0].offsetHeight;
  lbEl.style.overflow = 'visible';

  rowEls.forEach(el => {
    const row = rows.find(r => String(r.playerId) === el.dataset.pid);
    if (!row || !row.prevRank) return;
    const offsetY = (row.prevRank - row.rank) * rowHeight;
    if (Math.abs(offsetY) < 1) return;
    el.style.transition = 'none';
    el.style.transform = `translateY(${offsetY}px)`;
  });

  void lbEl.offsetHeight; // reflow

  rowEls.forEach(el => {
    el.style.transition = 'transform 0.85s cubic-bezier(.22,.61,.36,1)';
    el.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    rowEls.forEach(el => { el.style.transition = ''; el.style.transform = ''; });
    lbEl.style.overflow = '';
  }, 920);
}
