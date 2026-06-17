function fmt(n) {
  return Number(n).toLocaleString('da-DK');
}

const MILESTONES = [
  { steps: 25000,  emoji: '🌱', label: '25K' },
  { steps: 50000,  emoji: '🔥', label: '50K' },
  { steps: 75000,  emoji: '⚡', label: '75K' },
  { steps: 100000, emoji: '🏅', label: '100K' },
  { steps: 150000, emoji: '💎', label: '150K' },
];

function getMilestoneBadges(cumulativeSteps) {
  return MILESTONES
    .filter(m => cumulativeSteps >= m.steps)
    .map(m => `<span class="milestone-badge" title="${m.label} skridt nået">${m.emoji}</span>`)
    .join('');
}

function setZombieTheme(active) {
  document.body.classList.toggle('zombie-phase', active);
}

/* ===== GAME SCENE ===== */

const ZONE_SVGS = [
  // Zone 0 — By / Kontoret
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="zs0" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#03050c"/><stop offset="100%" stop-color="#090e1f"/></linearGradient>
      <radialGradient id="zg0" cx="70%" cy="20%" r="30%"><stop offset="0%" stop-color="#0f1830" stop-opacity="0.7"/><stop offset="100%" stop-color="transparent" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="800" height="260" fill="url(#zs0)"/>
    <rect width="800" height="260" fill="url(#zg0)"/>
    <circle cx="670" cy="42" r="20" fill="#0c1020"/><circle cx="662" cy="37" r="20" fill="#04060d"/>
    <g fill="#202840">
      <rect x="0" y="95" width="48" height="165"/><rect x="52" y="70" width="58" height="190"/>
      <rect x="114" y="45" width="42" height="215"/><rect x="160" y="82" width="52" height="178"/>
      <rect x="216" y="55" width="68" height="205"/><rect x="288" y="88" width="46" height="172"/>
      <rect x="338" y="42" width="78" height="218"/><rect x="420" y="77" width="52" height="183"/>
      <rect x="476" y="52" width="62" height="208"/><rect x="542" y="68" width="48" height="192"/>
      <rect x="594" y="38" width="82" height="222"/><rect x="680" y="83" width="57" height="177"/>
      <rect x="741" y="58" width="59" height="202"/>
    </g>
    <g fill="#302c10" opacity="0.8">
      <rect x="13" y="108" width="7" height="5"/><rect x="23" y="108" width="7" height="5"/><rect x="13" y="122" width="7" height="5"/>
      <rect x="65" y="85" width="7" height="5"/><rect x="77" y="85" width="7" height="5"/><rect x="65" y="100" width="7" height="5"/>
      <rect x="124" y="60" width="7" height="5"/><rect x="136" y="60" width="7" height="5"/><rect x="124" y="75" width="7" height="5"/>
      <rect x="228" y="70" width="7" height="5"/><rect x="242" y="85" width="7" height="5"/>
      <rect x="350" y="57" width="7" height="5"/><rect x="365" y="57" width="7" height="5"/><rect x="350" y="72" width="7" height="5"/>
      <rect x="488" y="67" width="7" height="5"/><rect x="502" y="67" width="7" height="5"/>
      <rect x="606" y="53" width="7" height="5"/><rect x="622" y="53" width="7" height="5"/><rect x="606" y="68" width="7" height="5"/>
      <rect x="693" y="97" width="7" height="5"/><rect x="753" y="73" width="7" height="5"/>
    </g>
    <g fill="#141c30">
      <rect x="0" y="158" width="75" height="102"/><rect x="80" y="168" width="88" height="92"/>
      <rect x="185" y="152" width="65" height="108"/><rect x="375" y="162" width="82" height="98"/>
      <rect x="488" y="157" width="98" height="103"/><rect x="620" y="167" width="78" height="93"/>
      <rect x="712" y="153" width="88" height="107"/>
    </g>
    <rect x="0" y="228" width="800" height="32" fill="#02040a"/>
    <rect x="0" y="218" width="800" height="14" fill="#060b15"/>
  </svg>`,

  // Zone 1 — Forstæder / Supermarkedet
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="zs1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#060410"/><stop offset="100%" stop-color="#100c22"/></linearGradient>
      <radialGradient id="zg1" cx="40%" cy="25%" r="35%"><stop offset="0%" stop-color="#180e30" stop-opacity="0.6"/><stop offset="100%" stop-color="transparent" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="800" height="260" fill="url(#zs1)"/>
    <rect width="800" height="260" fill="url(#zg1)"/>
    <g fill="#201630">
      <rect x="0" y="120" width="130" height="140"/><rect x="135" y="105" width="100" height="155"/>
      <rect x="240" y="130" width="160" height="130"/><rect x="405" y="115" width="120" height="145"/>
      <rect x="530" y="125" width="90" height="135"/><rect x="625" y="108" width="175" height="152"/>
    </g>
    <g fill="#2e1a3a" opacity="0.9">
      <rect x="10" y="100" width="60" height="22"/><rect x="150" y="85" width="50" height="20"/>
      <rect x="275" y="108" width="70" height="23"/><rect x="540" y="105" width="55" height="20"/>
    </g>
    <g fill="#1c0e28" opacity="0.8">
      <rect x="240" y="50" width="3" height="80"/><rect x="245" y="45" width="60" height="12"/>
      <rect x="560" y="40" width="3" height="90"/><rect x="563" y="35" width="50" height="10"/>
    </g>
    <g fill="#160c24" opacity="0.95">
      <rect x="0" y="175" width="110" height="85"/><rect x="180" y="168" width="140" height="92"/>
      <rect x="420" y="172" width="100" height="88"/><rect x="645" y="170" width="155" height="90"/>
    </g>
    <g fill="#2a1208" opacity="0.6">
      <rect x="22" y="132" width="9" height="7"/><rect x="22" y="148" width="9" height="7"/>
      <rect x="285" y="140" width="9" height="7"/><rect x="300" y="140" width="9" height="7"/>
      <rect x="420" y="125" width="9" height="7"/><rect x="635" y="118" width="9" height="7"/>
    </g>
    <rect x="0" y="228" width="800" height="32" fill="#04020c"/>
    <rect x="0" y="218" width="800" height="12" fill="#0a0818"/>
  </svg>`,

  // Zone 2 — Rådhuset / Bro
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="zs2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#03060f"/><stop offset="100%" stop-color="#060c20"/></linearGradient>
      <radialGradient id="zm2" cx="50%" cy="0%" r="50%"><stop offset="0%" stop-color="#0d1830" stop-opacity="0.5"/><stop offset="100%" stop-color="transparent"/></radialGradient>
    </defs>
    <rect width="800" height="260" fill="url(#zs2)"/>
    <rect width="800" height="260" fill="url(#zm2)"/>
    <circle cx="400" cy="35" r="25" fill="#0c1428"/><circle cx="390" cy="28" r="25" fill="#030610"/>
    <g fill="#18203a">
      <polygon points="300,220 340,60 380,220"/><rect x="350" y="58" width="18" height="162"/>
      <polygon points="440,220 460,55 500,220"/><rect x="444" y="53" width="18" height="167"/>
    </g>
    <g stroke="#1a2240" stroke-width="2" fill="none" opacity="0.9">
      <line x1="340" y1="75" x2="0" y2="215"/><line x1="340" y1="100" x2="0" y2="225"/>
      <line x1="460" y1="70" x2="800" y2="210"/><line x1="460" y1="95" x2="800" y2="220"/>
    </g>
    <g fill="#10182e">
      <rect x="0" y="155" width="80" height="105"/><rect x="85" y="145" width="60" height="115"/>
      <rect x="595" y="148" width="70" height="112"/><rect x="670" y="155" width="130" height="105"/>
    </g>
    <rect x="0" y="195" width="800" height="15" fill="#080c20" opacity="0.6"/>
    <rect x="0" y="205" width="800" height="8" fill="#0a0e18" opacity="0.5"/>
    <rect x="0" y="228" width="800" height="32" fill="#020409"/>
    <rect x="0" y="218" width="800" height="12" fill="#04060f"/>
  </svg>`,

  // Zone 3 — Skovens indgang
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="zs3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#020608"/><stop offset="100%" stop-color="#050e0a"/></linearGradient>
      <radialGradient id="zm3" cx="50%" cy="10%" r="40%"><stop offset="0%" stop-color="#081510" stop-opacity="0.6"/><stop offset="100%" stop-color="transparent"/></radialGradient>
    </defs>
    <rect width="800" height="260" fill="url(#zs3)"/>
    <rect width="800" height="260" fill="url(#zm3)"/>
    <circle cx="500" cy="30" r="18" fill="#0a1a12"/><circle cx="492" cy="24" r="18" fill="#020606"/>
    <g fill="#102210" opacity="0.95">
      <polygon points="0,220 35,70 70,220"/><polygon points="30,220 55,90 80,220"/>
      <polygon points="70,220 105,55 140,220"/><polygon points="120,220 148,80 175,220"/>
      <polygon points="160,220 195,45 228,220"/><polygon points="210,220 238,75 265,220"/>
      <polygon points="545,220 575,60 605,220"/><polygon points="590,220 620,40 648,220"/>
      <polygon points="638,220 668,65 696,220"/><polygon points="680,220 710,50 740,220"/>
      <polygon points="725,220 755,70 785,220"/>
      <rect x="15" y="185" width="10" height="35"/><rect x="88" y="190" width="10" height="30"/>
      <rect x="168" y="185" width="10" height="35"/><rect x="218" y="190" width="10" height="30"/>
    </g>
    <g fill="#0c1a0c" opacity="0.95">
      <polygon points="0,220 25,100 50,220"/><polygon points="55,220 90,120 120,220"/>
      <polygon points="280,220 310,95 340,220"/><polygon points="330,220 355,115 380,220"/>
      <polygon points="660,220 688,105 714,220"/><polygon points="708,220 740,118 770,220"/>
      <polygon points="765,220 795,100 825,220"/>
    </g>
    <g fill="#081408" opacity="0.9">
      <ellipse cx="100" cy="215" rx="60" ry="12"/><ellipse cx="280" cy="218" rx="80" ry="10"/>
      <ellipse cx="500" cy="215" rx="70" ry="12"/><ellipse cx="700" cy="217" rx="90" ry="11"/>
    </g>
    <rect x="0" y="228" width="800" height="32" fill="#010503"/>
    <rect x="0" y="218" width="800" height="12" fill="#030806"/>
  </svg>`,

  // Zone 4 — Dyb skov
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="zs4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#010404"/><stop offset="100%" stop-color="#030c06"/></linearGradient>
      <radialGradient id="ml4" cx="60%" cy="5%" r="35%"><stop offset="0%" stop-color="#0a2010" stop-opacity="0.7"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      <radialGradient id="fog4" cx="50%" cy="90%" r="50%"><stop offset="0%" stop-color="#040e06" stop-opacity="0.9"/><stop offset="100%" stop-color="transparent"/></radialGradient>
    </defs>
    <rect width="800" height="260" fill="url(#zs4)"/>
    <rect width="800" height="260" fill="url(#ml4)"/>
    <circle cx="580" cy="25" r="16" fill="#091a0c"/><circle cx="572" cy="19" r="16" fill="#010403"/>
    <g fill="#112210">
      <polygon points="-20,260 20,20 60,260"/><polygon points="40,260 70,40 100,260"/>
      <polygon points="85,260 118,10 148,260"/><polygon points="140,260 172,30 202,260"/>
      <polygon points="195,260 228,15 258,260"/><polygon points="248,260 278,45 308,260"/>
      <polygon points="295,260 325,25 355,260"/><polygon points="350,260 378,50 408,260"/>
      <polygon points="400,260 428,18 456,260"/><polygon points="448,260 475,38 502,260"/>
      <polygon points="495,260 525,12 555,260"/><polygon points="548,260 576,35 604,260"/>
      <polygon points="595,260 625,20 655,260"/><polygon points="648,260 676,40 704,260"/>
      <polygon points="698,260 728,15 758,260"/><polygon points="748,260 778,30 808,260"/>
    </g>
    <g fill="#0d1c0c">
      <polygon points="0,260 30,80 60,260"/><polygon points="50,260 75,100 100,260"/>
      <polygon points="120,260 148,70 175,260"/><polygon points="300,260 330,85 360,260"/>
      <polygon points="500,260 528,75 556,260"/><polygon points="650,260 678,88 706,260"/>
      <polygon points="740,260 768,72 796,260"/>
    </g>
    <g fill="#040e06" opacity="0.6">
      <ellipse cx="0" cy="240" rx="80" ry="18"/><ellipse cx="200" cy="242" rx="100" ry="15"/>
      <ellipse cx="400" cy="238" rx="120" ry="20"/><ellipse cx="650" cy="241" rx="100" ry="16"/>
      <ellipse cx="800" cy="239" rx="80" ry="18"/>
    </g>
    <rect x="0" y="230" width="800" height="30" fill="url(#fog4)"/>
    <rect x="0" y="228" width="800" height="32" fill="#010503" opacity="0.8"/>
    <rect x="0" y="218" width="800" height="12" fill="#020705"/>
  </svg>`,

  // Zone 5 — Militærbasen
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="zs5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#020504"/><stop offset="100%" stop-color="#060e06"/></linearGradient>
      <radialGradient id="sl5a" cx="25%" cy="0%" r="30%"><stop offset="0%" stop-color="#103020" stop-opacity="0.5"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      <radialGradient id="sl5b" cx="75%" cy="0%" r="30%"><stop offset="0%" stop-color="#082018" stop-opacity="0.4"/><stop offset="100%" stop-color="transparent"/></radialGradient>
    </defs>
    <rect width="800" height="260" fill="url(#zs5)"/>
    <rect width="800" height="260" fill="url(#sl5a)"/>
    <rect width="800" height="260" fill="url(#sl5b)"/>
    <g fill="#050e06">
      <rect x="60" y="120" width="120" height="140"/><rect x="185" y="145" width="100" height="115"/>
      <rect x="500" y="130" width="140" height="130"/><rect x="645" y="140" width="110" height="120"/>
    </g>
    <g fill="#040c05">
      <rect x="290" y="80" width="30" height="180"/><rect x="280" y="75" width="50" height="12"/>
      <rect x="280" y="88" width="12" height="8"/><rect x="318" y="88" width="12" height="8"/>
      <rect x="320" y="95" width="8" height="10"/><line x1="295" y1="120" x2="295" y2="80" stroke="#030a04" stroke-width="1"/>
    </g>
    <g fill="#030b04" stroke="#040d05" stroke-width="1">
      <rect x="0" y="185" width="800" height="8"/>
    </g>
    <g fill="#040d05" opacity="0.8">
      <rect x="0" y="162" width="12" height="30"/><rect x="18" y="162" width="12" height="30"/>
      <rect x="36" y="162" width="12" height="30"/><rect x="770" y="162" width="12" height="30"/>
      <rect x="752" y="162" width="12" height="30"/>
    </g>
    <g fill="#1a2a08" opacity="0.4">
      <rect x="75" y="132" width="10" height="8"/><rect x="92" y="132" width="10" height="8"/>
      <rect x="75" y="148" width="10" height="8"/><rect x="92" y="148" width="10" height="8"/>
      <rect x="512" y="142" width="10" height="8"/><rect x="530" y="142" width="10" height="8"/>
    </g>
    <rect x="0" y="228" width="800" height="32" fill="#020503"/>
    <rect x="0" y="218" width="800" height="12" fill="#040806"/>
  </svg>`,
];

