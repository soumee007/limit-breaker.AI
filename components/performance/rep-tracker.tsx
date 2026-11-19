'use client'

import { useEffect, useRef, useState } from 'react'
import { Activity, Camera, Loader2, Square } from 'lucide-react'
import type { PoseLandmarker } from '@mediapipe/tasks-vision'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/empty-state'
import { cn } from '@/lib/utils'
import { EXERCISES, jointAngle, type ExerciseId, type Rep, type Point } from '@/lib/exercises'
import { useSessions } from '@/hooks/use-sessions'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'

const BONES: [number, number][] = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [24, 26], [25, 27], [26, 28], [27, 31], [28, 32],
]

type Live = { angle: number; phase: 'up' | 'down'; formIssue: string | null; confidence: number }

export function RepTracker() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const landmarkerRef = useRef<PoseLandmarker | null>(null)
  const rafRef = useRef(0)
  const repsRef = useRef<Rep[]>([])
  const confRef = useRef<number[]>([])
  const startedRef = useRef(0)
  const { add } = useSessions()

  const [athlete, setAthlete] = useState('')
  const [exerciseId, setExerciseId] = useState<ExerciseId>('squat')
  const [state, setState] = useState<'idle' | 'loading' | 'running' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [live, setLive] = useState<Live | null>(null)
  const [reps, setReps] = useState<Rep[]>([])

  const exercise = EXERCISES.find((e) => e.id === exerciseId)!

  useEffect(() => () => teardown(), []) // eslint-disable-line react-hooks/exhaustive-deps

  async function start() {
    setError(null)
    setState('loading')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 960, height: 720 }, audio: false })
      const video = videoRef.current!
      video.srcObject = stream
      await video.play()
      if (!landmarkerRef.current) {
        const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision')
        const fileset = await FilesetResolver.forVisionTasks(WASM)
        landmarkerRef.current = await PoseLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numPoses: 1,
        })
      }
      repsRef.current = []
      confRef.current = []
      setReps([])
      startedRef.current = Date.now()
      setState('running')
      loop()
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Camera unavailable')
      teardown()
    }
  }

  function loop() {
    const video = videoRef.current!
    const canvas = canvasRef.current!
    const lm = landmarkerRef.current!
    let phase: 'up' | 'down' = 'up'
    let repStart = performance.now()
    let minAngle = 180
    let issue: string | null = null
    let lastUi = 0

    const tick = (now: number) => {
      if (video.readyState >= 2) {
        const result = lm.detectForVideo(video, now)
        const ctx = canvas.getContext('2d')!
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        const pts = result.landmarks[0] as Point[] | undefined
        if (pts) {
          const [l, r] = exercise.joints
          const vis = (t: number[]) => t.reduce((a, i) => a + (pts[i].visibility ?? 0), 0) / 3
          const side = vis(l) >= vis(r) ? l : r
          const conf = vis(side)
          const angle = jointAngle(pts[side[0]], pts[side[1]], pts[side[2]])
          const formIssue = exercise.form(pts)
          confRef.current.push(conf)

          if (conf > 0.5) {
            if (phase === 'up' && angle < exercise.downAt) {
              phase = 'down'
              minAngle = angle
              issue = formIssue
            } else if (phase === 'down') {
              minAngle = Math.min(minAngle, angle)
              issue = issue ?? formIssue
              if (angle > exercise.upAt) {
                phase = 'up'
                const rep: Rep = { at: Date.now(), minAngle, durationMs: now - repStart, formIssue: issue }
                repsRef.current = [...repsRef.current, rep]
                setReps(repsRef.current)
                repStart = now
                issue = null
              }
            } else if (phase === 'up') {
              repStart = now
            }
          }

          const good = !formIssue
          ctx.lineWidth = 4
          ctx.strokeStyle = good ? '#c8ff3d' : '#ff5c5c'
          for (const [a, b] of BONES) {
            ctx.beginPath()
            ctx.moveTo(pts[a].x * canvas.width, pts[a].y * canvas.height)
            ctx.lineTo(pts[b].x * canvas.width, pts[b].y * canvas.height)
            ctx.stroke()
          }
          ctx.fillStyle = '#4fd6ff'
          for (const i of side) {
            ctx.beginPath()
            ctx.arc(pts[i].x * canvas.width, pts[i].y * canvas.height, 8, 0, Math.PI * 2)
            ctx.fill()
          }

          if (now - lastUi > 120) {
            lastUi = now
            setLive({ angle, phase, formIssue, confidence: conf })
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  function teardown() {
    cancelAnimationFrame(rafRef.current)
    const stream = videoRef.current?.srcObject as MediaStream | null
    stream?.getTracks().forEach((t) => t.stop())
    if (videoRef.current) videoRef.current.srcObject = null
  }

  function stop() {
    teardown()
    if (repsRef.current.length > 0) {
      const confs = confRef.current
      add({
        id: crypto.randomUUID(),
        athlete: athlete.trim() || 'Unnamed athlete',
        exercise: exerciseId,
        startedAt: startedRef.current,
        endedAt: Date.now(),
        reps: repsRef.current,
        avgConfidence: confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : 0,
      })
    }
    setLive(null)
    setState('idle')
  }

  const running = state === 'running'
  const clean = reps.filter((r) => !r.formIssue).length

  return (
    <section aria-labelledby="tracker-heading" className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-4">
        <h2 id="tracker-heading" className="sr-only">
          Live pose tracker
        </h2>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted">
          <video ref={videoRef} className="absolute inset-0 size-full -scale-x-100 object-cover" playsInline muted aria-label="Camera feed" />
          <canvas ref={canvasRef} className="absolute inset-0 size-full -scale-x-100 object-cover" aria-hidden />
          {running && live && (
            <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
              <span className="rounded-md bg-background/80 px-3 py-1.5 font-mono text-xs backdrop-blur">
                {live.angle.toFixed(0)}° · {live.phase.toUpperCase()}
              </span>
              {live.formIssue && (
                <span role="status" className="rounded-md bg-destructive px-3 py-1.5 text-xs font-semibold text-white">
                  {live.formIssue}
                </span>
              )}
            </div>
          )}
          {running && (
            <div className="absolute bottom-3 left-3 rounded-lg bg-background/80 px-4 py-2 backdrop-blur">
              <p className="text-[10px] font-medium tracking-widest text-muted-foreground">REPS</p>
              <p className="font-mono text-4xl font-black tabular-nums text-primary" aria-live="polite">
                {reps.length}
              </p>
            </div>
          )}
          {!running && (
            <div className="absolute inset-0 flex items-center justify-center p-4">
              {state === 'loading' ? (
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" aria-hidden /> Loading pose model…
                </span>
              ) : (
                <EmptyState
                  icon={Camera}
                  title="Camera off"
                  description={`${exercise.cue} Pose detection runs on-device — no video leaves your browser.`}
                  className="border-none py-4"
                />
              )}
            </div>
          )}
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="athlete" className="text-xs font-medium text-muted-foreground">
            Athlete
          </label>
          <input
            id="athlete"
            value={athlete}
            onChange={(e) => setAthlete(e.target.value)}
            disabled={running}
            placeholder="Athlete name"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <fieldset className="flex flex-col gap-2" disabled={running}>
          <legend className="mb-2 text-xs font-medium text-muted-foreground">Exercise</legend>
          <div className="grid grid-cols-2 gap-2">
            {EXERCISES.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setExerciseId(e.id)}
                aria-pressed={exerciseId === e.id}
                className={cn(
                  'rounded-lg border border-border px-3 py-2.5 text-sm font-medium transition-colors hover:border-primary/60 disabled:opacity-50',
                  exerciseId === e.id && 'border-primary bg-primary/10 text-primary',
                )}
              >
                {e.name}
              </button>
            ))}
          </div>
        </fieldset>

        {running ? (
          <Button variant="outline" size="lg" onClick={stop}>
            <Square aria-hidden /> End & save session
          </Button>
        ) : (
          <Button size="lg" onClick={start} disabled={state === 'loading'}>
            <Activity aria-hidden /> Start live tracking
          </Button>
        )}

        <dl className="grid grid-cols-2 gap-2">
          <Stat label="Reps counted" value={running || reps.length ? String(reps.length) : '—'} />
          <Stat label="Clean form" value={reps.length ? `${Math.round((clean / reps.length) * 100)}%` : '—'} />
          <Stat
            label="Last depth"
            value={reps.length ? `${reps[reps.length - 1].minAngle.toFixed(0)}°` : '—'}
          />
          <Stat
            label="Tracking conf."
            value={live ? `${Math.round(live.confidence * 100)}%` : '—'}
          />
        </dl>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Reps count only when landmark confidence exceeds 50%. Form cues are geometric heuristics, not medical advice.
        </p>
      </div>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="font-mono text-xl font-bold tabular-nums">{value}</dd>
    </div>
  )
}
