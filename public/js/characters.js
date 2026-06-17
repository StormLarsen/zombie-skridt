/* ===== KARAKTER-ILLUSTRATIONER =====
   10 SVG-overlevere i to poser (løb + zombie-shamble).
   renderCharacterSVG(idx, opts) — opts: { zombie, skin, zskin, jacket, hair }
   parseCustomization(src) — konverterer { skin:'sN', jacket:'jN', hair:'hN' } til opts */

const CURATED_EMOJIS = [
  '🏃','💪','🎯','🌅','🎲','🔄','🚀','📈','💀','🐢',
  '⚡','🔥','🌊','🦅','🎪','🏆','💎','🌟','🎵','🎨',
];

/* ─── Customisation-paletter (eksporteres globalt til editor UI) ─── */
const SKIN_TONES = [
  { id: 's1', skin: '#fdbcb4', zskin: '#a8c87e' },
  { id: 's2', skin: '#eca882', zskin: '#94b870' },
  { id: 's3', skin: '#c8874e', zskin: '#86a85e' },
  { id: 's4', skin: '#8d5524', zskin: '#70904e' },
  { id: 's5', skin: '#4a2912', zskin: '#577840' },
];
const JACKET_COLORS = [
  { id: 'j1', color: '#d95550' },
  { id: 'j2', color: '#e0862f' },
  { id: 'j3', color: '#c9a13b' },
  { id: 'j4', color: '#5a8f3c' },
  { id: 'j5', color: '#3fb5a3' },
  { id: 'j6', color: '#4a90d9' },
  { id: 'j7', color: '#7a5fd0' },
  { id: 'j8', color: '#3d4654' },
];
const HAIR_COLORS = [
  { id: 'h1', color: '#1d1410' },
  { id: 'h2', color: '#4a382a' },
  { id: 'h3', color: '#8a5a36' },
  { id: 'h4', color: '#c8882a' },
  { id: 'h5', color: '#e8c44a' },
  { id: 'h6', color: '#d13030' },
];

function _darken(hex) {
  return '#' + hex.slice(1).match(/../g)
    .map(h => Math.round(Math.max(0, parseInt(h, 16) * 0.76)).toString(16).padStart(2, '0'))
    .join('');
}

/* Konverterer en customization-record (objekt eller JSON-streng) til render-opts */
function parseCustomization(src) {
  try {
    const c = typeof src === 'string' ? JSON.parse(src || '{}') : (src || {});
    const opts = {};
    const s = SKIN_TONES.find(t => t.id === c.skin);
    if (s) { opts.skin = s.skin; opts.zskin = s.zskin; }
    const j = JACKET_COLORS.find(t => t.id === c.jacket);
    if (j) opts.jacket = j.color;
    const h = HAIR_COLORS.find(t => t.id === c.hair);
    if (h) opts.hair = h.color;
    return opts;
  } catch { return {}; }
}

/* --- Hovedbeklædning / hår — tegnes efter hovedet, (x,y) = hovedets centrum --- */

