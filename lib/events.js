const HORDE_DAILY_ADVANCE = 75_000;

const EVENTS = [
  {
    day: 1,
    type: 'narrative',
    title: 'UDBRUDDET STARTER',
    subtitle: 'Dag 1 — Kom væk fra kontoret',
    desc: 'Nyheder om et mystisk virus spredes med lynets hast. Myndighederne opfordrer til bevægelse — de aktive overlever. Saml holdet og evakuér nu.',
    icon: '☣️',
    hordeAdvanceOverride: null,
  },
  {
    day: 2,
    type: 'resource',
    title: 'GENFORSYNING FUNDET',
    subtitle: 'Forladt varehus opdaget på ruten',
    desc: 'En gruppe overlevende har fundet et forladt varehus med forsyninger. Nyheden motiverer holdet. Hordet er midlertidigt desorienteret og rykker langsommere.',
    icon: '📦',
    hordeAdvanceOverride: 50_000,
  },
  {
    day: 3,
    type: 'threat',
    title: 'ZOMBIE-STORME',
    subtitle: 'Massiv horde-aktivitet registreret',
    desc: 'Radarsignaler bekræfter: en massiv zombie-storme er i fuld fremrykning. Horden er samlet og i sprint. Der er ingen tid at spilde — BEVÆG JER NU.',
    icon: '🌊',
    hordeAdvanceOverride: 110_000,
  },
  {
    day: 4,
    type: 'threat',
    title: 'ØDELAGTE VEJE',
    subtitle: 'Primær rute blokeret — omvej nødvendig',
    desc: 'Broen på den direkte rute er kollapset. I skal tage den lange omvej gennem udkanten. Ekstra distance kræves. Horden bruger forvirringen til at indhente.',
    icon: '🚧',
    hordeAdvanceOverride: 85_000,
  },
  {
    day: 5,
    type: 'resource',
    title: 'MILITÆR-KONVOJ SPOTTED',
    subtitle: 'Forstærkning distraherer hordet',
    desc: 'En militærkonvoj er set i horisonten. Zombierne angriber konvojen og er kortvarigt distraheret. Nyheden giver holdet et moralboost. Benyt vinduet.',
    icon: '🚁',
    hordeAdvanceOverride: 55_000,
  },
  {
    day: 6,
    type: 'narrative',
    title: 'OVERLEVENDE TILSLUTTER SIG',
    subtitle: '3 overlevende fundet ved Rådhuset',
    desc: 'I møder en gruppe overlevende fra nabobyen. Deres historier er chokerende. En af dem kender en hemmelig vej mod militærbasen. De slutter sig til holdet.',
    icon: '👥',
    hordeAdvanceOverride: null,
  },
  {
    day: 7,
    type: 'narrative',
    title: 'STILLE INDEN STORMEN',
    subtitle: 'Tilsyneladende ro — men for hvem?',
    desc: 'En mærkelig stilhed har sænket sig over området. Ingen zombier i sigte. Alle ved det: i morgen afslører spillet hvem der har styrken til at overleve.',
    icon: '🌫️',
    hordeAdvanceOverride: null,
  },
  {
    day: 8,
    type: 'threat',
    title: 'SMITTEBØLGEN RAMMER',
    subtitle: '⚠️ ZOMBIE-FASE AKTIVERET',
    desc: 'De 5 svageste er smittede. Alt ændrer sig nu. De smittede kæmper for at vende tilbage — de raske kæmper for at holde deres plads. Ingen er sikre fra nu af.',
    icon: '🧟',
    hordeAdvanceOverride: 90_000,
  },
  {
    day: 9,
    type: 'threat',
    title: 'HORDEN TÆTNER RÆKKERNE',
    subtitle: 'KRITISK — alle til stations',
    desc: 'Horden er samlet og i fuld fremrykning. De raske er kun én dårlig dag fra at blive smittede. Zombierne ved at de er tæt på at indhente. GÅ MERE END NOGENSINDE.',
    icon: '💀',
    hordeAdvanceOverride: 115_000,
  },
  {
    day: 10,
    type: 'resource',
    title: 'MILITÆRPOST FUNDET',
    subtitle: 'Beskyttelse og taktisk pause',
    desc: 'I finder en forladt militærpost med ammunition og medicin. Efterladte fælder bremser hordet markant. Benyt pauserne til at genvinde fodfæste og komme tilbage.',
    icon: '🏕️',
    hordeAdvanceOverride: 45_000,
  },
  {
    day: 11,
    type: 'threat',
    title: 'HORDET STORMER SKOVEN',
    subtitle: 'KRITISK — skovpassagen er belejret',
    desc: 'Horden har omringet skovpassagen. Den eneste vej igennem kræver koordineret maksimalindsats. Alle spillere skal præstere — ingen undtagelser. Nu.',
    icon: '🔥',
    hordeAdvanceOverride: 110_000,
  },
  {
    day: 12,
    type: 'resource',
    title: 'EVAKUERINGSHELIKOPTERE SPOTTED',
    subtitle: 'Militærbasen er inden for rækkevidde',
    desc: 'Helikoptere ses cirklere over militærbasen. Redningen er mulig — hvis I når derhen i tide. Horden er desorienteret af signalerne og bevæger sig langsomt.',
    icon: '🚁',
    hordeAdvanceOverride: 40_000,
  },
  {
    day: 13,
    type: 'threat',
    title: 'HORDETS SIDSTE FREMSTØD',
    subtitle: 'FINALE — hold jer ikke tilbage',
    desc: 'Hordet gør sit allersidste desperate forsøg på at indhente jer. I er tæt på militærbasen. GIV ALT HVAD I HAR — ingen kræfter i reserve.',
    icon: '⚡',
    hordeAdvanceOverride: 105_000,
  },
  {
    day: 14,
    type: 'narrative',
    title: 'EVAKUERING',
    subtitle: 'Den afgørende og sidste dag',
    desc: 'Dette er den sidste dag. Militærbasen er inden for rækkevidde. Uanset hvad der sker her — I har overlevet zombie-udbruddet. Gå jeres allerbedste. Det her er historien I fortæller.',
    icon: '🏁',
    hordeAdvanceOverride: null,
  },
];

function getEventForDay(day) {
  return EVENTS.find(e => e.day === day) || null;
}

function getCumulativeHordePos(upToDay) {
  let pos = 0;
  for (let d = 1; d <= upToDay; d++) {
    const ev = EVENTS.find(e => e.day === d);
    pos += ev?.hordeAdvanceOverride ?? HORDE_DAILY_ADVANCE;
  }
  return pos;
}

module.exports = { EVENTS, getEventForDay, getCumulativeHordePos, HORDE_DAILY_ADVANCE };