function getZoneIndex(teamTotal) {
  const thresholds = [0, 100_000, 280_000, 500_000, 750_000, 1_100_000];
  let idx = 0;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (teamTotal >= thresholds[i]) { idx = i; break; }
  }
  return idx;
}

function renderGameScene(teamTotal, teamTotalToday, day, hordePos, isZombiePhase, rows, event, currentPlayerId, focusTargetId, focusMode) {
  const playerRows = rows && rows.length ? rows : [];
  const maxSteps = playerRows.length ? Math.max(...playerRows.map(r => r.cumulativeSteps)) : 0;
  const zoneIdx = getZoneIndex(maxSteps);

  const allPositions = playerRows.map(r => r.cumulativeSteps);
  const rangeMax = Math.max(...allPositions, 1);
  const rangeMin = Math.min(...allPositions, 0);
  const spread = Math.max(rangeMax - rangeMin, 40_000);
  const viewMin = Math.max(0, rangeMin - spread * 0.08);
  const viewMax = rangeMax + spread * 0.28;
  const viewRange = viewMax - viewMin || 1;

  function toX(steps) {
    return Math.max(3, Math.min(95, ((steps - viewMin) / viewRange) * 90 + 5));
  }

  const sorted = playerRows.slice().sort((a, b) => a.cumulativeSteps - b.cumulativeSteps);
  const positions = sorted.map(r => ({ r, x: toX(r.cumulativeSteps) }));

  const MIN_GAP = 5.5;
  for (let iter = 0; iter < 40; iter++) {
    let changed = false;
    for (let i = 1; i < positions.length; i++) {
      const gap = positions[i].x - positions[i - 1].x;
      if (gap < MIN_GAP) {
        const push = (MIN_GAP - gap) / 2;
        positions[i - 1].x = Math.max(3, positions[i - 1].x - push);
        positions[i].x     = Math.min(95, positions[i].x + push);
        changed = true;
      }
    }
    if (!changed) break;
  }

  const playerChars = positions.map(({ r, x }, si) => {
    const isMe = currentPlayerId != null && String(r.playerId) === String(currentPlayerId);
    const isFocusTarget = focusTargetId != null && String(r.playerId) === String(focusTargetId);
    const isZombie = isZombiePhase && r.status === 'zombie';
    const isFlipped = isZombiePhase && r.flipped;
    const bot = 14 + (si % 2) * 10;
    const charIdx = getCharacterIndex(r.emoji, r.playerId);
    const customOpts = parseCustomization(r.customization);
    let cls = 'gs-player';
    if (isMe) cls += ' gs-player--me';
    if (isFocusTarget) cls += ' gs-player--focus-target';
    if (isZombie) cls += ' gs-player--zombie';
    else if (isFlipped) cls += ' gs-player--flipped';
    return `<div class="${cls}" data-pid="${r.playerId}" style="left:${x.toFixed(1)}%;bottom:${bot}px;--ai:${r.rank}">
      <div class="gs-player-name">${r.name.split(' ')[0]}${isMe ? ' ◆' : ''}</div>
      <div class="gs-player-char">${renderCharacterSVG(charIdx, { zombie: isZombie, ...customOpts })}</div>
    </div>`;
  }).join('');

  return `
    <div class="game-scene" data-zone="${zoneIdx}" id="game-scene-el" ${focusMode ? 'data-focus-mode="true"' : ''}>
      <div class="gs-bg gs-bg--svg">${ZONE_SVGS[zoneIdx]}</div>
      <div class="gs-overlay">
        <div class="gs-day-badge">DAG ${day}</div>
        <div class="gs-track">
          <div class="gs-road"></div>
          ${playerChars}
        </div>
      </div>
    </div>
  `;
}

