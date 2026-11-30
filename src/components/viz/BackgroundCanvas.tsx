import type { JSX } from 'hono/jsx'

export type BackgroundCanvasProps = Omit<JSX.IntrinsicElements['canvas'], 'aria-hidden'> & {
  kind: string
}

export function BackgroundCanvas({ kind, ...props }: BackgroundCanvasProps) {
  return <canvas {...props} data-bg-viz-kind={kind} aria-hidden="true" />
}
