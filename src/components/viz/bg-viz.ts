/// <reference lib="dom" />

const IDLE_TIMEOUT_MS = 2000
const IDLE_FALLBACK_MS = 200

export interface BgVizMountContext {
  canvas: HTMLCanvasElement
  doc: Document
  win: Window
  color: string
  markReady: () => void
}

export interface HotContext {
  dispose: (callback: () => void) => void
}

function createReadyMarker(canvas: HTMLCanvasElement): () => void {
  let ready = false
  return () => {
    if (ready) return
    ready = true
    canvas.dataset['bgVizReady'] = 'true'
  }
}

function scheduleAfterLoad(win: Window, doc: Document, task: () => void): () => void {
  let canceled = false
  let idleHandle = 0
  let timeoutHandle = 0

  const run = (): void => {
    if (!canceled) task()
  }

  const schedule = (): void => {
    if (canceled) return
    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS })
    } else {
      timeoutHandle = win.setTimeout(run, IDLE_FALLBACK_MS)
    }
  }

  if (doc.readyState === 'complete') schedule()
  else win.addEventListener('load', schedule, { once: true })

  return () => {
    canceled = true
    win.removeEventListener('load', schedule)
    if (idleHandle !== 0) win.cancelIdleCallback?.(idleHandle)
    if (timeoutHandle !== 0) win.clearTimeout(timeoutHandle)
  }
}

export function mountBgViz(
  kind: string,
  start: (context: BgVizMountContext) => () => void,
  hot?: HotContext,
): () => void {
  const canvas = document.querySelector(`canvas[data-bg-viz-kind="${kind}"]`)
  if (!(canvas instanceof HTMLCanvasElement)) {
    console.error(`Background viz canvas not found: ${kind}`)
    return () => {}
  }

  const doc = canvas.ownerDocument
  const win = doc.defaultView
  if (win === null) return () => {}

  const color = win.getComputedStyle(canvas).color
  const markReady = createReadyMarker(canvas)
  let stop: (() => void) | undefined

  const cancelSchedule = scheduleAfterLoad(win, doc, () => {
    stop = start({ canvas, doc, win, color, markReady })
  })

  const dispose = (): void => {
    cancelSchedule()
    stop?.()
  }

  hot?.dispose(dispose)
  return dispose
}
