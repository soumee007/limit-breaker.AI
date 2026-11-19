import Link from 'next/link'
import { Hero } from '@/components/home/hero'
import { LiveBoard } from '@/components/home/live-board'
import { SportsGrid } from '@/components/sports/sports-grid'

export default function Page() {
  return (
    <>
      <Hero />
      <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 py-10 md:px-8">
        <LiveBoard />
        <section aria-labelledby="sports-heading" className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 id="sports-heading" className="text-xl font-bold tracking-tight">
                Sport modules
              </h2>
              <p className="text-sm text-muted-foreground">Dedicated workspace for every sport.</p>
            </div>
            <Link href="/sports" className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          <SportsGrid />
        </section>
      </div>
    </>
  )
}
