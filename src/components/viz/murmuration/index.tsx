import { Script } from 'vite-ssr-components/hono'

import { BackgroundCanvas } from '../BackgroundCanvas'

export interface MurmurationProps {
  class?: string
}

export function Murmuration({ class: className }: MurmurationProps) {
  return (
    <>
      <BackgroundCanvas kind="murmuration" class={className} />
      <Script src="/src/components/viz/murmuration/mount-hono.ts" />
    </>
  )
}
