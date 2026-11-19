import { NextResponse } from 'next/server'
import { LIVE_TICKER_FEEDS } from '@/lib/sports-catalog'
import { fetchMatches } from '@/lib/espn'

export async function GET() {
  const results = await Promise.all(
    LIVE_TICKER_FEEDS.map(async ({ sport, league }) => ({ sport, league, result: await fetchMatches(league) })),
  )
  const live = results.flatMap(({ sport, result }) =>
    result.ok ? result.data.filter((m) => m.state === 'in').map((m) => ({ ...m, sport })) : [],
  )
  const recent = results.flatMap(({ sport, result }) =>
    result.ok ? result.data.filter((m) => m.state === 'post').slice(0, 2).map((m) => ({ ...m, sport })) : [],
  )
  const feedsOnline = results.filter((r) => r.result.ok).length
  return NextResponse.json({
    live,
    recent,
    feedsOnline,
    feedsTotal: results.length,
    fetchedAt: new Date().toISOString(),
  })
}
