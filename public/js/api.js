const API = {
  async createGame(seed) {
    const r = await fetch('/api/games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(seed ? { seed } : {}),
    });
    return r.json();
  },

  async getGame(id) {
    const r = await fetch(`/api/games/${id}`);
    return r.json();
  },

  async advanceDay(id) {
    const r = await fetch(`/api/games/${id}/advance`, { method: 'POST' });
    return r.json();
  },

  async getLeaderboard(id, day) {
    const q = day ? `?day=${day}` : '';
    const r = await fetch(`/api/games/${id}/leaderboard${q}`);
    return r.json();
  },

  async getResults(id) {
    const r = await fetch(`/api/games/${id}/results`);
    return r.json();
  },

  async getHistory(id, playerId) {
    const r = await fetch(`/api/games/${id}/results/history/${playerId}`);
    return r.json();
  },

  async makeWildcard(gameId, playerId) {
    const r = await fetch(`/api/games/${gameId}/players/${playerId}/wildcard`, { method: 'POST' });
    return r.json();
  },

  async submitSteps(gameId, playerId, day, stepCount) {
    const r = await fetch(`/api/games/${gameId}/players/${playerId}/steps/${day}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stepCount }),
    });
    return r.json();
  },

  async getPlayers(id) {
    const r = await fetch(`/api/games/${id}/players`);
    return r.json();
  },

  async deleteGame(id) {
    await fetch(`/api/games/${id}`, { method: 'DELETE' });
  },

  async updateProfile(gameId, playerId, { name, emoji, customization }) {
    const r = await fetch(`/api/games/${gameId}/players/${playerId}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, emoji, customization }),
    });
    return r.json();
  },
};
