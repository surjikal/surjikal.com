export interface MurmurationProps {
  class?: string
}

export function Murmuration({ class: className }: MurmurationProps) {
  return <canvas class={className} aria-hidden="true" />
}
