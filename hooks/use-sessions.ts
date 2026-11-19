'use client'

import useSWR from 'swr'
import type { Session } from '@/lib/exercises'

const KEY = 'athletix:sessions'

export function useSessions() {
  const { data, mutate } = useSWR<Session[]>(KEY, null, { fallbackData: [], revalidateOnFocus: false })
  const sessions = data ?? []
  return {
    sessions,
    add: (s: Session) => mutate((prev = []) => [s, ...prev], { revalidate: false }),
    remove: (id: string) => mutate((prev = []) => prev.filter((s) => s.id !== id), { revalidate: false }),
  }
}
