/// <reference lib="dom" />

import { mountMurmuration } from './murmuration'

const canvas = document.querySelector('canvas[data-bg-viz-kind="murmuration"]')

if (canvas instanceof HTMLCanvasElement) {
  const dispose = mountMurmuration(canvas, {
    color: getComputedStyle(canvas).color,
    onFirstDraw: () => {
      canvas.dataset['bgVizReady'] = 'true'
    },
  })

  if (import.meta.hot !== undefined) {
    import.meta.hot.dispose(dispose)
  }
} else {
  console.error('Murmuration canvas not found')
}
