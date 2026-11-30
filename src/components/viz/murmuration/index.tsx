import { Script } from 'vite-ssr-components/hono'

import { BackgroundCanvas, type BackgroundCanvasProps } from '../BackgroundCanvas'

export type MurmurationProps = Omit<BackgroundCanvasProps, 'kind'>

export function Murmuration(props: MurmurationProps) {
  return (
    <>
      <BackgroundCanvas {...props} kind="murmuration" />
      <Script src="/src/components/viz/murmuration/mount-hono.ts" />
    </>
  )
}
