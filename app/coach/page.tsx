import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { CoachChat } from '@/components/coach/coach-chat'

export const metadata: Metadata = { title: 'LIMIT BREAKER AI Coach' }

export default function CoachPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 md:px-8">
      <PageHeader
        eyebrow="LIMIT BREAKER AI · COACH ASSISTANT"
        title="Your data-grounded AI coach"
        description="Personalised training plans, technique feedback and progress estimates — built only from the sessions you actually measured."
      />
      <CoachChat />
    </div>
  )
}