const HG = {
  cap: (x, y, c, brim) => `
    <path d="M ${x - 6.2} ${y} A 6.2 6.2 0 0 1 ${x + 6.2} ${y - 0.6} L ${x + 6} ${y + 0.4} L ${x - 6.2} ${y + 0.8} Z" fill="${c}"/>
    <path d="M ${x + 4.5} ${y - 1.2} L ${x + 11} ${y - 0.2} L ${x + 10.6} ${y + 1.4} L ${x + 4.7} ${y + 0.6} Z" fill="${brim}"/>`,

  hood: (x, y, c, skin) => `
    <circle cx="${x - 0.6}" cy="${y - 0.2}" r="7.4" fill="${c}"/>
    <circle cx="${x + 1.6}" cy="${y + 0.6}" r="4.7" fill="${skin}"/>
    <path d="M ${x - 4} ${y + 6.6} L ${x - 1} ${y + 7.6} L ${x - 2.6} ${y + 4.8} Z" fill="${c}"/>`,

  ponytail: (x, y, hair) => `
    <path d="M ${x - 6.1} ${y - 0.6} A 6.1 6.1 0 0 1 ${x + 6.1} ${y - 0.6} Z" fill="${hair}"/>
    <path d="M ${x - 5.6} ${y - 1.4} Q ${x - 11.5} ${y - 0.6} ${x - 12.6} ${y + 5.4}
             Q ${x - 9.6} ${y + 3.6} ${x - 7.4} ${y + 3.4} Q ${x - 8.6} ${y + 0.6} ${x - 4.8} ${y + 0.4} Z" fill="${hair}"/>`,

  afro: (x, y, hair) => `
    <circle cx="${x - 1}" cy="${y - 4.2}" r="5.4" fill="${hair}"/>
    <circle cx="${x - 4.8}" cy="${y - 1.4}" r="3.3" fill="${hair}"/>
    <circle cx="${x + 3.4}" cy="${y - 3.8}" r="3.4" fill="${hair}"/>`,

  short: (x, y, hair) => `
    <path d="M ${x - 6.1} ${y - 0.8} A 6.1 6.1 0 0 1 ${x + 5.4} ${y - 2.6} L ${x + 1.5} ${y - 1.2} L ${x - 4} ${y - 0.4} Z" fill="${hair}"/>`,

  headband: (x, y, band, hair) => `
    <path d="M ${x - 6.1} ${y - 1} A 6.1 6.1 0 0 1 ${x + 6.1} ${y - 1} Z" fill="${hair}"/>
    <rect x="${x - 6.4}" y="${y - 2.2}" width="12.8" height="2.1" rx="1" fill="${band}"/>
    <path d="M ${x - 6.2} ${y - 1.6} L ${x - 9.8} ${y + 1} L ${x - 8.8} ${y - 2.8} Z" fill="${band}"/>`,

  longhair: (x, y, hair) => `
    <path d="M ${x - 6.1} ${y - 0.4} A 6.1 6.1 0 0 1 ${x + 6.1} ${y - 0.4} Z" fill="${hair}"/>
    <path d="M ${x - 5.8} ${y - 1.2} Q ${x - 12} ${y + 1} ${x - 13.4} ${y + 8}
             Q ${x - 10} ${y + 6} ${x - 7.8} ${y + 6.4} Q ${x - 9} ${y + 2} ${x - 4.8} ${y + 1.4} Z" fill="${hair}"/>`,

  beard: (x, y, beard) => `
    <path d="M ${x + 5.8} ${y + 0.4} Q ${x + 6.6} ${y + 5.2} ${x + 1.2} ${y + 6.2}
             Q ${x + 3.4} ${y + 2.6} ${x + 5.8} ${y + 0.4} Z" fill="${beard}"/>`,

  bucket: (x, y, c, cd) => `
    <path d="M ${x - 4.4} ${y - 7} L ${x + 4.4} ${y - 7} L ${x + 5.2} ${y - 1} L ${x - 5.2} ${y - 1} Z" fill="${c}"/>
    <path d="M ${x - 8} ${y - 1} L ${x + 8} ${y - 1} L ${x + 7} ${y + 1.2} L ${x - 7} ${y + 1.2} Z" fill="${cd}"/>`,

  mohawk: (x, y, c) => `
    <path d="M ${x - 6.4} ${y - 0.8} L ${x - 4.4} ${y - 7.6} L ${x - 2.4} ${y - 4.6} L ${x - 0.4} ${y - 9}
             L ${x + 1.6} ${y - 5} L ${x + 3.6} ${y - 8} L ${x + 5.2} ${y - 1.8} Z" fill="${c}"/>`,
};

/* --- 10 karakterer. Alle hg-funktioner accepterer (x, y, skin, hair) --- */

