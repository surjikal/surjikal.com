/// <reference lib="dom" />

const MIN_WIDTH = 430
const REF_WIDTH = 1600
const MIN_CELL_SIZE = 24
const REF_CELL_SIZE = 48
const MAX_CELL_SIZE = 64
const STEP_MS = 45
const SPEED = (100 * (Math.exp((3.5 * 100) / 999) - 1)) / (Math.exp(3.5) - 1)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function resolveCellSize(width: number): number {
  const slope = (REF_CELL_SIZE - MIN_CELL_SIZE) / (REF_WIDTH - MIN_WIDTH)
  const raw = MIN_CELL_SIZE + (width - MIN_WIDTH) * slope
  return Math.min(MAX_CELL_SIZE, Math.max(MIN_CELL_SIZE, Math.round(raw)))
}

interface Flock {
  cols: number
  rows: number
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
  trail: Float32Array
}

function moveBoid(flock: Flock, i: number, gx: number, gy: number): void {
  const { cols, rows, x, y, vx, vy, trail } = flock
  const bx = x[i] ?? 0
  const by = y[i] ?? 0
  let bvx = vx[i] ?? 0
  let bvy = vy[i] ?? 0
  let sx = 0
  let sy = 0
  let ax = 0
  let ay = 0
  let near = 0
  for (let j = 0; j < x.length; j += 1) {
    const dx = (x[j] ?? 0) - bx
    const dy = (y[j] ?? 0) - by
    const distance = dx * dx + dy * dy
    if (distance > 0 && distance < 64) {
      ax += vx[j] ?? 0
      ay += vy[j] ?? 0
      near += 1
      if (distance < 6.8) {
        const inverse = 1 / Math.sqrt(distance)
        sx -= dx * inverse
        sy -= dy * inverse
      }
    }
  }
  if (near > 0) {
    bvx += (ax / near - bvx) * 0.08 + sx * 0.14
    bvy += (ay / near - bvy) * 0.08 + sy * 0.14
  }
  bvx += (gx - bx) * 0.003
  bvy += (gy - by) * 0.003
  const speed = Math.hypot(bvx, bvy) || 1
  const clamped = Math.min(1.2, Math.max(0.55, speed))
  bvx = (bvx / speed) * clamped
  bvy = (bvy / speed) * clamped
  vx[i] = bvx
  vy[i] = bvy
  const nextX = (((bx + bvx) % cols) + cols) % cols
  const nextY = (((by + bvy) % rows) + rows) % rows
  x[i] = nextX
  y[i] = nextY
  const ix = Math.trunc(nextX)
  const iy = Math.trunc(nextY)
  const index = iy * cols + ix
  const right = iy * cols + (ix + 1 === cols ? 0 : ix + 1)
  trail[index] = 1
  trail[right] = Math.max(trail[right] ?? 0, 0.45)
}

function stepFlock(flock: Flock, now: number): void {
  const gx = flock.cols * (0.5 + 0.32 * Math.cos(now * 0.0005))
  const gy = flock.rows * (0.5 + 0.32 * Math.sin(now * 0.0007))
  for (let i = 0; i < flock.trail.length; i += 1) {
    const value = (flock.trail[i] ?? 0) * 0.88
    flock.trail[i] = value < 0.01 ? 0 : value
  }
  for (let i = 0; i < flock.x.length; i += 1) moveBoid(flock, i, gx, gy)
}

function createFlock(cols: number, rows: number): Flock {
  const total = cols * rows
  const count = Math.min(96, Math.max(52, Math.trunc(Math.sqrt(total) * 0.65)))
  const flock: Flock = {
    cols,
    rows,
    x: new Float32Array(count),
    y: new Float32Array(count),
    vx: new Float32Array(count),
    vy: new Float32Array(count),
    trail: new Float32Array(total),
  }
  let seed = total ^ 0x94d049bb
  const random = (): number => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
  for (let i = 0; i < count; i += 1) {
    flock.x[i] = random() * cols
    flock.y[i] = random() * rows
    flock.vx[i] = Math.cos(i) * 0.85
    flock.vy[i] = Math.sin(i) * 0.85
  }
  for (let i = 0; i < 24; i += 1) stepFlock(flock, i * 50)
  return flock
}

