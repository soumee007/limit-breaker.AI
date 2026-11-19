import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { SPORTS, getSport } from '@/lib/sports-catalog'
import { PageHeader } from '@/components/page-header'
import { SportWorkspace } from '@/components/sports/sport-workspace'

export function generateStaticParams() {
  return SPORTS.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const sport = getSport(slug)
  return { title: sport ? `${sport.name} Intelligence` : 'Sport' }
}

export default async function SportPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (slug === 'shooting') redirect('/shooting')
  const sport = getSport(slug)
  if (!sport) notFound()

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 md:px-8">
      <PageHeader eyebrow={`${sport.category.toUpperCase()} · MODULE`} title={sport.name} description={sport.tagline} />
      <SportWorkspace slug={sport.slug} name={sport.name} leagues={sport.leagues} dataNote={sport.dataNote} />
    </div>
  )
}
