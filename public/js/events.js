/* Client-side mirror of lib/events.js */
const HORDE_DAILY_ADVANCE = 75_000;

const GAME_EVENTS = [
  { day:1,  type:'narrative', title:'UDBRUDDET STARTER',        subtitle:'Dag 1 — Kom væk fra kontoret',              icon:'☣️',  hordeAdvanceOverride:null },
  { day:2,  type:'resource',  title:'GENFORSYNING FUNDET',      subtitle:'Forladt varehus opdaget på ruten',           icon:'📦',  hordeAdvanceOverride:50_000 },
  { day:3,  type:'threat',    title:'ZOMBIE-STORME',            subtitle:'Massiv horde-aktivitet registreret',         icon:'🌊',  hordeAdvanceOverride:110_000 },
  { day:4,  type:'threat',    title:'ØDELAGTE VEJE',            subtitle:'Primær rute blokeret — omvej nødvendig',     icon:'🚧',  hordeAdvanceOverride:85_000 },
  { day:5,  type:'resource',  title:'MILITÆR-KONVOJ SPOTTED',   subtitle:'Forstærkning distraherer hordet',            icon:'🚁',  hordeAdvanceOverride:55_000 },
  { day:6,  type:'narrative', title:'OVERLEVENDE TILSLUTTER SIG',subtitle:'3 overlevende fundet ved Rådhuset',        icon:'👥',  hordeAdvanceOverride:null },
  { day:7,  type:'narrative', title:'STILLE INDEN STORMEN',     subtitle:'Tilsyneladende ro — men for hvem?',         icon:'🌫️', hordeAdvanceOverride:null },
  { day:8,  type:'threat',    title:'SMITTEBØLGEN RAMMER',      subtitle:'⚠️ ZOMBIE-FASE AKTIVERET',                  icon:'🧟',  hordeAdvanceOverride:90_000 },
  { day:9,  type:'threat',    title:'HORDEN TÆTNER RÆKKERNE',   subtitle:'KRITISK — alle til stations',               icon:'💀',  hordeAdvanceOverride:115_000 },
  { day:10, type:'resource',  title:'MILITÆRPOST FUNDET',       subtitle:'Beskyttelse og taktisk pause',              icon:'🏕️', hordeAdvanceOverride:45_000 },
  { day:11, type:'threat',    title:'HORDET STORMER SKOVEN',    subtitle:'KRITISK — skovpassagen er belejret',        icon:'🔥',  hordeAdvanceOverride:110_000 },
  { day:12, type:'resource',  title:'EVAKUERINGSHELIKOPTERE',   subtitle:'Militærbasen er inden for rækkevidde',      icon:'🚁',  hordeAdvanceOverride:40_000 },
  { day:13, type:'threat',    title:'HORDETS SIDSTE FREMSTØD',  subtitle:'FINALE — hold jer ikke tilbage',            icon:'⚡',  hordeAdvanceOverride:105_000 },
  { day:14, type:'narrative', title:'EVAKUERING',               subtitle:'Den afgørende og sidste dag',               icon:'🏁',  hordeAdvanceOverride:null },
];

function getGameEvent(day) {
  return GAME_EVENTS.find(e => e.day === day) || null;
}

function computeCumulativeHordePos(upToDay) {
  let pos = 0;
  for (let d = 1; d <= upToDay; d++) {
    const ev = GAME_EVENTS[d - 1];
    pos += ev?.hordeAdvanceOverride ?? HORDE_DAILY_ADVANCE;
  }
  return pos;
}

function getDailyObjective(event) {
  const advance = event?.hordeAdvanceOverride ?? HORDE_DAILY_ADVANCE;
  return Math.ceil(advance * 1.3);
}