function resizeFlock(prev: Flock, cols: number, rows: number): Flock {
  const trail = new Float32Array(cols * rows)
  const copyCols = Math.min(prev.cols, cols)
  const copyRows = Math.min(prev.rows, rows)
  for (let y = 0; y < copyRows; y += 1) {
    const srcOffset = y * prev.cols
    const dstOffset = y * cols
    trail.set(prev.trail.subarray(srcOffset, srcOffset + copyCols), dstOffset)
  }
  const x = new Float32Array(prev.x.length)
  const y = new Float32Array(prev.y.length)
  for (let i = 0; i < prev.x.length; i += 1) {
    x[i] = (((prev.x[i] ?? 0) % cols) + cols) % cols
    y[i] = (((prev.y[i] ?? 0) % rows) + rows) % rows
  }
  return {
    cols,
    rows,
    x,
    y,
    vx: new Float32Array(prev.vx),
    vy: new Float32Array(prev.vy),
    trail,
  }
}

function render(
  context: CanvasRenderingContext2D,
  flock: Flock,
  width: number,
  height: number,
  cellSize: number,
): void {
  const subStep = cellSize / 4
  const dotSize = cellSize / 8
  const halfDot = dotSize / 2
  context.clearRect(0, 0, width, height)
  context.fillStyle = 'rgb(242 242 242)'
  for (let i = 0; i < flock.trail.length; i += 1) {
    const value = Math.round((flock.trail[i] ?? 0) * 255) / 255
    if (value < 0.05) continue
    const cellX = (i % flock.cols) * cellSize
    const cellY = Math.trunc(i / flock.cols) * cellSize
    for (let sub = 0; sub < 16; sub += 1) {
      if (value <= (BAYER[sub] ?? 0) / 16) continue
      const dotX = cellX + (sub % 4) * subStep
      const dotY = cellY + Math.trunc(sub / 4) * subStep
      const dx = ((dotX + halfDot) / width - 0.5) / 0.75
      const dy = ((dotY + halfDot) / height - 0.5) / 0.65
      context.globalAlpha = 0.85 * (0.35 + 0.65 * Math.min(1, Math.hypot(dx, dy)))
      context.fillRect(dotX, dotY, dotSize, dotSize)
    }
  }
  context.globalAlpha = 1
}

function startAnimation(getFlock: () => Flock, draw: () => void): void {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let lastTime = 0
  let simulationTime = performance.now()
  let accumulator = 0
  const tick = (now: number): void => {
    frame = 0
    if (lastTime !== 0) {
      accumulator += Math.min(100, Math.max(0, now - lastTime)) * SPEED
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
    frame = window.requestAnimationFrame(tick)
  }
  const syncAnimation = (): void => {
    if (document.hidden || motion.matches) {
      window.cancelAnimationFrame(frame)
      frame = 0
      lastTime = 0
      accumulator = 0
    } else if (frame === 0) frame = window.requestAnimationFrame(tick)
  }
  document.addEventListener('visibilitychange', syncAnimation)
  motion.addEventListener('change', syncAnimation)
  syncAnimation()
}

function startMurmuration(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D): void {
  let width = window.innerWidth
  let height = window.innerHeight
  let cellSize = resolveCellSize(width)
  let flock = createFlock(
    Math.max(8, Math.ceil(width / cellSize)),
    Math.max(8, Math.ceil(height / cellSize)),
  )
  let resizeFrame = 0
  const draw = (): void => {
    render(context, flock, width, height, cellSize)
    canvas.classList.add('bg-life-ready')
  }
  const resize = (): void => {
    width = window.innerWidth
    height = window.innerHeight
    cellSize = resolveCellSize(width)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    const cols = Math.max(8, Math.ceil(width / cellSize))
    const rows = Math.max(8, Math.ceil(height / cellSize))
    if (cols !== flock.cols || rows !== flock.rows) flock = resizeFlock(flock, cols, rows)
    draw()
  }
  resize()
  window.addEventListener('resize', () => {
    if (resizeFrame !== 0) return
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0
      resize()
    })
  })
  startAnimation(() => flock, draw)
}

function initialize(): void {
  const canvas = document.querySelector('.bg-life')
  if (!(canvas instanceof HTMLCanvasElement)) {
    console.error('Murmuration canvas not found')
    return
  }
  const context = canvas.getContext('2d', { alpha: true })
  if (context === null) {
    console.error('Murmuration canvas context unavailable')
    return
  }
  startMurmuration(canvas, context)
}

function schedule(): void {
  const requestIdle = window.requestIdleCallback as typeof window.requestIdleCallback | undefined
  if (requestIdle === undefined) window.setTimeout(initialize, 200)
  else requestIdle.call(window, initialize)
}

export function mountMurmuration(): void {
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
}
