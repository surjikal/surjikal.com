/// <reference lib="dom" />

import { mountMurmuration } from './components/viz/murmuration/murmuration'

const canvas = document.querySelector('.bg-life')

if (canvas instanceof HTMLCanvasElement) {
  const dispose = mountMurmuration(canvas, {
    color: getComputedStyle(canvas).color,
    onFirstDraw: () => {
      canvas.classList.add('bg-life-ready')
    },
  })

  if (import.meta.hot !== undefined) {
    import.meta.hot.dispose(dispose)
  }
} else {
  console.error('Murmuration canvas not found')
}
