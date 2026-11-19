'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { CalendarX, Newspaper, PlugZap, Sparkles, WifiOff } from 'lucide-react'
import type { League } from '@/lib/sports-catalog'
import { fetcher } from '@/hooks/use-live'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/empty-state'
import { MatchCard, type MatchView } from './match-card'

type Feed<T> = { ok: true; data: T; fetchedAt: string } | { ok: false; error: string; fetchedAt: string }
type News = { id: string; headline: string; description?: string; published: string; url?: string; image?: string }
type SportResponse =
  | { connected: false; note: string }
  | { connected: true; league: League; matches: Feed<MatchView[]>; news: Feed<News[]> }

export function SportWorkspace({
  slug,
  name,
  leagues,
  dataNote,
}: {
  slug: string
  name: string
  leagues: League[]
  dataNote?: string
}) {
  const [leagueId, setLeagueId] = useState(leagues[0]?.id)
  const { data, error, isLoading } = useSWR<SportResponse>(
    leagues.length ? `/api/sports/${slug}?league=${leagueId}` : null,
    fetcher,
    { refreshInterval: 15000, keepPreviousData: true },
  )

  if (!leagues.length) {
    return (
      <EmptyState
        icon={PlugZap}
        title={`No verified ${name} feed connected`}
        description={dataNote ?? 'Connect a licensed data provider to enable live results for this sport.'}
      >
        <Button render={<Link href="/coach" />} nativeButton={false} variant="outline" size="sm">
          Ask LIMIT BREAKER AI for a training plan
        </Button>
      </EmptyState>
    )
  }

  const matches = data?.connected && data.matches.ok ? data.matches.data : []
  const live = matches.filter((m) => m.state === 'in')
  const upcoming = matches.filter((m) => m.state === 'pre')
  const finals = matches.filter((m) => m.state === 'post')
  const news = data?.connected && data.news.ok ? data.news.data : []

  return (
    <div className="flex flex-col gap-8">
      {leagues.length > 1 && (
        <div role="tablist" aria-label="Competitions" className="flex gap-2 overflow-x-auto pb-1">
          {leagues.map((l) => (
            <button
              key={l.id}
              role="tab"
              aria-selected={l.id === leagueId}
              onClick={() => setLeagueId(l.id)}
              className={cn(
                'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
                l.id === leagueId
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground',
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}

      <dl className="grid grid-cols-3 gap-3">
        {[
          { label: 'Live', value: live.length, tone: 'text-live' },
          { label: 'Upcoming', value: upcoming.length, tone: 'text-accent' },
          { label: 'Final', value: finals.length, tone: 'text-primary' },
        ].map((s) => (
          <div key={s.label} className="panel p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{s.label}</dt>
            <dd className={cn('mt-1 font-mono text-3xl font-bold tabular-nums', s.tone)}>{data ? s.value : '—'}</dd>
          </div>
        ))}
      </dl>

      {isLoading && !data && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="panel h-40 animate-pulse" />
          ))}
        </div>
      )}

      {(error || (data?.connected && !data.matches.ok)) && (
        <EmptyState icon={WifiOff} title="Feed temporarily unavailable" description="The provider did not respond. Retrying automatically every 15 seconds." />
      )}

      {data?.connected && data.matches.ok && matches.length === 0 && (
        <EmptyState
          icon={CalendarX}
          title="No fixtures on the feed right now"
          description={`The ${data.league.label} feed has no scheduled, live or recently completed events in the current window.`}
        />
      )}

      {[
        { title: 'Live now', items: live },
        { title: 'Upcoming', items: upcoming },
        { title: 'Results', items: finals },
      ]
        .filter((g) => g.items.length)
        .map((g) => (
          <section key={g.title} className="flex flex-col gap-3" aria-label={g.title}>
            <h2 className="text-lg font-bold tracking-tight">{g.title}</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {g.items.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          </section>
        ))}

      {news.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="news-heading">
          <h2 id="news-heading" className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <Newspaper className="size-4 text-accent" aria-hidden /> Latest news
          </h2>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {news.map((n) => (
              <li key={n.id}>
                <a
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="panel flex h-full flex-col overflow-hidden transition-colors hover:border-accent/50"
                >
                  {n.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={n.image || "/placeholder.svg"} alt="" className="aspect-video w-full object-cover" loading="lazy" />
                  )}
                  <div className="flex flex-col gap-2 p-4">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {new Date(n.published).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-pretty text-sm font-semibold leading-snug">{n.headline}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
        <span>Source: ESPN public scoreboard feed · refreshes every 15s</span>
        <Link href="/coach" className="flex items-center gap-1.5 font-medium text-primary hover:underline">
          <Sparkles className="size-3.5" aria-hidden /> Analyse with LIMIT BREAKER AI
        </Link>
      </div>
    </div>
  )
}
