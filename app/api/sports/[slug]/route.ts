import { NextResponse } from 'next/server'
import { getSport } from '@/lib/sports-catalog'
import { fetchMatches, fetchNews } from '@/lib/espn'

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const sport = getSport(slug)
  if (!sport) return NextResponse.json({ error: 'Unknown sport' }, { status: 404 })

  const leagueId = new URL(req.url).searchParams.get('league')
  const league = sport.leagues.find((l) => l.id === leagueId) ?? sport.leagues[0]
  if (!league) {
    return NextResponse.json({ connected: false, note: sport.dataNote ?? 'No verified feed connected.' })
  }

  const [matches, news] = await Promise.all([fetchMatches(league), fetchNews(league)])
  return NextResponse.json({ connected: true, league, matches, news })
}
