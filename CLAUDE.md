# Zombie Skridt — Claude kontekst

## Hvad er dette projekt?
Gamification-demo til **TælSkridt** (taelskridt.dk) — 10 spillere, 14 dage, bottom 5 fra dag 8 bliver zombier. Formål: vise konceptet til B2B-kunder (DIF/kontorer).

## Kør serveren
```powershell
node --no-warnings server.js
```
Kører på **http://localhost:3000**

## Vigtig teknisk begrænsning
Brug **`node:sqlite`** (built-in Node.js 22.5+) — IKKE better-sqlite3. better-sqlite3 kræver Visual Studio C++ build tools som ikke er installeret.

## Stack
- Node.js 24 + Express
- `node:sqlite` — built-in, ingen native compilation
- SQLite: 4 tabeller: `games`, `players`, `steps`, `daily_status`
- Vanilla HTML/CSS/JS SPA med hash-router
- Mulberry32 seeded PRNG (default seed 42424242, deterministisk)
- Google Fonts: Barlow Condensed (headings), Share Tech Mono (tal/HUD)

## Filstruktur
```
server.js               Express entry point
db.js                   node:sqlite singleton + schema
lib/
  prng.js               Mulberry32 RNG
  seed.js               10 spillere, archetypes, buildSimulation()
  scoring.js            computeDailyStatuses(), recomputeDailyStatuses(),
                        getLeaderboard(), getResults()
  events.js             14 daglige events med hordeAdvanceOverride mekanik
routes/
  games.js              POST/GET/DELETE games, advance, wildcard, steps
  leaderboard.js        GET leaderboard?day=N — returnerer event + hordePos
  results.js            GET results + history
public/
  index.html            SPA shell
  css/styles.css        Design tokens + zombie-theme + game scene CSS
  js/
    api.js              fetch-wrappers
    events.js           Client-side kopi af events (GAME_EVENTS, getGameEvent,
                        computeCumulativeHordePos, getDailyObjective)
    characters.js       CURATED_EMOJIS, CHARACTERS (10 SVG-overlevere),
                        getCharacterIndex(), renderCharacterSVG()
    utils.js            fmt(), renderGameScene(), renderEventCard(),
                        renderMissionObjective(), renderMapPanel(), ROUTE[]
    router.js           Hash-router
    app.js              Boot
    views/
      landing.js        Hero + stats + how-it-works + POV-toggle
      player-select.js  Wild card spiller vælger sig selv
      player-day.js     Spiller indtaster skridt — viser game scene med egen figur fremhævet
      leaderboard.js    Admin leaderboard
      results.js        Slutresultat med sparklines
```

## Spillogik
- Dag 1–7: alle `pending` (ingen zombie-status)
- Dag 8: bottom 5 kumulative skridt = permanent zombie (`flipped=1`)
- Dag 9-14 (spredning): find `fastestZombieDaily` (max DAGLIGE skridt blandt zombier). Enhver normal med daglige skridt < det → permanent zombie (`flipped=1`)
- **Permanent infektion** — man kan ALDRIG vende tilbage til normal
- `zombie_win`: hvis alle spillere er zombier ved `current_day` → `games.status = 'zombie_win'`
- Slutresultat: sortér efter `days_normal` DESC, tiebreak: total skridt DESC
- `recomputeDailyStatuses()` genberegner alle 140 rækker efter step-opdateringer og day advance
- `daily_status.flipped`: `1` = inficeret på DENNE specifikke dag (bruges til "INFICERET I DAG" pill)

## To POV'er
- **Admin**: Ser hele simulationen, bruger `#/game/:id/day/:n`
- **Spiller**: Wild card — vælger én spiller, sætter navn+emoji, indtaster egne skridt, bruger `#/game/:id/player/:pid/day/:n`

## Hash-router ruter (mest specifik først)
```
#/game/:id/zombie-win       — "Zombierne har vundet"-skærm
#/game/:id/player/:pid/results
#/game/:id/player/:pid/day/:n
#/game/:id/select-player
#/game/:id/results
#/game/:id/day/:n
#/
```

