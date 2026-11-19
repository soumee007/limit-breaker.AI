import 'server-only'
import type { League } from './sports-catalog'

const BASE = 'https://site.api.espn.com/apis/site/v2/sports'

export type MatchState = 'pre' | 'in' | 'post'

export type Competitor = {
  name: string
  abbr?: string
  logo?: string
  score?: string
  winner?: boolean
  detail?: string
}

export type Match = {
  id: string
  name: string
  league: string
  date: string
  state: MatchState
  status: string
  summary?: string
  venue?: string
  competitors: Competitor[]
  source: 'ESPN'
}

export type NewsItem = {
  id: string
  headline: string
  description?: string
  published: string
  url?: string
  image?: string
}

export type FeedResult<T> = { ok: true; data: T; fetchedAt: string } | { ok: false; error: string; fetchedAt: string }

/* eslint-disable @typescript-eslint/no-explicit-any */
function toState(s: any): MatchState {
  const st = s?.type?.state ?? s?.state
  return st === 'in' || st === 'post' ? st : 'pre'
}

function mapCompetitor(c: any): Competitor {
  const team = c.team ?? {}
  const athlete = c.athlete ?? {}
  const lineScores = Array.isArray(c.linescores) ? c.linescores : []
  const tennisSets = lineScores.length && !c.score ? lineScores.map((l: any) => l.value).join(' ') : undefined
  return {
    name: team.displayName ?? athlete.displayName ?? c.displayName ?? 'TBD',
    abbr: team.abbreviation ?? athlete.shortName,
    logo: team.logo ?? athlete.flag?.href,
    score: typeof c.score === 'object' ? c.score?.displayValue : (c.score ?? tennisSets),
    winner: c.winner === true,
  }
}

function mapCompetition(event: any, comp: any, leagueName: string, nameOverride?: string): Match {
  const raw = Array.isArray(comp?.competitors) ? comp.competitors : []
  const sorted = raw.length > 2 ? [...raw].sort((a: any, b: any) => (a.order ?? 999) - (b.order ?? 999)).slice(0, 5) : raw
  const competitors = raw.length === 2 ? [...raw].sort((a: any) => (a.homeAway === 'home' ? 1 : -1)) : sorted
  const status = comp?.status ?? event?.status
  return {
    id: String(comp?.id ?? event?.id),
    name: nameOverride ?? event?.name ?? 'Event',
    league: leagueName,
    date: comp?.date ?? event?.date,
    state: toState(status),
    status: status?.type?.shortDetail ?? status?.type?.detail ?? status?.detail ?? 'Scheduled',
    summary: status?.summary ?? comp?.note ?? undefined,
    venue: comp?.venue?.fullName ?? event?.venue?.displayName,
    competitors: competitors.map(mapCompetitor),
    source: 'ESPN',
  }
}

function normalizeScoreboard(json: any, fallbackLeague: string): Match[] {
  const leagueName = json?.leagues?.[0]?.name ?? fallbackLeague
  const events: any[] = Array.isArray(json?.events) ? json.events : []
  const out: Match[] = []
  for (const event of events) {
    if (Array.isArray(event.groupings) && event.groupings.length) {
      for (const g of event.groupings) {
        for (const comp of g.competitions ?? []) {
          out.push(mapCompetition(event, comp, leagueName, `${event.name} · ${g.grouping?.displayName ?? ''}`.trim()))
        }
      }
      continue
    }
    const comps: any[] = Array.isArray(event.competitions) ? event.competitions : []
    const main = comps.find((c) => Array.isArray(c.competitors) && c.competitors.length) ?? comps.at(-1)
    if (main) out.push(mapCompetition(event, main, leagueName))
  }
  return out
}

function normalizeCricket(json: any): Match[] {
  const out: Match[] = []
  for (const block of json?.scores ?? []) {
    const leagueName = block?.leagues?.[0]?.name ?? 'Cricket'
    for (const event of block?.events ?? []) {
      const comp = event?.competitions?.[0]
      if (comp) out.push(mapCompetition(event, comp, leagueName))
    }
  }
  return out
}

const STATE_ORDER: Record<MatchState, number> = { in: 0, pre: 1, post: 2 }

export async function fetchMatches(league: League): Promise<FeedResult<Match[]>> {
  const fetchedAt = new Date().toISOString()
  const url = league.kind === 'cricket' ? `${BASE}/cricket/scorepanel` : `${BASE}/${league.path}/scoreboard`
  try {
    const res = await fetch(url, { next: { revalidate: 15 } })
    if (!res.ok) return { ok: false, error: `Feed responded ${res.status}`, fetchedAt }
    const json = await res.json()
    const data = league.kind === 'cricket' ? normalizeCricket(json) : normalizeScoreboard(json, league.label)
    data.sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state] || +new Date(a.date) - +new Date(b.date))
    return { ok: true, data, fetchedAt }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Feed unreachable', fetchedAt }
  }
}

export async function fetchNews(league: League): Promise<FeedResult<NewsItem[]>> {
  const fetchedAt = new Date().toISOString()
  if (league.kind === 'cricket') return { ok: true, data: [], fetchedAt }
  try {
    const res = await fetch(`${BASE}/${league.path}/news?limit=6`, { next: { revalidate: 300 } })
    if (!res.ok) return { ok: false, error: `Feed responded ${res.status}`, fetchedAt }
    const json = await res.json()
    const data: NewsItem[] = (json?.articles ?? []).map((a: any, i: number) => ({
      id: String(a.dataSourceIdentifier ?? a.id ?? i),
      headline: a.headline,
      description: a.description,
      published: a.published,
      url: a.links?.web?.href,
      image: a.images?.[0]?.url,
    }))
    return { ok: true, data, fetchedAt }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Feed unreachable', fetchedAt }
  }
}
