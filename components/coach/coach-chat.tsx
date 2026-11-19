'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { ArrowUp, Database, Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { exerciseName, summarize } from '@/lib/exercises'
import { useSessions } from '@/hooks/use-sessions'

const PROMPTS = [
  'Meri performance kaise improve hogi?',
  'Which athlete needs more work and on what skill?',
  'Build me a 4-week strength block from my sessions',
  'How should I structure 10m Air Rifle hold training?',
]

export function CoachChat() {
  const { sessions } = useSessions()
  const [input, setInput] = useState('')
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: '/api/coach' }),
  })

  const context = sessions
    .map((s) => {
      const m = summarize(s)
      const issues = m.issues.map(([k, v]) => `${k} ×${v}`).join('; ') || 'none'
      return `- ${s.athlete} | ${exerciseName(s.exercise)} | ${new Date(s.startedAt).toISOString()} | reps ${m.reps} | ${m.minutes.toFixed(1)} min | ${m.repsPerMin.toFixed(1)} reps/min | clean form ${Math.round(m.formRate * 100)}% | avg min joint angle ${m.avgDepth.toFixed(0)}° | avg rep ${m.avgTempo.toFixed(2)} s | tempo consistency ${Math.round(m.tempoConsistency * 100)}% | form flags: ${issues}`
    })
    .join('\n')

  const busy = status === 'submitted' || status === 'streaming'

  function send(text: string) {
    if (!text.trim() || busy) return
    sendMessage({ text }, { body: { context } })
    setInput('')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <section aria-label="Conversation" className="flex min-h-[60dvh] flex-col rounded-xl border border-border bg-card">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6" aria-live="polite">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-6 py-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <Sparkles className="size-7" aria-hidden />
              </span>
              <div className="flex max-w-md flex-col gap-2">
                <p className="text-lg font-bold">Ask your coach anything</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Answers about you are grounded only in sessions you have measured. No data, no made-up numbers.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => send(p)}
                    className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div
                  className={cn(
                    'max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed',
                    m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted',
                  )}
                >
                  {m.parts.map((part, i) => (part.type === 'text' ? <span key={i}>{part.text}</span> : null))}
                </div>
              </div>
            ))
          )}
          {status === 'submitted' && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" aria-hidden /> Analysing…
            </p>
          )}
          {error && <p className="text-sm text-destructive">Coach unavailable: {error.message}</p>}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="flex items-end gap-2 border-t border-border p-3"
        >
          <label htmlFor="coach-input" className="sr-only">
            Message LIMIT BREAKER AI
          </label>
          <textarea
            id="coach-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return
                e.preventDefault()
                send(input)
              }
            }}
            placeholder="Ask about technique, training load, shooting holds…"
            className="max-h-40 min-h-10 flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="Send">
            <ArrowUp aria-hidden />
          </Button>
        </form>
      </section>

      <aside aria-labelledby="context-heading" className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <h2 id="context-heading" className="flex items-center gap-2 text-sm font-bold tracking-widest">
          <Database className="size-4 text-accent" aria-hidden /> DATA IN CONTEXT
        </h2>
        {sessions.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            No measured sessions. The coach will only give general guidance until you record one in{' '}
            <Link href="/performance" className="text-primary underline-offset-4 hover:underline">
              Performance Lab
            </Link>
            .
          </p>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {sessions.slice(0, 8).map((s) => (
              <li key={s.id} className="rounded-lg bg-muted/60 px-3 py-2">
                <span className="font-medium">{s.athlete}</span>
                <span className="block font-mono text-xs text-muted-foreground">
                  {exerciseName(s.exercise)} · {s.reps.length} reps
                </span>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  )
}
