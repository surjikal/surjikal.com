/// <reference lib="dom" />

import { mountMurmuration } from './components/viz/murmuration'

const canvas = document.querySelector('.bg-life')

if (canvas instanceof HTMLCanvasElement) {
  const dispose = mountMurmuration(canvas, {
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
