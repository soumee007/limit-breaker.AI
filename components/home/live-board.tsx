'use client'

import { Radio, WifiOff } from 'lucide-react'
import { useLive } from '@/hooks/use-live'
import { getSport } from '@/lib/sports-catalog'
import { MatchCard } from '@/components/sports/match-card'
import { EmptyState } from '@/components/empty-state'

export function LiveBoard() {
  const { data, error, isLoading } = useLive()

  return (
    <section aria-labelledby="live-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="live-heading" className="text-xl font-bold tracking-tight">
            Live across the globe
          </h2>
          <p className="text-sm text-muted-foreground">In-progress matches from verified feeds. Refreshes every 20 seconds.</p>
        </div>
        {data && (
          <span className="font-mono text-xs text-muted-foreground">
            Updated {new Date(data.fetchedAt).toLocaleTimeString()}
          </span>
        )}
      </div>

      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="panel h-40 animate-pulse" />
          ))}
        </div>
      )}

      {error && <EmptyState icon={WifiOff} title="Feeds unreachable" description="We could not reach the live data providers. Retrying automatically." />}

      {data && data.live.length === 0 && (
        <EmptyState
          icon={Radio}
          title="No matches in progress right now"
          description="Nothing is live on the connected feeds at this moment. We never simulate live results, so this board stays empty until a real match starts."
        />
      )}

      {data && data.live.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.live.map((m) => (
            <MatchCard key={`${m.sport}-${m.id}`} match={m} sportLabel={getSport(m.sport)?.name} />
          ))}
        </div>
      )}

      {data && data.recent.length > 0 && (
        <div className="flex flex-col gap-3 pt-4">
          <h3 className="text-sm font-semibold text-muted-foreground">Latest final results</h3>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {data.recent.slice(0, 8).map((m) => (
              <MatchCard key={`r-${m.sport}-${m.id}`} match={m} sportLabel={getSport(m.sport)?.name} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
