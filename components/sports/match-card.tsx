import { cn } from '@/lib/utils'

export type MatchView = {
  id: string
  name: string
  league: string
  date: string
  state: 'pre' | 'in' | 'post'
  status: string
  summary?: string
  venue?: string
  competitors: { name: string; abbr?: string; logo?: string; score?: string; winner?: boolean }[]
}

function formatKickoff(date: string) {
  const d = new Date(date)
  if (Number.isNaN(+d)) return ''
  return d.toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function MatchCard({ match, sportLabel }: { match: MatchView; sportLabel?: string }) {
  const live = match.state === 'in'
  return (
    <article
      className={cn('panel flex flex-col gap-3 p-4 transition-colors', live && 'border-live/40 shadow-[0_0_0_1px_var(--live)_inset]')}
      aria-label={match.name}
    >
      <header className="flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {sportLabel ? `${sportLabel} · ` : ''}
          {match.league}
        </span>
        <span
          className={cn(
            'flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase',
            live ? 'bg-live/15 text-live' : match.state === 'post' ? 'bg-muted text-muted-foreground' : 'bg-accent/10 text-accent',
          )}
        >
          {live && <span className="size-1.5 animate-pulse rounded-full bg-live" aria-hidden />}
          {live ? 'Live' : match.state === 'post' ? 'Final' : 'Upcoming'}
        </span>
      </header>

      <ul className="flex flex-col gap-2">
        {match.competitors.map((c, i) => (
          <li key={`${c.name}-${i}`} className="flex items-center gap-3">
            {c.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.logo || "/placeholder.svg"} alt="" className="size-6 shrink-0 object-contain" loading="lazy" />
            ) : (
              <span className="flex size-6 shrink-0 items-center justify-center rounded bg-muted font-mono text-[9px] text-muted-foreground">
                {(c.abbr ?? c.name).slice(0, 3).toUpperCase()}
              </span>
            )}
            <span className={cn('min-w-0 flex-1 truncate text-sm', c.winner ? 'font-semibold text-foreground' : 'text-foreground/85')}>
              {c.name}
            </span>
            {c.score !== undefined && c.score !== '' && (
              <span className={cn('font-mono text-sm tabular-nums', c.winner ? 'font-bold text-primary' : 'text-foreground')}>
                {c.score}
              </span>
            )}
          </li>
        ))}
        {match.competitors.length === 0 && <li className="text-sm text-muted-foreground">{match.name}</li>}
      </ul>

      <footer className="flex flex-col gap-1 border-t border-border pt-2 text-xs text-muted-foreground">
        <span className={cn('font-medium', live && 'text-foreground')}>
          {match.state === 'pre' ? formatKickoff(match.date) : match.status}
        </span>
        {match.summary && <span className="line-clamp-2">{match.summary}</span>}
        {match.venue && <span className="truncate">{match.venue}</span>}
      </footer>
    </article>
  )
}
