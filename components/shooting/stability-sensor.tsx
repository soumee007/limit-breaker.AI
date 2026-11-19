'use client'

import { useEffect, useRef, useState } from 'react'
import { Activity, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/empty-state'

const WINDOW = 120

type Reading = { rms: number; tiltX: number; tiltY: number }

export function StabilitySensor() {
  const [active, setActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState<Reading | null>(null)
  const [history, setHistory] = useState<number[]>([])
  const samples = useRef<number[]>([])
  const tilt = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!active) return
    function onMotion(e: DeviceMotionEvent) {
      const a = e.accelerationIncludingGravity
      const r = e.rotationRate
      if (r && r.alpha !== null && r.beta !== null && r.gamma !== null) {
        const mag = Math.hypot(r.alpha ?? 0, r.beta ?? 0, r.gamma ?? 0)
        samples.current.push(mag)
        if (samples.current.length > WINDOW) samples.current.shift()
      }
      if (a && a.x !== null && a.y !== null && a.z !== null) {
        tilt.current = {
          x: (Math.atan2(a.x ?? 0, a.z ?? 1) * 180) / Math.PI,
          y: (Math.atan2(a.y ?? 0, a.z ?? 1) * 180) / Math.PI,
        }
      }
    }
    window.addEventListener('devicemotion', onMotion)
    const timer = setInterval(() => {
      const s = samples.current
      if (!s.length) return
      const rms = Math.sqrt(s.reduce((acc, v) => acc + v * v, 0) / s.length)
      setReading({ rms, tiltX: tilt.current.x, tiltY: tilt.current.y })
      setHistory((h) => [...h.slice(-59), rms])
    }, 250)
    return () => {
      window.removeEventListener('devicemotion', onMotion)
      clearInterval(timer)
    }
  }, [active])

  async function start() {
    setError(null)
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setError('This device has no motion sensor API. Open this page on a phone mounted to the rifle or pistol, or connect a BLE IMU bridge.')
      return
    }
    const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<'granted' | 'denied'> }
    if (typeof DME.requestPermission === 'function') {
      const res = await DME.requestPermission()
      if (res !== 'granted') {
        setError('Motion sensor permission was denied.')
        return
      }
    }
    samples.current = []
    setHistory([])
    setActive(true)
    setTimeout(() => {
      if (samples.current.length === 0) {
        setError('No motion samples received. Desktop browsers usually lack an IMU — use a phone or a hardware sensor.')
        setActive(false)
      }
    }, 2500)
  }

  const max = Math.max(1, ...history)
  const holdScore = reading ? Math.max(0, Math.min(100, 100 - reading.rms * 4)) : null

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {active ? (
          <Button variant="outline" onClick={() => setActive(false)}>
            <Square aria-hidden /> Stop sensor
          </Button>
        ) : (
          <Button onClick={start}>
            <Activity aria-hidden /> Start motion sensor
          </Button>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {reading ? (
        <>
          <dl className="grid grid-cols-3 gap-2">
            <Metric label="Hold stability" value={holdScore!.toFixed(0)} unit="/100" />
            <Metric label="Angular RMS" value={reading.rms.toFixed(2)} unit="°/s" />
            <Metric label="Cant" value={reading.tiltX.toFixed(1)} unit="°" />
          </dl>
          <div className="flex h-20 items-end gap-0.5" aria-label="Stability trace, last 15 seconds" role="img">
            {history.map((v, i) => (
              <span key={i} className="flex-1 rounded-sm bg-accent/70" style={{ height: `${(v / max) * 100}%` }} />
            ))}
          </div>
        </>
      ) : (
        !error && (
          <EmptyState
            icon={Activity}
            title="No sensor stream"
            description="Mount a phone or IMU on the barrel to measure real hold stability, sway and cant before each shot."
            className="py-6"
          />
        )
      )}
    </div>
  )
}

function Metric({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-lg bg-muted/60 p-3">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="font-mono text-lg font-bold tabular-nums">
        {value}
        <span className="ml-0.5 text-xs font-normal text-muted-foreground">{unit}</span>
      </dd>
    </div>
  )
}