const CHARACTERS = [
  // 0 — Kasketten (rød jakke, navy kasket — hår ikke synlig under kasket)
  { jacket: '#d95550', jacketDark: '#a93c38', sleeve: '#d95550', pants: '#33415e', shoes: '#e6e1d4',
    skin: '#ecbd92', zskin: '#9ab364',
    hg: (x, y) => HG.cap(x, y, '#3d5380', '#2c3c5e') },

  // 1 — Hætten (orange hoodie — hår skjult af hætte)
  { jacket: '#e0862f', jacketDark: '#b5651d', sleeve: '#e0862f', pants: '#3a3f4a', shoes: '#d8d3c8',
    skin: '#c98e62', zskin: '#85a455',
    hg: (x, y, skin) => HG.hood(x, y, '#7a3e0e', skin) },

  // 2 — Hestehalen (teal jakke, rygsæk)
  { jacket: '#3fb5a3', jacketDark: '#2c8a7c', sleeve: '#3fb5a3', pants: '#444c5c', shoes: '#e0dbd0',
    skin: '#e8b88a', zskin: '#97b35e', pack: '#8a5a36',
    hg: (x, y, _s, hair) => HG.ponytail(x, y, hair || '#6b4226') },

  // 3 — Afroen (sennepsgul jakke)
  { jacket: '#c9a13b', jacketDark: '#9a7a26', sleeve: '#c9a13b', pants: '#35424f', shoes: '#cfc9bc',
    skin: '#8a5a36', zskin: '#6f9150',
    hg: (x, y, _s, hair) => HG.afro(x, y, hair || '#1d1410') },

  // 4 — Lægen (hvid kittel)
  { jacket: '#dde3e8', jacketDark: '#b8c2cc', sleeve: '#dde3e8', pants: '#46505e', shoes: '#3a4250',
    skin: '#e3a87a', zskin: '#8fab5c',
    hg: (x, y, _s, hair) => HG.short(x, y, hair || '#3a2a1c') },

  // 5 — Pandebåndet (lilla jakke, rygsæk)
  { jacket: '#7a5fd0', jacketDark: '#5b44a8', sleeve: '#7a5fd0', pants: '#2f3845', shoes: '#ddd8cc',
    skin: '#d9a06e', zskin: '#88a757', pack: '#3f4856',
    hg: (x, y, _s, hair) => HG.headband(x, y, '#e8e3d8', hair || '#2a1d12') },

  // 6 — Manken (pink jakke, langt lyst hår)
  { jacket: '#d05f8e', jacketDark: '#a8436e', sleeve: '#d05f8e', pants: '#3c4250', shoes: '#e4dfd4',
    skin: '#f0c498', zskin: '#9eb766',
    hg: (x, y, _s, hair) => HG.longhair(x, y, hair || '#e8d06a') },

  // 7 — Skægget (grøn feltjakke)
  { jacket: '#5a8f3c', jacketDark: '#41702a', sleeve: '#5a8f3c', pants: '#333a44', shoes: '#5a4632',
    skin: '#d6a06c', zskin: '#86a556',
    hg: (x, y, _s, hair) => HG.beard(x, y, hair || '#4a382a') },

  // 8 — Bøllehatten (blå jakke, rygsæk — hår ikke synlig under hat)
  { jacket: '#4a90d9', jacketDark: '#336bb0', sleeve: '#4a90d9', pants: '#41464f', shoes: '#d4cfc4',
    skin: '#c08552', zskin: '#7e9d53', pack: '#6b5638',
    hg: (x, y) => HG.bucket(x, y, '#6b705c', '#535847') },

  // 9 — Mohawken (mørk læderjakke, rød mohawk)
  { jacket: '#3d4654', jacketDark: '#2a313c', sleeve: '#3d4654', pants: '#4f5560', shoes: '#c9c4b8',
    skin: '#e0b187', zskin: '#92ae5e',
    hg: (x, y, _s, hair) => HG.mohawk(x, y, hair || '#d1372e') },
];

/* Emoji → karakter-index */
function getCharacterIndex(emoji, fallbackKey) {
  const i = CURATED_EMOJIS.indexOf(emoji);
  if (i !== -1) return i % CHARACTERS.length;
  let h = 0;
  const s = String(fallbackKey ?? '');
  for (let k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) >>> 0;
  return h % CHARACTERS.length;
}

