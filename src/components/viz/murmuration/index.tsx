import type { JSX } from 'hono/jsx'
import { Script } from 'vite-ssr-components/hono'

export type MurmurationProps = Omit<JSX.IntrinsicElements['canvas'], 'aria-hidden' | 'id'>

export function Murmuration(props: MurmurationProps) {
  return (
    <>
      <canvas {...props} id="murmuration" data-bg-viz aria-hidden="true" />
      <Script src="/src/components/viz/murmuration/mount-hono.ts" />
    </>
  )
}
