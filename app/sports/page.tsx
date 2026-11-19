import type { Metadata } from 'next'
import { SportsGrid } from '@/components/sports/sports-grid'
import { PageHeader } from '@/components/page-header'

export const metadata: Metadata = { title: 'All Sports' }

export default function SportsPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 md:px-8">
      <PageHeader
        eyebrow="SPORT MODULES"
        title="Every sport, one platform"
        description="Sports marked with a live feed stream verified scores. Others show exactly which licensed provider is needed — we never fill gaps with invented data."
      />
      <SportsGrid grouped />
    </div>
  )
}
