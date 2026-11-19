'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Activity, Crosshair, LayoutDashboard, Sparkles, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LiveStatus } from './live-status'

const NAV = [
  { href: '/', label: 'Command Center', icon: LayoutDashboard },
  { href: '/sports', label: 'All Sports', icon: Trophy },
  { href: '/shooting', label: 'Shooting Lab', icon: Crosshair },
  { href: '/performance', label: 'Performance', icon: Activity },
  { href: '/coach', label: 'LIMIT BREAKER AI', icon: Sparkles },
]

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href)
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <Link href="/" className="flex items-center gap-3 px-6 py-6">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-mono text-sm font-black text-primary-foreground">
            AX
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-black tracking-[0.2em]">ATHLETIX AI</span>
            <span className="mt-1 font-mono text-[10px] tracking-widest text-muted-foreground">LIMIT BREAKER</span>
          </span>
        </Link>
        <nav aria-label="Primary" className="flex flex-1 flex-col gap-1 px-3">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground',
                  active && 'bg-sidebar-accent text-foreground',
                )}
              >
                <item.icon className={cn('size-4', active && 'text-primary')} aria-hidden />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-sidebar-border p-4">
          <LiveStatus />
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Real-data-only. Scores from verified public feeds; shooting data from your own target, camera and sensors.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-primary font-mono text-xs font-black text-primary-foreground">
              AX
            </span>
            <span className="text-sm font-black tracking-[0.18em]">ATHLETIX AI</span>
          </Link>
          <LiveStatus compact />
        </header>

        <main className="min-w-0 flex-1 pb-20 lg:pb-0">{children}</main>

        <nav
          aria-label="Primary mobile"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-background/90 backdrop-blur lg:hidden"
        >
          {NAV.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium text-muted-foreground',
                  active && 'text-primary',
                )}
              >
                <item.icon className="size-5" aria-hidden />
                <span className="truncate">{item.label.replace('LIMIT BREAKER ', '')}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
