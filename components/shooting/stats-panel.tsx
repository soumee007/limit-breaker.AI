import { type Discipline, type GroupStats, type Shot, biasDescription, decimalScore, seriesOf } from '@/lib/shooting'
import { cn } from '@/lib/utils'

export function StatsPanel({ discipline, shots, stats }: { discipline: Discipline; shots: Shot[]; stats: GroupStats | null }) {
  if (!stats) return null
  const series = seriesOf(shots, 10)
  const proj = Math.round(stats.average * discipline.matchShots * 10) / 10

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Big label="Total (decimal)" value={stats.totalDecimal.toFixed(1)} accent />
        <Big label="Total (integer)" value={String(stats.totalInteger)} />
        <Big label="Average" value={stats.average.toFixed(2)} />
        <Big label="Inner tens" value={String(stats.innerTens)} />
        <Big label="Extreme spread" value={`${stats.extremeSpread.toFixed(1)} mm`} />
        <Big label="Mean radius" value={`${stats.meanRadius.toFixed(2)} mm`} />
        <Big label="Best / worst" value={`${stats.best.toFixed(1)} / ${stats.worst.toFixed(1)}`} />
        <Big label={`Pace → ${discipline.matchShots}`} value={proj.toFixed(1)} />
      </dl>

      <p className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
        <span className="font-semibold text-primary">MPI</span>{' '}
        <span className="font-mono">
          ({stats.mpiX >= 0 ? '+' : ''}
          {stats.mpiX.toFixed(2)}, {stats.mpiY >= 0 ? '+' : ''}
          {stats.mpiY.toFixed(2)}) mm
        </span>{' '}
        — {biasDescription(stats.mpiX, stats.mpiY, discipline.ringWidth * 0.25)}.
      </p>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Series</h3>
        <ol className="flex flex-col gap-1.5">
          {series.map((s, i) => {
            const total = Math.round(s.reduce((a, sh) => a + decimalScore(discipline, sh.x, sh.y), 0) * 10) / 10
            return (
              <li key={i} className="flex items-center gap-3 rounded-md bg-muted/50 px-3 py-2">
                <span className="w-8 font-mono text-xs text-muted-foreground">S{i + 1}</span>
                <span className="flex flex-1 flex-wrap gap-1">
                  {s.map((sh) => {
                    const sc = decimalScore(discipline, sh.x, sh.y)
                    return (
                      <span
                        key={sh.id}
                        className={cn(
                          'rounded px-1.5 font-mono text-xs tabular-nums',
                          sc >= 10.5 ? 'bg-primary/20 text-primary' : sc >= 10 ? 'bg-accent/15 text-accent' : 'text-muted-foreground',
                        )}
                      >
                        {sc.toFixed(1)}
                      </span>
                    )
                  })}
                </span>
                <span className="font-mono text-sm font-bold tabular-nums">{total.toFixed(1)}</span>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

function Big({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg bg-muted/60 p-3">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className={cn('font-mono text-lg font-bold tabular-nums', accent && 'text-primary')}>{value}</dd>
    </div>
  )
}
