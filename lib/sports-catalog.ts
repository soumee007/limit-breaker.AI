export type FeedKind = 'scoreboard' | 'cricket'

export type League = {
  id: string
  label: string
  path: string
  kind?: FeedKind
}

export type SportCategory = 'Team' | 'Racket' | 'Combat' | 'Precision' | 'Endurance' | 'Individual'

export type Sport = {
  slug: string
  name: string
  category: SportCategory
  tagline: string
  leagues: League[]
  dataNote?: string
}

export const SPORTS: Sport[] = [
  {
    slug: 'cricket',
    name: 'Cricket',
    category: 'Team',
    tagline: 'Tests, ODIs, T20 leagues worldwide',
    leagues: [{ id: 'all', label: 'All live competitions', path: 'cricket', kind: 'cricket' }],
  },
  {
    slug: 'football',
    name: 'Football',
    category: 'Team',
    tagline: 'Club and international football',
    leagues: [
      { id: 'eng.1', label: 'Premier League', path: 'soccer/eng.1' },
      { id: 'uefa.champions', label: 'Champions League', path: 'soccer/uefa.champions' },
      { id: 'esp.1', label: 'LALIGA', path: 'soccer/esp.1' },
      { id: 'ita.1', label: 'Serie A', path: 'soccer/ita.1' },
      { id: 'ger.1', label: 'Bundesliga', path: 'soccer/ger.1' },
      { id: 'fra.1', label: 'Ligue 1', path: 'soccer/fra.1' },
      { id: 'ind.1', label: 'Indian Super League', path: 'soccer/ind.1' },
      { id: 'usa.1', label: 'MLS', path: 'soccer/usa.1' },
      { id: 'fifa.world', label: 'FIFA World Cup', path: 'soccer/fifa.world' },
    ],
  },
  {
    slug: 'basketball',
    name: 'Basketball',
    category: 'Team',
    tagline: 'NBA, WNBA and NCAA',
    leagues: [
      { id: 'nba', label: 'NBA', path: 'basketball/nba' },
      { id: 'wnba', label: 'WNBA', path: 'basketball/wnba' },
      { id: 'ncaam', label: 'NCAA Men', path: 'basketball/mens-college-basketball' },
    ],
  },
  {
    slug: 'volleyball',
    name: 'Volleyball',
    category: 'Team',
    tagline: 'Collegiate volleyball',
    leagues: [
      { id: 'ncaaw', label: 'NCAA Women', path: 'volleyball/womens-college-volleyball' },
      { id: 'ncaam', label: 'NCAA Men', path: 'volleyball/mens-college-volleyball' },
    ],
  },
  {
    slug: 'tennis',
    name: 'Tennis',
    category: 'Racket',
    tagline: 'ATP and WTA tours',
    leagues: [
      { id: 'atp', label: 'ATP', path: 'tennis/atp' },
      { id: 'wta', label: 'WTA', path: 'tennis/wta' },
    ],
  },
  {
    slug: 'badminton',
    name: 'Badminton',
    category: 'Racket',
    tagline: 'BWF World Tour',
    leagues: [],
    dataNote: 'BWF does not publish a public live-score API. Connect a licensed BWF data partner to enable live results.',
  },
  {
    slug: 'ice-hockey',
    name: 'Ice Hockey',
    category: 'Team',
    tagline: 'NHL',
    leagues: [{ id: 'nhl', label: 'NHL', path: 'hockey/nhl' }],
  },
  {
    slug: 'field-hockey',
    name: 'Field Hockey',
    category: 'Team',
    tagline: 'Collegiate field hockey',
    leagues: [{ id: 'ncaaw', label: 'NCAA Women', path: 'field-hockey/womens-college-field-hockey' }],
    dataNote: 'FIH Pro League data requires a licensed FIH data partner.',
  },
  {
    slug: 'rugby',
    name: 'Rugby',
    category: 'Team',
    tagline: 'Union internationals and clubs',
    leagues: [
      { id: '164205', label: 'Rugby World Cup', path: 'rugby/164205' },
      { id: '180659', label: 'Six Nations', path: 'rugby/180659' },
      { id: '267979', label: 'Premiership', path: 'rugby/267979' },
      { id: '242041', label: 'Super Rugby Pacific', path: 'rugby/242041' },
    ],
  },
  {
    slug: 'american-football',
    name: 'American Football',
    category: 'Team',
    tagline: 'NFL and NCAA',
    leagues: [
      { id: 'nfl', label: 'NFL', path: 'football/nfl' },
      { id: 'ncaaf', label: 'NCAA Football', path: 'football/college-football' },
    ],
  },
  {
    slug: 'baseball',
    name: 'Baseball',
    category: 'Team',
    tagline: 'Major League Baseball',
    leagues: [{ id: 'mlb', label: 'MLB', path: 'baseball/mlb' }],
  },
  {
    slug: 'combat',
    name: 'MMA',
    category: 'Combat',
    tagline: 'UFC and PFL fight cards',
    leagues: [
      { id: 'ufc', label: 'UFC', path: 'mma/ufc' },
      { id: 'pfl', label: 'PFL', path: 'mma/pfl' },
    ],
  },
  {
    slug: 'golf',
    name: 'Golf',
    category: 'Precision',
    tagline: 'PGA Tour leaderboards',
    leagues: [{ id: 'pga', label: 'PGA Tour', path: 'golf/pga' }],
  },
  {
    slug: 'motorsport',
    name: 'Formula 1',
    category: 'Endurance',
    tagline: 'Grand Prix weekends',
    leagues: [{ id: 'f1', label: 'Formula 1', path: 'racing/f1' }],
  },
  {
    slug: 'shooting',
    name: 'Shooting',
    category: 'Precision',
    tagline: '10m Air Rifle, Air Pistol, 50m Rifle',
    leagues: [],
    dataNote: 'Shooting analytics run on your own electronic target, camera and sensor data in the Shooting Lab.',
  },
  {
    slug: 'archery',
    name: 'Archery',
    category: 'Precision',
    tagline: 'Recurve and compound',
    leagues: [],
    dataNote: 'World Archery results require a licensed data feed.',
  },
  {
    slug: 'athletics',
    name: 'Athletics',
    category: 'Endurance',
    tagline: 'Track, field and road',
    leagues: [],
    dataNote: 'World Athletics does not provide a public live-results API. Connect a licensed timing provider.',
  },
  {
    slug: 'swimming',
    name: 'Swimming',
    category: 'Endurance',
    tagline: 'Pool and open water',
    leagues: [],
    dataNote: 'World Aquatics results require a licensed timing provider (e.g. Omega).',
  },
  {
    slug: 'cycling',
    name: 'Cycling',
    category: 'Endurance',
    tagline: 'Road, track and MTB',
    leagues: [],
    dataNote: 'UCI race data requires a licensed provider.',
  },
  {
    slug: 'boxing',
    name: 'Boxing',
    category: 'Combat',
    tagline: 'Professional and Olympic boxing',
    leagues: [],
    dataNote: 'No verified public boxing results feed is connected.',
  },
  {
    slug: 'wrestling',
    name: 'Wrestling',
    category: 'Combat',
    tagline: 'Freestyle and Greco-Roman',
    leagues: [],
    dataNote: 'United World Wrestling results require a licensed data feed.',
  },
  {
    slug: 'gymnastics',
    name: 'Gymnastics',
    category: 'Individual',
    tagline: 'Artistic and rhythmic',
    leagues: [],
    dataNote: 'FIG scoring data requires a licensed data feed.',
  },
]

export function getSport(slug: string) {
  return SPORTS.find((s) => s.slug === slug)
}

export const LIVE_TICKER_FEEDS: { sport: string; league: League }[] = SPORTS.filter((s) =>
  ['cricket', 'football', 'basketball', 'tennis', 'ice-hockey', 'rugby', 'american-football', 'baseball'].includes(s.slug),
).flatMap((s) => s.leagues.slice(0, 2).map((league) => ({ sport: s.slug, league })))
