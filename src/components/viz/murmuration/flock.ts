export interface Flock {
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
  const count = x.length
  const bx = x[i] ?? 0
  const by = y[i] ?? 0
  let bvx = vx[i] ?? 0
  let bvy = vy[i] ?? 0
  let sx = 0
  let sy = 0
  let ax = 0
  let ay = 0
  let near = 0
  for (let j = 0; j < count; j += 1) {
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

export function stepFlock(flock: Flock, now: number): void {
  const { cols, rows, trail, x } = flock
  const gx = cols * (0.5 + 0.32 * Math.cos(now * 0.0005))
  const gy = rows * (0.5 + 0.32 * Math.sin(now * 0.0007))
  const trailLength = trail.length
  for (let i = 0; i < trailLength; i += 1) {
    const value = (trail[i] ?? 0) * 0.88
    trail[i] = value < 0.01 ? 0 : value
  }
  const count = x.length
  for (let i = 0; i < count; i += 1) moveBoid(flock, i, gx, gy)
}

export function createFlock(cols: number, rows: number): Flock {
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

export function resizeFlock(prev: Flock, cols: number, rows: number): Flock {
  const trail = new Float32Array(cols * rows)
  const copyCols = Math.min(prev.cols, cols)
  const copyRows = Math.min(prev.rows, rows)
  for (let y = 0; y < copyRows; y += 1) {
    const srcOffset = y * prev.cols
    const dstOffset = y * cols
    trail.set(prev.trail.subarray(srcOffset, srcOffset + copyCols), dstOffset)
  }
  const count = prev.x.length
  const x = new Float32Array(count)
  const y = new Float32Array(prev.y.length)
  for (let i = 0; i < count; i += 1) {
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
