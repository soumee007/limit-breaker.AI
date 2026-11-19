export type DisciplineId = 'ar10' | 'ap10' | 'r50'

export type Discipline = {
  id: DisciplineId
  name: string
  short: string
  /** Radius of the 10 ring in mm */
  r10: number
  /** Radial width of each scoring ring in mm */
  ringWidth: number
  /** Projectile radius in mm */
  bulletRadius: number
  /** Lowest ring that is inside the black aiming mark */
  blackFrom: number
  /** Radius of the inner ten (X) in mm, 0 if it is the dot */
  innerTen: number
  /** Shots in a standard ISSF match */
  matchShots: number
}

export const DISCIPLINES: Record<DisciplineId, Discipline> = {
  ar10: {
    id: 'ar10',
    name: '10m Air Rifle',
    short: 'AR10',
    r10: 0.25,
    ringWidth: 2.5,
    bulletRadius: 2.25,
    blackFrom: 4,
    innerTen: 0,
    matchShots: 60,
  },
  ap10: {
    id: 'ap10',
    name: '10m Air Pistol',
    short: 'AP10',
    r10: 5.75,
    ringWidth: 8,
    bulletRadius: 2.25,
    blackFrom: 7,
    innerTen: 2.5,
    matchShots: 60,
  },
  r50: {
    id: 'r50',
    name: '50m Rifle',
    short: 'R50',
    r10: 5.2,
    ringWidth: 8,
    bulletRadius: 2.8,
    blackFrom: 3,
    innerTen: 2.5,
    matchShots: 60,
  },
}

export type ShotSource = 'electronic-target' | 'manual-plot' | 'manual-entry' | 'csv-import'

export type Shot = {
  id: string
  /** Horizontal offset from centre in mm, + is right */
  x: number
  /** Vertical offset from centre in mm, + is up */
  y: number
  timestamp: number
  source: ShotSource
}

export function ringRadius(d: Discipline, ring: number) {
  return d.r10 + (10 - ring) * d.ringWidth
}

export function outerRadius(d: Discipline) {
  return ringRadius(d, 1)
}

/** ISSF decimal score: a shot scores the ring its edge touches; tenths subdivide the ring width linearly. */
export function decimalScore(d: Discipline, x: number, y: number) {
  const dist = Math.hypot(x, y)
  const tenBoundary = d.r10 + d.bulletRadius
  const raw = 10 + (tenBoundary - dist) / d.ringWidth
  if (raw < 1) return 0
  const capped = Math.min(10.9, Math.floor(raw * 10 + 1e-9) / 10)
  return Math.round(capped * 10) / 10
}

export function integerScore(decimal: number) {
  return Math.floor(decimal)
}

export function isInnerTen(d: Discipline, x: number, y: number) {
  const dist = Math.hypot(x, y)
  // Air rifle: inner ten when the 10 dot is completely shot out. Others: edge touches the inner-ten circle.
  const limit = d.innerTen > 0 ? d.innerTen + d.bulletRadius : d.bulletRadius - d.r10
  return dist <= limit
}

export type GroupStats = {
  count: number
  totalDecimal: number
  totalInteger: number
  average: number
  innerTens: number
  mpiX: number
  mpiY: number
  extremeSpread: number
  meanRadius: number
  stdDev: number
  best: number
  worst: number
}

export function groupStats(d: Discipline, shots: Shot[]): GroupStats | null {
  if (!shots.length) return null
  const scores = shots.map((s) => decimalScore(d, s.x, s.y))
  const totalDecimal = Math.round(scores.reduce((a, b) => a + b, 0) * 10) / 10
  const totalInteger = scores.reduce((a, b) => a + integerScore(b), 0)
  const mpiX = shots.reduce((a, s) => a + s.x, 0) / shots.length
  const mpiY = shots.reduce((a, s) => a + s.y, 0) / shots.length
  let extremeSpread = 0
  for (let i = 0; i < shots.length; i++) {
    for (let j = i + 1; j < shots.length; j++) {
      extremeSpread = Math.max(extremeSpread, Math.hypot(shots[i].x - shots[j].x, shots[i].y - shots[j].y))
    }
  }
  const radii = shots.map((s) => Math.hypot(s.x - mpiX, s.y - mpiY))
  const meanRadius = radii.reduce((a, b) => a + b, 0) / radii.length
  const stdDev = Math.sqrt(radii.reduce((a, r) => a + r * r, 0) / radii.length)
  return {
    count: shots.length,
    totalDecimal,
    totalInteger,
    average: totalDecimal / shots.length,
    innerTens: shots.filter((s) => isInnerTen(d, s.x, s.y)).length,
    mpiX,
    mpiY,
    extremeSpread,
    meanRadius,
    stdDev,
    best: Math.max(...scores),
    worst: Math.min(...scores),
  }
}

export function biasDescription(mpiX: number, mpiY: number, threshold: number) {
  const parts: string[] = []
  if (mpiY > threshold) parts.push('high')
  if (mpiY < -threshold) parts.push('low')
  if (mpiX > threshold) parts.push('right')
  if (mpiX < -threshold) parts.push('left')
  return parts.length ? `Group centre is ${parts.join(' ')}` : 'Group is centred'
}

export function seriesOf<T>(items: T[], size = 10): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

/** Parses "x,y" or JSON {"x":..,"y":..} lines produced by an electronic target bridge. Units: mm. */
export function parseShotLine(line: string): { x: number; y: number } | null {
  const trimmed = line.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('{')) {
    try {
      const obj = JSON.parse(trimmed)
      const x = Number(obj.x)
      const y = Number(obj.y)
      return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null
    } catch {
      return null
    }
  }
  const nums = trimmed.split(/[,;\s]+/).map(Number)
  if (nums.length >= 2 && Number.isFinite(nums[0]) && Number.isFinite(nums[1])) return { x: nums[0], y: nums[1] }
  return null
}

export function shotsToCsv(d: Discipline, shots: Shot[]) {
  const header = 'shot,x_mm,y_mm,decimal,integer,source,timestamp'
  const rows = shots.map((s, i) => {
    const dec = decimalScore(d, s.x, s.y)
    return [i + 1, s.x.toFixed(2), s.y.toFixed(2), dec.toFixed(1), integerScore(dec), s.source, new Date(s.timestamp).toISOString()].join(',')
  })
  return [header, ...rows].join('\n')
}
