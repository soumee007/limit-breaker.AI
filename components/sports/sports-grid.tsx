import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SPORTS, type SportCategory } from '@/lib/sports-catalog'
import { cn } from '@/lib/utils'

const ORDER: SportCategory[] = ['Team', 'Racket', 'Precision', 'Combat', 'Endurance', 'Individual']

export function SportsGrid({ grouped = false }: { grouped?: boolean }) {
  const groups = grouped
    ? ORDER.map((cat) => ({ cat, items: SPORTS.filter((s) => s.category === cat) })).filter((g) => g.items.length)
    : [{ cat: null, items: SPORTS }]

  return (
    <div className="flex flex-col gap-8">
      {groups.map((g) => (
        <div key={g.cat ?? 'all'} className="flex flex-col gap-3">
          {g.cat && <h2 className="font-mono text-xs tracking-[0.25em] text-muted-foreground">{g.cat.toUpperCase()} SPORTS</h2>}
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {g.items.map((s) => {
              const href = s.slug === 'shooting' ? '/shooting' : `/sports/${s.slug}`
              const connected = s.leagues.length > 0 || s.slug === 'shooting'
              return (
                <li key={s.slug}>
                  <Link
                    href={href}
                    className="panel group flex h-full flex-col gap-3 p-4 transition-colors hover:border-primary/50 hover:bg-card"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-base font-bold leading-tight">{s.name}</span>
                      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden />
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">{s.tagline}</p>
                    <span
                      className={cn(
                        'mt-auto w-fit rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase',
                        connected ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {s.slug === 'shooting'
                        ? 'Your hardware'
                        : connected
                          ? `${s.leagues.length} live feed${s.leagues.length > 1 ? 's' : ''}`
                          : 'Provider required'}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
