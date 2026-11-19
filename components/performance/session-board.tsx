'use client'

import Link from 'next/link'
import { ClipboardList, Sparkles, Trash2 } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'
import { exerciseName, summarize } from '@/lib/exercises'
import { useSessions } from '@/hooks/use-sessions'

export function SessionBoard() {
  const { sessions, remove } = useSessions()

  const athletes = Object.values(
    sessions.reduce<Record<string, { name: string; sessions: number; reps: number; clean: number }>>((acc, s) => {
      const a = (acc[s.athlete] ??= { name: s.athlete, sessions: 0, reps: 0, clean: 0 })
      a.sessions += 1
      a.reps += s.reps.length
      a.clean += s.reps.filter((r) => !r.formIssue).length
      return acc
    }, {}),
  ).sort((a, b) => b.reps - a.reps)

  if (sessions.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No measured sessions yet"
        description="Run a live tracking session above. Every rep, depth angle and form flag is recorded from the camera — nothing is estimated or pre-filled."
      />
    )
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <section aria-labelledby="sessions-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="sessions-heading" className="text-sm font-bold tracking-widest">
            SESSION LOG
          </h2>
          <Button size="sm" variant="outline" render={<Link href="/coach" />} nativeButton={false}>
            <Sparkles aria-hidden /> Ask LIMIT BREAKER AI
          </Button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Athlete</th>
                <th className="px-4 py-3 font-medium">Exercise</th>
                <th className="px-4 py-3 text-right font-medium">Reps</th>
                <th className="px-4 py-3 text-right font-medium">Reps/min</th>
                <th className="px-4 py-3 text-right font-medium">Clean form</th>
                <th className="px-4 py-3 text-right font-medium">Tempo consist.</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-mono tabular-nums">
              {sessions.map((s) => {
                const m = summarize(s)
                return (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-sans font-medium">{s.athlete}</td>
                    <td className="px-4 py-3 font-sans text-muted-foreground">{exerciseName(s.exercise)}</td>
                    <td className="px-4 py-3 text-right">{m.reps}</td>
                    <td className="px-4 py-3 text-right">{m.repsPerMin.toFixed(1)}</td>
                    <td className="px-4 py-3 text-right">{Math.round(m.formRate * 100)}%</td>
                    <td className="px-4 py-3 text-right">{Math.round(m.tempoConsistency * 100)}%</td>
                    <td className="px-2 py-3 text-right">
                      <Button size="icon-sm" variant="ghost" onClick={() => remove(s.id)} aria-label={`Delete ${s.athlete} session`}>
                        <Trash2 aria-hidden />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          Sessions live in this browser tab until a database is connected for persistent athlete history.
        </p>
      </section>

      <section aria-labelledby="compare-heading" className="flex flex-col gap-3">
        <h2 id="compare-heading" className="text-sm font-bold tracking-widest">
          ATHLETE COMPARISON
        </h2>
        <ul className="flex flex-col gap-2">
          {athletes.map((a) => {
            const rate = a.reps ? a.clean / a.reps : 0
            return (
              <li key={a.name} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-semibold">{a.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {a.sessions} session{a.sessions === 1 ? '' : 's'} · {a.reps} reps
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" role="img" aria-label={`Clean form ${Math.round(rate * 100)}%`}>
                  <div className="h-full rounded-full bg-primary" style={{ width: `${rate * 100}%` }} />
                </div>
                <p className="mt-1.5 font-mono text-xs text-muted-foreground">{Math.round(rate * 100)}% clean-form reps</p>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
