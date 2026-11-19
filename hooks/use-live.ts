'use client'

import useSWR from 'swr'

export type LiveMatch = {
  id: string
  name: string
  league: string
  sport: string
  date: string
  state: 'pre' | 'in' | 'post'
  status: string
  summary?: string
  venue?: string
  competitors: { name: string; abbr?: string; logo?: string; score?: string; winner?: boolean }[]
}

export type LiveResponse = {
  live: LiveMatch[]
  recent: LiveMatch[]
  feedsOnline: number
  feedsTotal: number
  fetchedAt: string
}

export const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json()
}

export function useLive() {
  return useSWR<LiveResponse>('/api/live', fetcher, { refreshInterval: 20000, revalidateOnFocus: true })
}