## Frontend-features (implementeret)
- **Profil-editor** (player-select): klik spiller → vælg navn (1-20 tegn) + emoji (20 curated) → gemmes via `PUT /api/games/:id/players/:pid/profile`
- **Fokus-tilstand**: "Alle"/"Fokus" toggle i player-day. Virker på BÅDE rangliste og kort. Normal: dig + hurtigste zombie. Zombie: dig + langsomste normale. Gemmes i `localStorage` key `focusMode_${gameId}`
  - CSS-baseret: `data-focus-mode="true"` på `#lb-rows` og `#game-scene-el`; klasser `lb-row--focus-target` og `gs-player--focus-target`
  - `getFocusTargetId(rows, playerId, isZombiePhase)` returnerer partner-ID (ikke filtrerede rækker)
  - `applyFocusMode(mode)` toggler attributten på begge elementer — ingen innerHTML-manipulation
- **Deadline-banner**: dag 2+ viser nedtælling til 10:00 AM (kun UI, server låser ikke). Dag 1 ingen deadline.
- **Infektionsrisiko-tekst**: "+X over zombierne i dag" (grøn) / "⚠ X under den hurtigste zombie" (rød) under hvert kort
- **Emoji override**: `🧟` vises for zombie-spillere i zombie-fasen (original emoji bevaret i DB)
- **Fortsæt-knap**: navigerer til `currentDay` fra server — ikke altid dag 1

## Game Scene — renderGameScene(teamTotal, teamTotalToday, day, hordePos, isZombiePhase, rows, event, currentPlayerId, focusTargetId, focusMode)
Hoved-visualiseringen. **Hver spiller har sin egen figur** positioneret på banen baseret på deres individuelle skridt.

### Nøgle-mekanik
- **Dynamisk viewport**: zoom ind på den aktuelle race-spread (min 40K steps bredde)
- **Push-apart algoritme**: sikrer minimum 5.5% mellemrum mellem figurer så de aldrig overlapper
- **Per-player horde**: `hordePos / numPlayers` normaliserer hord-positionen til individuelle steps
- **Danger zone**: rød tint fra venstre til hord-position — spillere bag horden er visuelt truet
- **currentPlayerId**: fremhæver spillerens egen figur (blå glow + ◆ i navn) — CSS klasse `gs-player--me`
- **focusTargetId + focusMode**: fokus-partner markeres med `gs-player--focus-target`; `data-focus-mode="true"` på `#game-scene-el` dæmper andre figurer via CSS
- Zone-baggrund (SVG): baseret på lederens skridt-position (6 zoner: by→forstad→bro→skov→dyb skov→militærbase)

### Karakter-illustrationer (characters.js)
- 10 håndtegnede SVG-overlevere (viewBox 48×64) i to poser: **løb** og **zombie-shamble** (foroverbøjet, arme frem, grøn hud, lysende øje, flænger i tøjet)
- Spillerens **valgte emoji bestemmer karakteren**: `getCharacterIndex(emoji, playerId)` = `CURATED_EMOJIS.indexOf(emoji) % 10`, fallback = hash af playerId. De 10 seed-emojis rammer hver sin unikke karakter
- `renderCharacterSVG(idx, { zombie })` returnerer inline SVG-streng — bruges af game scene, zombie-win skærmen og profil-editorens preview ("Overlever" / "Hvis du inficeres…")
- Kendetegn: kasket, hætte, hestehale, afro, kittel, pandebånd, langt hår, skæg, bøllehat, mohawk — 3 har rygsæk
- Figur-størrelse styres i CSS: `.gs-player-char` 32px (26px mobil), `--me` 40px; zombier får `gs-shamble` sway-animation i stedet for `gs-run`
- CURATED_EMOJIS bor nu i characters.js (IKKE player-select.js)

### Events system (lib/events.js + public/js/events.js)
- 14 forud-skrevne danske events med `hordeAdvanceOverride`
- `null` = brug default 75K/dag; override ændrer hord-hastighed den dag
- Dagsmål = `hordeAdvanceOverride * 1.3` (hold skal gå 30% mere end horden)

## Implementeret og komplet
- Deterministisk simulation med drama-check (min. 3 status-flips, dag 8–14)
- Mørkt zombie-tema (body.zombie-phase) fra dag 8, lilla accent
- 14 daglige events med mekanisk effekt på hord-hastighed
- Individuelle spiller-figurer på banen (ikke en gruppe)
- Push-apart algoritme mod overlap
- Event-card + mission objective + personlig status-banner
- Milestone badges (25K / 50K / 75K / 100K / 150K)
- sessionStorage til at tracke indsendte dage (spiller POV)
- Sparkline SVG på resultatsiden
- SVG silhouette baggrunde (foto-style toggle/prototypen er fjernet)
- SVG karakter-illustrationer i stedet for emojis på kortet (characters.js)
