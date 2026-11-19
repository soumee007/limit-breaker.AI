'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import { Crosshair, Download, MousePointerClick, Plus, Trash2, Undo2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/empty-state'
import {
  DISCIPLINES,
  type DisciplineId,
  type Shot,
  type ShotSource,
  decimalScore,
  groupStats,
  parseShotLine,
  shotsToCsv,
} from '@/lib/shooting'
import { cn } from '@/lib/utils'
import { TargetFace } from './target-face'
import { TargetConnector } from './target-connector'
import { StabilitySensor } from './stability-sensor'
import { PostureCamera } from './posture-camera'
import { StatsPanel } from './stats-panel'

type Tab = 'target' | 'camera' | 'sensor'

export function ShootingLab() {
  const [disciplineId, setDisciplineId] = useState<DisciplineId>('ar10')
  const [shots, setShots] = useState<Shot[]>([])
  const [plotMode, setPlotMode] = useState(false)
  const [tab, setTab] = useState<Tab>('target')
  const [manual, setManual] = useState({ x: '', y: '' })
  const fileRef = useRef<HTMLInputElement>(null)
  const d = DISCIPLINES[disciplineId]
  const stats = useMemo(() => groupStats(d, shots), [d, shots])

  const addShot = useCallback((x: number, y: number, source: ShotSource) => {
    setShots((prev) => [...prev, { id: crypto.randomUUID(), x, y, timestamp: Date.now(), source }])
  }, [])

  const onTargetShot = useCallback((x: number, y: number) => addShot(x, y, 'electronic-target'), [addShot])

  function changeDiscipline(id: DisciplineId) {
    if (shots.length && !confirm('Switching discipline clears the current session. Continue?')) return
    setShots([])
    setDisciplineId(id)
  }

  function submitManual(e: React.FormEvent) {
    e.preventDefault()
    const x = Number(manual.x)
    const y = Number(manual.y)
    if (!Number.isFinite(x) || !Number.isFinite(y) || manual.x === '' || manual.y === '') return
    addShot(x, y, 'manual-entry')
    setManual({ x: '', y: '' })
  }

  async function importCsv(file: File) {
    const text = await file.text()
    const rows = text.split(/\r?\n/)
    const parsed: Shot[] = []
    for (const row of rows) {
      const cols = row.split(',')
      const candidate = cols.length >= 3 && /^\d+$/.test(cols[0]) ? `${cols[1]},${cols[2]}` : row
      const p = parseShotLine(candidate)
      if (p) parsed.push({ id: crypto.randomUUID(), x: p.x, y: p.y, timestamp: Date.now(), source: 'csv-import' })
    }
    setShots((prev) => [...prev, ...parsed])
  }

  function exportCsv() {
    const blob = new Blob([shotsToCsv(d, shots)], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `athletix-${d.short}-${new Date().toISOString().slice(0, 19)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const last = shots[shots.length - 1]
  const lastScore = last ? decimalScore(d, last.x, last.y) : null
  const sources = new Set(shots.map((s) => s.source))

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Discipline" className="flex flex-wrap gap-2">
        {Object.values(DISCIPLINES).map((disc) => (
          <button
            key={disc.id}
            role="tab"
            aria-selected={disc.id === disciplineId}
            onClick={() => changeDiscipline(disc.id)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
              disc.id === disciplineId
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            {disc.name}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section className="panel flex flex-col gap-4 p-4 md:p-6" aria-labelledby="target-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="target-heading" className="font-bold">
                Electronic target · {d.name}
              </h2>
              <p className="text-xs text-muted-foreground">ISSF geometry · decimal scoring · {shots.length} shots</p>
            </div>
            <div className="flex items-baseline gap-2" aria-live="polite">
              <span className="text-xs text-muted-foreground">Last shot</span>
              <span className="font-mono text-3xl font-black tabular-nums text-primary text-glow">
                {lastScore !== null ? lastScore.toFixed(1) : '—'}
              </span>
            </div>
          </div>

          <div className="flex justify-center">
            <TargetFace
              discipline={d}
              shots={shots}
              mpi={stats ? { x: stats.mpiX, y: stats.mpiY } : null}
              interactive={plotMode}
              onPlot={(x, y) => addShot(x, y, 'manual-plot')}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant={plotMode ? 'default' : 'outline'} size="sm" onClick={() => setPlotMode((v) => !v)} aria-pressed={plotMode}>
              <MousePointerClick aria-hidden /> {plotMode ? 'Plotting from paper target' : 'Plot paper target'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShots((s) => s.slice(0, -1))} disabled={!shots.length}>
              <Undo2 aria-hidden /> Undo
            </Button>
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <Upload aria-hidden /> Import CSV
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv} disabled={!shots.length}>
              <Download aria-hidden /> Export
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => confirm('Clear all shots in this session?') && setShots([])}
              disabled={!shots.length}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 aria-hidden /> Clear
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt"
              className="sr-only"
              aria-label="Import shot CSV"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) importCsv(f)
                e.target.value = ''
              }}
            />
          </div>

          <form onSubmit={submitManual} className="flex flex-wrap items-end gap-2" aria-label="Enter shot coordinates">
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              X (mm)
              <input
                inputMode="decimal"
                value={manual.x}
                onChange={(e) => setManual((m) => ({ ...m, x: e.target.value }))}
                className="h-9 w-24 rounded-md border border-input bg-background px-2 font-mono text-sm text-foreground"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Y (mm)
              <input
                inputMode="decimal"
                value={manual.y}
                onChange={(e) => setManual((m) => ({ ...m, y: e.target.value }))}
                className="h-9 w-24 rounded-md border border-input bg-background px-2 font-mono text-sm text-foreground"
              />
            </label>
            <Button type="submit" size="sm" variant="secondary">
              <Plus aria-hidden /> Add shot
            </Button>
          </form>

          {sources.size > 0 && (
            <p className="text-xs text-muted-foreground">
              Data sources this session: {[...sources].map((s) => s.replace('-', ' ')).join(', ')}
            </p>
          )}
        </section>

        <div className="flex flex-col gap-6">
          <section className="panel p-4 md:p-6" aria-labelledby="stats-heading">
            <h2 id="stats-heading" className="mb-4 font-bold">
              Grouping & performance
            </h2>
            {stats ? (
              <StatsPanel discipline={d} shots={shots} stats={stats} />
            ) : (
              <EmptyState
                icon={Crosshair}
                title="No shots recorded"
                description="Connect your electronic target, plot a paper target, enter coordinates or import a CSV. Every metric here is computed from those real shots only."
              />
            )}
          </section>

          <section className="panel p-4 md:p-6" aria-label="Hardware integrations">
            <div role="tablist" aria-label="Hardware" className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
              {(
                [
                  ['target', 'E-Target'],
                  ['camera', 'Camera'],
                  ['sensor', 'Sensor'],
                ] as [Tab, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={cn(
                    'rounded-md py-1.5 text-sm font-medium transition-colors',
                    tab === id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <div hidden={tab !== 'target'}>
              <TargetConnector onShot={onTargetShot} />
            </div>
            <div hidden={tab !== 'camera'}>{tab === 'camera' && <PostureCamera />}</div>
            <div hidden={tab !== 'sensor'}>
              <StabilitySensor />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
