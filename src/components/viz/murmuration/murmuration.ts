/// <reference lib="dom" />

import { createFlock, resizeFlock, stepFlock, type Flock } from './flock'

const MIN_WIDTH = 430
const REF_WIDTH = 1600
const MIN_CELL_SIZE = 24
const REF_CELL_SIZE = 48
const MAX_CELL_SIZE = 64
const STEP_MS = 45
const SIMULATION_SPEED = 1.3046
const IDLE_TIMEOUT_MS = 2000
const IDLE_FALLBACK_MS = 200
const DEFAULT_COLOR = 'rgb(242 242 242)'
const BAYER_THRESHOLDS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (value) => value / 16,
)

export interface MurmurationOptions {
  color?: string
  onFirstDraw?: () => void
}

function resolveCellSize(width: number): number {
  const slope = (REF_CELL_SIZE - MIN_CELL_SIZE) / (REF_WIDTH - MIN_WIDTH)
  const raw = MIN_CELL_SIZE + (width - MIN_WIDTH) * slope
  return Math.min(MAX_CELL_SIZE, Math.max(MIN_CELL_SIZE, Math.round(raw)))
}

function render(
  context: CanvasRenderingContext2D,
  flock: Flock,
  width: number,
  height: number,
  cellSize: number,
): void {
  const { cols, trail } = flock
  const trailLength = trail.length
  const subStep = cellSize / 4
  const dotSize = cellSize / 8
  const halfDot = dotSize / 2
  const invWidth = 1 / width
  const invHeight = 1 / height

  context.clearRect(0, 0, width, height)

  for (let i = 0; i < trailLength; i += 1) {
    const value = Math.round((trail[i] ?? 0) * 255) / 255
    if (value < 0.05) continue
    const cellX = (i % cols) * cellSize
    const cellY = Math.trunc(i / cols) * cellSize
    for (let sub = 0; sub < 16; sub += 1) {
      if (value <= (BAYER_THRESHOLDS[sub] ?? 0)) continue
      const dotX = cellX + (sub % 4) * subStep
      const dotY = cellY + Math.trunc(sub / 4) * subStep
      const dx = ((dotX + halfDot) * invWidth - 0.5) / 0.75
      const dy = ((dotY + halfDot) * invHeight - 0.5) / 0.65
      context.globalAlpha = 0.85 * (0.35 + 0.65 * Math.min(1, Math.hypot(dx, dy)))
      context.fillRect(dotX, dotY, dotSize, dotSize)
    }
  }
  context.globalAlpha = 1
}

function startAnimation(
  doc: Document,
  win: Window,
  getFlock: () => Flock,
  draw: () => void,
): () => void {
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let lastTime = 0
  let simulationTime = win.performance.now()
  let accumulator = 0
  const tick = (now: number): void => {
    frame = 0
    if (lastTime !== 0) {
      accumulator += Math.min(100, Math.max(0, now - lastTime)) * SIMULATION_SPEED
      let steps = 0
      while (accumulator >= STEP_MS && steps < 2) {
        simulationTime += STEP_MS
        stepFlock(getFlock(), simulationTime)
        accumulator -= STEP_MS
        steps += 1
      }
      if (steps === 2) accumulator = Math.min(accumulator, STEP_MS)
      if (steps > 0) draw()
    }
    lastTime = now
    frame = win.requestAnimationFrame(tick)
  }
  const syncAnimation = (): void => {
    if (doc.hidden || motion.matches) {
      win.cancelAnimationFrame(frame)
      frame = 0
      lastTime = 0
      accumulator = 0
    } else if (frame === 0) frame = win.requestAnimationFrame(tick)
  }
  doc.addEventListener('visibilitychange', syncAnimation)
  motion.addEventListener('change', syncAnimation)
  syncAnimation()

  return () => {
    win.cancelAnimationFrame(frame)
    doc.removeEventListener('visibilitychange', syncAnimation)
    motion.removeEventListener('change', syncAnimation)
  }
}

function resizeCanvas(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  win: Window,
  color: string,
): { width: number; height: number; cellSize: number } {
  const width = win.innerWidth
  const height = win.innerHeight
  const cellSize = resolveCellSize(width)
  const dpr = Math.min(win.devicePixelRatio || 1, 2)
  canvas.width = Math.floor(width * dpr)
  canvas.height = Math.floor(height * dpr)
  context.setTransform(dpr, 0, 0, dpr, 0, 0)
  context.fillStyle = color
  return { width, height, cellSize }
}

function startMurmuration(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  doc: Document,
  win: Window,
  options: MurmurationOptions,
): () => void {
  const color = options.color ?? DEFAULT_COLOR
  let { width, height, cellSize } = resizeCanvas(canvas, context, win, color)
  let flock = createFlock(
    Math.max(8, Math.ceil(width / cellSize)),
    Math.max(8, Math.ceil(height / cellSize)),
  )
  let resizeFrame = 0
  let hasDrawn = false
  const draw = (): void => {
    render(context, flock, width, height, cellSize)
    if (!hasDrawn) {
      hasDrawn = true
      options.onFirstDraw?.()
    }
  }
  const onResize = (): void => {
    if (resizeFrame !== 0) return
    resizeFrame = win.requestAnimationFrame(() => {
      resizeFrame = 0
      ;({ width, height, cellSize } = resizeCanvas(canvas, context, win, color))
      const cols = Math.max(8, Math.ceil(width / cellSize))
      const rows = Math.max(8, Math.ceil(height / cellSize))
      if (cols !== flock.cols || rows !== flock.rows) flock = resizeFlock(flock, cols, rows)
      draw()
    })
  }
  draw()
  win.addEventListener('resize', onResize)
  const stopAnimation = startAnimation(doc, win, () => flock, draw)

  return () => {
    win.cancelAnimationFrame(resizeFrame)
    win.removeEventListener('resize', onResize)
    stopAnimation()
  }
}

export function mountMurmuration(
  canvas: HTMLCanvasElement,
  options: MurmurationOptions = {},
): () => void {
  const doc = canvas.ownerDocument
  const win = doc.defaultView
  if (win === null) return () => {}

  const context = canvas.getContext('2d', { alpha: true })
  if (context === null) {
    console.error('Murmuration canvas context unavailable')
    return () => {}
  }

  let disposed = false
  let idleHandle = 0
  let timeoutHandle = 0
  let stop: (() => void) | undefined

  const start = (): void => {
    if (disposed) return
    stop = startMurmuration(canvas, context, doc, win, options)
  }

  const schedule = (): void => {
    if (disposed) return
    const requestIdle = win.requestIdleCallback as typeof win.requestIdleCallback | undefined
    if (requestIdle === undefined) {
      timeoutHandle = win.setTimeout(start, IDLE_FALLBACK_MS)
    } else {
      idleHandle = requestIdle.call(win, start, { timeout: IDLE_TIMEOUT_MS })
    }
  }

  if (doc.readyState === 'complete') schedule()
  else win.addEventListener('load', schedule, { once: true })

  return () => {
    disposed = true
    win.removeEventListener('load', schedule)
    if (idleHandle !== 0) win.cancelIdleCallback?.(idleHandle)
    if (timeoutHandle !== 0) win.clearTimeout(timeoutHandle)
    stop?.()
  }
}
