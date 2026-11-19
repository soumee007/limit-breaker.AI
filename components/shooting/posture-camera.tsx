'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Loader2, Square } from 'lucide-react'
import type { PoseLandmarker } from '@mediapipe/tasks-vision'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/empty-state'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'

const BONES: [number, number][] = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [24, 26], [25, 27], [26, 28], [0, 11], [0, 12],
]

type Posture = { shoulderTilt: number; hipTilt: number; headSway: number; confidence: number }

function angle(a: { x: number; y: number }, b: { x: number; y: number }) {
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
}

export function PostureCamera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const landmarkerRef = useRef<PoseLandmarker | null>(null)
  const rafRef = useRef<number>(0)
  const noseX = useRef<number[]>([])
  const [state, setState] = useState<'idle' | 'loading' | 'running' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [posture, setPosture] = useState<Posture | null>(null)

  useEffect(() => () => stop(), []) // eslint-disable-line react-hooks/exhaustive-deps

  async function start() {
    setError(null)
    setState('loading')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false })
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
      setState('running')
      loop()
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Camera unavailable')
      stop()
    }
  }

  function loop() {
    const video = videoRef.current
    const canvas = canvasRef.current
    const lm = landmarkerRef.current
    if (!video || !canvas || !lm) return
    let lastUpdate = 0
    const tick = (now: number) => {
      if (video.readyState >= 2) {
        const result = lm.detectForVideo(video, now)
        const ctx = canvas.getContext('2d')!
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        const pts = result.landmarks[0]
        if (pts) {
          ctx.strokeStyle = '#c8ff3d'
          ctx.lineWidth = 3
          for (const [a, b] of BONES) {
            ctx.beginPath()
            ctx.moveTo(pts[a].x * canvas.width, pts[a].y * canvas.height)
            ctx.lineTo(pts[b].x * canvas.width, pts[b].y * canvas.height)
            ctx.stroke()
          }
          ctx.fillStyle = '#4fd6ff'
          for (const p of pts) {
            ctx.beginPath()
            ctx.arc(p.x * canvas.width, p.y * canvas.height, 4, 0, Math.PI * 2)
            ctx.fill()
          }
          noseX.current.push(pts[0].x * canvas.width)
          if (noseX.current.length > 90) noseX.current.shift()
          if (now - lastUpdate > 250) {
            lastUpdate = now
            const xs = noseX.current
            const mean = xs.reduce((a, b) => a + b, 0) / xs.length
            const sway = Math.sqrt(xs.reduce((a, v) => a + (v - mean) ** 2, 0) / xs.length)
            setPosture({
              shoulderTilt: angle(pts[11], pts[12]) % 180,
              hipTilt: angle(pts[23], pts[24]) % 180,
              headSway: sway,
              confidence: (pts[11].visibility + pts[12].visibility + pts[0].visibility) / 3,
            })
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  function stop() {
    cancelAnimationFrame(rafRef.current)
    const stream = videoRef.current?.srcObject as MediaStream | null
    stream?.getTracks().forEach((t) => t.stop())
    if (videoRef.current) videoRef.current.srcObject = null
    noseX.current = []
    setState((s) => (s === 'error' ? s : 'idle'))
  }

  const norm = (deg: number) => {
    const d = ((deg + 180) % 180) - (deg > 90 || deg < -90 ? 180 : 0)
    return Math.abs(d) > 90 ? 180 - Math.abs(d) : d
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
        <video ref={videoRef} className="absolute inset-0 size-full -scale-x-100 object-cover" playsInline muted aria-label="Camera feed" />
        <canvas ref={canvasRef} className="absolute inset-0 size-full -scale-x-100 object-cover" aria-hidden />
        {state !== 'running' && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            {state === 'loading' ? (
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden /> Loading pose model…
              </span>
            ) : (
              <EmptyState
                icon={Camera}
                title="Camera off"
                description="Position the camera side-on to the firing line to analyse shoulder alignment, hip tilt and head sway in real time. Processing stays on-device."
                className="border-none py-4"
              />
            )}
          </div>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {state === 'running' ? (
        <Button variant="outline" onClick={stop}>
          <Square aria-hidden /> Stop camera
        </Button>
      ) : (
        <Button onClick={start} disabled={state === 'loading'}>
          <Camera aria-hidden /> Start posture analysis
        </Button>
      )}

      {posture && state === 'running' && (
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric label="Shoulder tilt" value={`${norm(posture.shoulderTilt).toFixed(1)}°`} />
          <Metric label="Hip tilt" value={`${norm(posture.hipTilt).toFixed(1)}°`} />
          <Metric label="Head sway" value={`${posture.headSway.toFixed(1)} px`} />
          <Metric label="Confidence" value={`${Math.round(posture.confidence * 100)}%`} />
        </dl>
      )}
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/60 p-3">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="font-mono text-base font-bold tabular-nums">{value}</dd>
    </div>
  )
}
