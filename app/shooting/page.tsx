import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { ShootingLab } from '@/components/shooting/shooting-lab'

export const metadata: Metadata = { title: 'Shooting Lab' }

export default function ShootingPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 md:px-8">
      <PageHeader
        eyebrow="SRA · ADVANCED SHOOTING SPECIALIZATION"
        title="Precision Shooting Lab"
        description="ISSF-accurate decimal scoring, real shot coordinates and grouping analysis, live electronic-target streaming, on-device camera posture analysis and IMU hold stability."
      />
      <ShootingLab />
    </div>
  )
}
