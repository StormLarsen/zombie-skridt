const ROUTES = [
  {
    pattern: /^#\/game\/(\d+)\/zombie-win$/,
    render: (m) => renderZombieWin(document.getElementById('app'), m[1]),
  },
  {
    pattern: /^#\/game\/(\d+)\/player\/(\d+)\/results$/,
    render: (m) => renderResults(document.getElementById('app'), m[1], m[2]),
  },
  {
    pattern: /^#\/game\/(\d+)\/player\/(\d+)\/day\/(\d+)$/,
    render: (m) => renderPlayerDay(document.getElementById('app'), m[1], m[2], parseInt(m[3], 10)),
  },
  {
    pattern: /^#\/game\/(\d+)\/select-player$/,
    render: (m) => renderPlayerSelect(document.getElementById('app'), m[1]),
  },
  {
    pattern: /^#\/game\/(\d+)\/results$/,
    render: (m) => renderResults(document.getElementById('app'), m[1]),
  },
  {
    pattern: /^#\/game\/(\d+)\/day\/(\d+)$/,
    render: (m) => renderLeaderboard(document.getElementById('app'), m[1], parseInt(m[2], 10)),
  },
  {
    pattern: /^(#\/?)?$/,
    render: () => renderLanding(document.getElementById('app')),
  },
];

function route() {
  const hash = window.location.hash || '#/';
  for (const r of ROUTES) {
    const m = hash.match(r.pattern);
    if (m) { r.render(m); return; }
  }
  renderLanding(document.getElementById('app'));
}

window.addEventListener('hashchange', route);
