export type Box = { x: number; y: number; w: number; h: number }

export type Target = {
  key: string
  anchorX: number
  anchorY: number
  box: Box
  angle: number
}

export type Slot = {
  key: string | null
  bend: number
  tipX: number
  tipY: number
  anchorX: number
  anchorY: number
  easing: boolean
  box: Box | null
  path: SVGPathElement
  rect: HTMLDivElement
  shoulder: SVGCircleElement
  mid: SVGCircleElement
  knee: SVGCircleElement
  foot: SVGCircleElement
  /** 1 = foot planted. Below 1, the foot is mid-step from `fromX/fromY`. */
  stepT: number
  fromX: number
  fromY: number
  /** True while this leg is in the swing half of the alternating tetrapod. */
  swinging: boolean
}

export type AimState = {
  gazed: Set<string>
  key: string | null
  x: number
  y: number
  dwell: number
  /** Time left resting on a piece that was just read. */
  hold: number
  scrollDir: number
  lastScroll: number
  /** Scroll accumulated since the ray last changed tags. */
  pending: number
}
