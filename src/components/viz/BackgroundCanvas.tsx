export interface BackgroundCanvasProps {
  kind: string
  class?: string | undefined
}

export function BackgroundCanvas({ kind, class: className }: BackgroundCanvasProps) {
  return <canvas class={className} data-bg-viz-kind={kind} aria-hidden="true" />
}
