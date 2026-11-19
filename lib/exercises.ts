export type Point = { x: number; y: number; z?: number; visibility?: number }

export type ExerciseId = 'squat' | 'pushup' | 'curl' | 'lunge'

export type Exercise = {
  id: ExerciseId
  name: string
  cue: string
  /** Landmark triplets [a, vertex, c] for left and right sides. */
  joints: [[number, number, number], [number, number, number]]
  /** Angle (deg) below which the rep is in the "down"/flexed phase. */
  downAt: number
  /** Angle (deg) above which the rep is in the "up"/extended phase. */
  upAt: number
  form: (pts: Point[]) => string | null
}

export function jointAngle(a: Point, b: Point, c: Point) {
  const ab = Math.atan2(a.y - b.y, a.x - b.x)
  const cb = Math.atan2(c.y - b.y, c.x - b.x)
  let deg = Math.abs(((ab - cb) * 180) / Math.PI)
  if (deg > 180) deg = 360 - deg
  return deg
}

function torsoLean(pts: Point[]) {
  const sx = (pts[11].x + pts[12].x) / 2
  const sy = (pts[11].y + pts[12].y) / 2
  const hx = (pts[23].x + pts[24].x) / 2
  const hy = (pts[23].y + pts[24].y) / 2
  return Math.abs((Math.atan2(sx - hx, hy - sy) * 180) / Math.PI)
}

export const EXERCISES: Exercise[] = [
  {
    id: 'squat',
    name: 'Squat',
    cue: 'Stand side-on, full body in frame.',
    joints: [
      [23, 25, 27],
      [24, 26, 28],
    ],
    downAt: 100,
    upAt: 160,
    form: (pts) => (torsoLean(pts) > 45 ? 'Chest up — torso leaning too far forward' : null),
  },
  {
    id: 'pushup',
    name: 'Push-up',
    cue: 'Camera at floor level, side-on view.',
    joints: [
      [11, 13, 15],
      [12, 14, 16],
    ],
    downAt: 95,
    upAt: 155,
    form: (pts) => {
      const body = jointAngle(pts[11], pts[23], pts[27])
      return body < 155 ? 'Keep hips in line — body not straight' : null
    },
  },
  {
    id: 'curl',
    name: 'Bicep curl',
    cue: 'Face the camera, elbows visible.',
    joints: [
      [11, 13, 15],
      [12, 14, 16],
    ],
    downAt: 50,
    upAt: 150,
    form: (pts) => {
      const drift = Math.abs(pts[13].x - pts[11].x) + Math.abs(pts[14].x - pts[12].x)
      return drift > 0.16 ? 'Pin elbows to your sides' : null
    },
  },
  {
    id: 'lunge',
    name: 'Lunge',
    cue: 'Side-on view, both legs visible.',
    joints: [
      [23, 25, 27],
      [24, 26, 28],
    ],
    downAt: 105,
    upAt: 160,
    form: (pts) => (torsoLean(pts) > 30 ? 'Stay upright through the torso' : null),
  },
]

export type Rep = { at: number; minAngle: number; durationMs: number; formIssue: string | null }

export type Session = {
  id: string
  athlete: string
  exercise: ExerciseId
  startedAt: number
  endedAt: number
  reps: Rep[]
  avgConfidence: number
}

export function summarize(s: Session) {
  const n = s.reps.length
  const minutes = (s.endedAt - s.startedAt) / 60000
  const clean = s.reps.filter((r) => !r.formIssue).length
  const avg = (f: (r: Rep) => number) => (n ? s.reps.reduce((a, r) => a + f(r), 0) / n : 0)
  const avgDepth = avg((r) => r.minAngle)
  const avgTempo = avg((r) => r.durationMs) / 1000
  const tempoSd = n
    ? Math.sqrt(s.reps.reduce((a, r) => a + (r.durationMs / 1000 - avgTempo) ** 2, 0) / n)
    : 0
  return {
    reps: n,
    minutes,
    repsPerMin: minutes > 0 ? n / minutes : 0,
    formRate: n ? clean / n : 0,
    avgDepth,
    avgTempo,
    tempoConsistency: avgTempo > 0 ? Math.max(0, 1 - tempoSd / avgTempo) : 0,
    issues: Object.entries(
      s.reps.reduce<Record<string, number>>((acc, r) => {
        if (r.formIssue) acc[r.formIssue] = (acc[r.formIssue] ?? 0) + 1
        return acc
      }, {}),
    ).sort((a, b) => b[1] - a[1]),
  }
}

export function exerciseName(id: ExerciseId) {
  return EXERCISES.find((e) => e.id === id)?.name ?? id
}
