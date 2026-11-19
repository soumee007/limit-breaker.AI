'use client'

import { useLive } from '@/hooks/use-live'
import { cn } from '@/lib/utils'

export function LiveStatus({ compact = false }: { compact?: boolean }) {
  const { data, error, isLoading } = useLive()
  const online = data ? data.feedsOnline > 0 : false
  const label = error ? 'Feeds offline' : isLoading ? 'Connecting…' : `${data?.live.length ?? 0} live now`

  return (
    <div className={cn('flex items-center gap-2', compact ? 'text-xs' : 'text-sm')} role="status" aria-live="polite">
      <span className="relative flex size-2.5">
        {online && !error && <span className="absolute inline-flex size-full animate-ping rounded-full bg-live opacity-60" />}
        <span className={cn('relative inline-flex size-2.5 rounded-full', online && !error ? 'bg-live' : 'bg-muted-foreground')} />
      </span>
      <span className="font-mono font-medium">{label}</span>
      {!compact && data && (
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">
          {data.feedsOnline}/{data.feedsTotal} feeds
        </span>
      )}
    </div>
  )
}
