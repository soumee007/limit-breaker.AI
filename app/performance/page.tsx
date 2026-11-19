import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { RepTracker } from '@/components/performance/rep-tracker'
import { SessionBoard } from '@/components/performance/session-board'

export const metadata: Metadata = { title: 'Athlete & Coach Performance Lab' }

export default function PerformancePage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-10 md:px-8">
      <PageHeader
        eyebrow="ATHLETE & COACH MONITORING"
        title="Performance Lab"
        description="Live AI pose detection with on-screen skeleton, automatic repetition counting, real-time form cues and a coach view that compares athletes from measured sessions."
      />
      <RepTracker />
      <SessionBoard />
    </div>
  )
}
