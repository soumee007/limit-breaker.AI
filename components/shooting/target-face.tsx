'use client'

import { useRef } from 'react'
import { type Discipline, type Shot, decimalScore, outerRadius, ringRadius } from '@/lib/shooting'

export function TargetFace({
  discipline,
  shots,
  mpi,
  interactive,
  onPlot,
}: {
  discipline: Discipline
  shots: Shot[]
  mpi?: { x: number; y: number } | null
  interactive: boolean
  onPlot: (x: number, y: number) => void
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const R = outerRadius(discipline)
  const pad = R * 0.08
  const size = R + pad
  const rings = Array.from({ length: 10 }, (_, i) => i + 1)
  const last = shots[shots.length - 1]

  function handleClick(e: React.MouseEvent<SVGSVGElement>) {
    if (!interactive || !svgRef.current) return
    const pt = svgRef.current.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const ctm = svgRef.current.getScreenCTM()
    if (!ctm) return
    const p = pt.matrixTransform(ctm.inverse())
    onPlot(Math.round(p.x * 100) / 100, Math.round(-p.y * 100) / 100)
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`}
      onClick={handleClick}
      role="img"
      aria-label={`${discipline.name} target with ${shots.length} shots plotted`}
      className={`aspect-square w-full max-w-[560px] select-none ${interactive ? 'cursor-crosshair' : ''}`}
    >
      <rect x={-size} y={-size} width={size * 2} height={size * 2} fill="oklch(0.95 0.01 90)" rx={R * 0.04} />
      {rings.map((ring) => {
        const black = ring >= discipline.blackFrom
        const r = ringRadius(discipline, ring)
        const nextBlack = ring + 1 >= discipline.blackFrom
        return (
          <g key={ring}>
            <circle
              r={r}
              fill={black ? '#111214' : 'oklch(0.95 0.01 90)'}
              stroke={black ? 'oklch(0.95 0.01 90)' : '#111214'}
              strokeWidth={R * 0.004}
            />
            {ring < 9 && (
              <>
                <text
                  x={r - discipline.ringWidth / 2}
                  y={0}
                  fontSize={discipline.ringWidth * 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={nextBlack && black ? 'oklch(0.95 0.01 90)' : '#111214'}
                  fontFamily="var(--font-mono)"
                >
                  {ring}
                </text>
                <text
                  x={-(r - discipline.ringWidth / 2)}
                  y={0}
                  fontSize={discipline.ringWidth * 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={nextBlack && black ? 'oklch(0.95 0.01 90)' : '#111214'}
                  fontFamily="var(--font-mono)"
                >
                  {ring}
                </text>
              </>
            )}
          </g>
        )
      })}
      {discipline.innerTen > 0 && (
        <circle r={discipline.innerTen} fill="none" stroke="oklch(0.95 0.01 90)" strokeWidth={R * 0.003} />
      )}

      {shots.map((s, i) => {
        const isLast = s === last
        const score = decimalScore(discipline, s.x, s.y)
        return (
          <g key={s.id}>
            <circle
              cx={s.x}
              cy={-s.y}
              r={discipline.bulletRadius}
              fill={isLast ? 'oklch(0.66 0.23 25 / 0.9)' : 'oklch(0.82 0.13 210 / 0.75)'}
              stroke={isLast ? '#fff' : 'oklch(0.3 0.05 210)'}
              strokeWidth={discipline.bulletRadius * 0.12}
            >
              <title>{`Shot ${i + 1}: ${score.toFixed(1)}`}</title>
            </circle>
          </g>
        )
      })}

      {mpi && (
        <g stroke="oklch(0.91 0.21 125)" strokeWidth={R * 0.006}>
          <line x1={mpi.x - R * 0.06} y1={-mpi.y} x2={mpi.x + R * 0.06} y2={-mpi.y} />
          <line x1={mpi.x} y1={-mpi.y - R * 0.06} x2={mpi.x} y2={-mpi.y + R * 0.06} />
        </g>
      )}
    </svg>
  )
}
