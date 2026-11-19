'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { ArrowRight, Crosshair } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SPORTS } from '@/lib/sports-catalog'

const LimitBreakerCore = dynamic(() => import('./limit-breaker-core'), { ssr: false })

export function Hero() {
  const connected = SPORTS.filter((s) => s.leagues.length).length
  const leagues = SPORTS.reduce((a, s) => a + s.leagues.length, 0)

  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-grid">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_40%,oklch(0.91_0.21_125/0.12),transparent_60%)]" />
      <div className="absolute inset-0 -z-10 opacity-90 md:left-1/3" aria-hidden>
        <LimitBreakerCore />
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 md:px-8 md:py-24">
        <p className="font-mono text-xs tracking-[0.3em] text-accent">GLOBAL SPORTS INTELLIGENCE · v2</p>
        <h1 className="max-w-3xl text-balance text-5xl font-black leading-[0.95] tracking-tight md:text-7xl">
          <span className="text-glow text-primary">LIMIT</span> BREAKER
          <span className="mt-3 block text-2xl font-semibold tracking-normal text-muted-foreground md:text-3xl">
            Every Sport. Every Athlete. One Intelligent Platform.
          </span>
        </h1>
        <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground">
          Verified live scores across {connected} sports and {leagues} competitions, an AI performance coach grounded in
          real data, and a professional ISSF shooting lab driven by your electronic target, camera and sensors.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button render={<Link href="/sports" />} nativeButton={false} size="lg" className="font-semibold">
            Explore all sports <ArrowRight aria-hidden />
          </Button>
          <Button
            render={<Link href="/shooting" />}
            nativeButton={false}
            size="lg"
            variant="outline"
            className="bg-background/40 font-semibold backdrop-blur"
          >
            <Crosshair aria-hidden /> Open Shooting Lab
          </Button>
          <Button
            render={<Link href="/performance" />}
            nativeButton={false}
            size="lg"
            variant="outline"
            className="bg-background/40 font-semibold backdrop-blur"
          >
            Live pose tracking
          </Button>
        </div>
      </div>
    </section>
  )
}
