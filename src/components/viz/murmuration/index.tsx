import { Script } from 'vite-ssr-components/hono'

export interface MurmurationProps {
  class?: string
}

export function Murmuration({ class: className }: MurmurationProps) {
  return (
    <>
      <canvas class={className} data-murmuration aria-hidden="true" />
      <Script src="/src/components/viz/murmuration/mount-hono.ts" />
    </>
  )
}
