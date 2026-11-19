'use client'

import { useEffect, useRef, useState } from 'react'
import { Cable, Radio, Unplug } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { parseShotLine } from '@/lib/shooting'
import { cn } from '@/lib/utils'

type Status = 'idle' | 'connecting' | 'connected' | 'error'

type SerialPortLike = {
  open: (opts: { baudRate: number }) => Promise<void>
  close: () => Promise<void>
  readable: ReadableStream<Uint8Array> | null
}

export function TargetConnector({ onShot }: { onShot: (x: number, y: number) => void }) {
  const [url, setUrl] = useState('')
  const [baud, setBaud] = useState(115200)
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('Not connected')
  const [transport, setTransport] = useState<'ws' | 'serial' | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const serialRef = useRef<{ port: SerialPortLike; reader: ReadableStreamDefaultReader<string> } | null>(null)
  const onShotRef = useRef(onShot)
  onShotRef.current = onShot

  const serialSupported = typeof navigator !== 'undefined' && 'serial' in navigator

  useEffect(() => () => void disconnect(), []) // eslint-disable-line react-hooks/exhaustive-deps

  function handleLine(line: string) {
    const shot = parseShotLine(line)
    if (shot) onShotRef.current(shot.x, shot.y)
  }

  function connectWs() {
    if (!/^wss?:\/\//.test(url)) {
      setStatus('error')
      setMessage('Enter a ws:// or wss:// address for your target bridge')
      return
    }
    setStatus('connecting')
    setTransport('ws')
    const ws = new WebSocket(url)
    wsRef.current = ws
    ws.onopen = () => {
      setStatus('connected')
      setMessage(`Streaming from ${url}`)
    }
    ws.onmessage = (ev) => String(ev.data).split('\n').forEach(handleLine)
    ws.onerror = () => {
      setStatus('error')
      setMessage('Connection failed. Check the bridge is running and reachable.')
    }
    ws.onclose = () => {
      setStatus((s) => (s === 'error' ? s : 'idle'))
      setMessage((m) => (m.startsWith('Connection failed') ? m : 'Disconnected'))
    }
  }

  async function connectSerial() {
    try {
      setStatus('connecting')
      setTransport('serial')
      const serial = (navigator as unknown as { serial: { requestPort: () => Promise<SerialPortLike> } }).serial
      const port = await serial.requestPort()
      await port.open({ baudRate: baud })
      if (!port.readable) throw new Error('Port not readable')
      const decoder = new TextDecoderStream()
      port.readable.pipeTo(decoder.writable as WritableStream<Uint8Array>).catch(() => {})
      const reader = decoder.readable.getReader()
      serialRef.current = { port, reader }
      setStatus('connected')
      setMessage(`Serial target connected at ${baud} baud`)
      let buffer = ''
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += value
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        lines.forEach(handleLine)
      }
    } catch (err) {
      setStatus('error')
      setMessage(err instanceof Error ? err.message : 'Serial connection failed')
    }
  }

  async function disconnect() {
    wsRef.current?.close()
    wsRef.current = null
    if (serialRef.current) {
      try {
        await serialRef.current.reader.cancel()
        await serialRef.current.port.close()
      } catch {}
      serialRef.current = null
    }
    setStatus('idle')
    setTransport(null)
    setMessage('Disconnected')
  }

  const connected = status === 'connected'

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 text-sm" role="status" aria-live="polite">
        <span
          className={cn(
            'size-2 rounded-full',
            connected ? 'animate-pulse bg-primary' : status === 'error' ? 'bg-destructive' : 'bg-muted-foreground',
          )}
          aria-hidden
        />
        <span className={cn(status === 'error' && 'text-destructive')}>{message}</span>
      </div>

      {connected ? (
        <Button variant="outline" onClick={disconnect}>
          <Unplug aria-hidden /> Disconnect {transport === 'serial' ? 'serial' : 'WebSocket'}
        </Button>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <label htmlFor="ws-url" className="text-xs font-medium text-muted-foreground">
              WebSocket bridge (SIUS, Meyton, Megalink or custom)
            </label>
            <div className="flex gap-2">
              <input
                id="ws-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="ws://192.168.1.50:8765"
                className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <Button onClick={connectWs} disabled={status === 'connecting'}>
                <Radio aria-hidden /> Connect
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="baud" className="text-xs font-medium text-muted-foreground">
              USB / serial target {serialSupported ? '' : '(requires Chrome or Edge)'}
            </label>
            <div className="flex gap-2">
              <select
                id="baud"
                value={baud}
                onChange={(e) => setBaud(Number(e.target.value))}
                className="h-9 rounded-md border border-input bg-background px-2 font-mono text-sm"
              >
                {[9600, 19200, 57600, 115200].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <Button variant="outline" onClick={connectSerial} disabled={!serialSupported || status === 'connecting'} className="flex-1">
                <Cable aria-hidden /> Connect serial
              </Button>
            </div>
          </div>
        </>
      )}

      <p className="text-xs leading-relaxed text-muted-foreground">
        Protocol: one shot per line as <code className="font-mono text-foreground">x,y</code> or{' '}
        <code className="font-mono text-foreground">{'{"x":1.2,"y":-0.4}'}</code> in millimetres from centre (+x right, +y up).
      </p>
    </div>
  )
}