function _runnerSVG(c, hair) {
  return `<svg viewBox="0 0 48 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="24" cy="59" rx="12" ry="2.8" fill="rgba(0,0,0,.45)"/>
    <path d="M25 21.5 L18.5 26.5 L14 22.5" stroke="${c.sleeve}" stroke-width="3.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="13.2" cy="21.8" r="2" fill="${c.skin}"/>
    <path d="M22 36.5 L15 43.5 L11.5 51" stroke="${c.pants}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M11 52 L6.5 53.5" stroke="${c.shoes}" stroke-width="3.6" stroke-linecap="round"/>
    ${c.pack ? `<rect x="13.5" y="20" width="6.5" height="11" rx="2.5" fill="${c.pack}"/>` : ''}
    <path d="M21 17.5 L29 19.5 L27 37.5 L19 35.5 Z" fill="${c.jacket}"/>
    <path d="M26.8 19 L29 19.5 L27 37.5 L24.8 37 Z" fill="${c.jacketDark}"/>
    <path d="M24 37 L31 43 L33.5 51.5" stroke="${c.pants}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M33.5 52.5 L38.5 52" stroke="${c.shoes}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M27 21.5 L33.5 26 L38.5 21.5" stroke="${c.sleeve}" stroke-width="3.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="39.3" cy="20.8" r="2" fill="${c.skin}"/>
    <circle cx="30" cy="11" r="6" fill="${c.skin}"/>
    ${c.hg(30, 11, c.skin, hair)}
    <circle cx="32.8" cy="10.4" r="0.9" fill="#10141c"/>
  </svg>`;
}

function _zombieSVG(c, hair) {
  const skin = c.zskin;
  return `<svg viewBox="0 0 48 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="24" cy="59" rx="13" ry="2.8" fill="rgba(0,0,0,.45)"/>
    <path d="M23 30 L29 31.5 L34.5 32.5" stroke="${c.sleeve}" stroke-width="3.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="36" cy="32.8" r="2" fill="${skin}"/>
    <path d="M21 42.5 L18.5 48 L17 53" stroke="${c.pants}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17 54 L12.5 55" stroke="${c.shoes}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M24 43 L26.5 48 L27.5 53" stroke="${c.pants}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M27.5 54 L32.5 54.6" stroke="${c.shoes}" stroke-width="3.6" stroke-linecap="round"/>
    ${c.pack ? `<rect x="12.5" y="26.5" width="6.5" height="11" rx="2.5" fill="${c.pack}"/>` : ''}
    <path d="M19.5 24.5 L27.5 28.5 L25.5 43.5 L17.5 40.5 Z" fill="${c.jacket}"/>
    <path d="M25.5 28 L27.5 28.5 L25.5 43.5 L23.5 43 Z" fill="${c.jacketDark}"/>
    <path d="M18.2 38.5 L19.6 36.2 L20.6 39.4 Z" fill="rgba(5,8,12,.55)"/>
    <path d="M22.5 41.5 L23.8 39.2 L24.6 42.3 Z" fill="rgba(5,8,12,.55)"/>
    <path d="M25 28.5 L31 29.2 L37 30.2" stroke="${c.sleeve}" stroke-width="3.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="38.5" cy="30.5" r="2" fill="${skin}"/>
    <circle cx="30.5" cy="17" r="6" fill="${skin}"/>
    ${c.hg(30.5, 17, skin, hair)}
    <circle cx="33.2" cy="16.2" r="2.6" fill="rgba(190,255,80,.28)"/>
    <circle cx="33.2" cy="16.2" r="1.1" fill="#d8ff5e"/>
    <path d="M31.5 20 L34.5 20.6" stroke="#2c3a1a" stroke-width="1" stroke-linecap="round"/>
  </svg>`;
}

/* Hoved-API: render en karakter som inline SVG-streng.
   opts: { zombie, skin, zskin, jacket, hair } — brug parseCustomization() til at bygge opts fra DB-data */
function renderCharacterSVG(idx, opts = {}) {
  const base = CHARACTERS[((idx % CHARACTERS.length) + CHARACTERS.length) % CHARACTERS.length];
  let c = base;

  if (opts.skin || opts.jacket) {
    c = { ...base };
    if (opts.skin) { c.skin = opts.skin; c.zskin = opts.zskin || base.zskin; }
    if (opts.jacket) { c.jacket = opts.jacket; c.jacketDark = _darken(opts.jacket); c.sleeve = opts.jacket; }
  }

  const hair = opts.hair || null;
  return opts.zombie ? _zombieSVG(c, hair) : _runnerSVG(c, hair);
}
