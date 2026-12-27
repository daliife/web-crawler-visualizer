import { BODY_HALF_H, BODY_HALF_W, EYE_LOCAL_Y, LEG_COUNT } from "./config"
import { FACE_DOWN, eyePoint, legBow, shoulderAttach, solveLeg } from "./limb"
import { restFoot } from "./rig"
import type { Slot } from "./types"

/** The spider, drawn over the page. Its colors and line widths are in `style.css`. */
export type Scene = {
  svg: SVGSVGElement
  body: SVGGElement
  slots: Slot[]
  gaze: SVGGElement
  gazeLines: SVGLineElement[]
  gazeTip: SVGCircleElement
  /** The piece on the page under the beam. */
  gazing: HTMLElement | null
}

export function createScene(cx: number, cy: number): Scene {
  const svg = svgNode("svg", "crawler-legs")
  svg.setAttribute("aria-hidden", "true")
  const legs = svgNode("g", "crawler-limb-strokes")
  const joints = svgNode("g", "crawler-limb-joints")
  const body = svgNode("g", "crawler-body")
  body.innerHTML = `
    <defs>
      <clipPath id="spider-shell-clip">
        <rect x="${-BODY_HALF_W + 1.2}" y="${-BODY_HALF_H + 1.2}" width="${BODY_HALF_W * 2 - 2.4}" height="${BODY_HALF_H * 2 - 2.4}"></rect>
      </clipPath>
    </defs>
    <rect class="spider-shell" x="${-BODY_HALF_W}" y="${-BODY_HALF_H}" width="${BODY_HALF_W * 2}" height="${BODY_HALF_H * 2}"></rect>
    <g clip-path="url(#spider-shell-clip)">
      <rect class="spider-scan" x="${-BODY_HALF_W + 1.4}" y="${-BODY_HALF_H + 2}" width="${BODY_HALF_W * 2 - 2.8}" height="3.4"></rect>
    </g>
    <rect class="spider-eye" x="-2.5" y="${EYE_LOCAL_Y - 2.5}" width="5" height="5"></rect>
  `

  const gaze = svgNode("g", "crawler-gaze")
  gaze.setAttribute("visibility", "hidden")
  const gazeLines = [svgNode("line", "gaze-halo"), svgNode("line")]
  const gazeTip = joint(2.4)
  gaze.append(...gazeLines, gazeTip)

  const slots = Array.from({ length: LEG_COUNT }, (_, i): Slot => {
    const path = svgNode("path")
    const knee = joint(3.1)
    const ankle = joint(2.8)
    const foot = joint(3.6)
    legs.append(path)
    joints.append(knee, ankle, foot)
    const { x, y } = restFoot(cx, cy, FACE_DOWN, i)
    return { tipX: x, tipY: y, anchorX: x, anchorY: y, path, knee, ankle, foot, stepT: 1, fromX: x, fromY: y, swinging: false }
  })

  svg.append(legs, joints, body, gaze)
  document.body.append(svg)
  return { svg, body, slots, gaze, gazeLines, gazeTip, gazing: null }
}

export function drawLegs(slots: Slot[], cx: number, cy: number, heading: number): void {
  slots.forEach((slot, index) => {
    const attach = shoulderAttach(cx, cy, index, heading)
    const bow = legBow(attach, slot.tipX, slot.tipY, heading, index)
    const limb = solveLeg(attach.x, attach.y, slot.tipX, slot.tipY, attach.x - cx, attach.y - cy, bow)
    const points = [limb.start, limb.knee, limb.ankle, limb.foot]
    slot.path.setAttribute("d", `M ${points.map((point) => `${Math.round(point.x)} ${Math.round(point.y)}`).join(" L ")}`)
    for (const name of ["knee", "ankle", "foot"] as const) {
      slot[name].setAttribute("cx", String(Math.round(limb[name].x)))
      slot[name].setAttribute("cy", String(Math.round(limb[name].y)))
    }
  })
}

export function drawAim(
  scene: Scene,
  cx: number,
  cy: number,
  heading: number,
  x: number,
  y: number,
  gazeKey: string | null,
): void {
  const eye = eyePoint(cx, cy, heading)
  const dx = x - eye.x
  const dy = y - eye.y
  const len = Math.hypot(dx, dy) || 1
  for (const line of scene.gazeLines) {
    line.setAttribute("x1", (eye.x + (dx / len) * 4).toFixed(1))
    line.setAttribute("y1", (eye.y + (dy / len) * 4).toFixed(1))
    line.setAttribute("x2", x.toFixed(1))
    line.setAttribute("y2", y.toFixed(1))
  }
  scene.gazeTip.setAttribute("cx", x.toFixed(1))
  scene.gazeTip.setAttribute("cy", y.toFixed(1))
  scene.gaze.setAttribute("visibility", "visible")
  markGazing(scene, gazeKey)
}

export function hideAim(scene: Scene): void {
  scene.gaze.setAttribute("visibility", "hidden")
  markGazing(scene, null)
}

export function setReading(scene: Scene, reading: boolean, checking: boolean): void {
  scene.body.classList.toggle("is-reading", reading)
  scene.body.classList.toggle("is-checking", checking)
}

/** A piece already read stays marked, even after it leaves the screen. That is the index. */
export function markRead(key: string): void {
  const el = pieceElement(key)
  el?.classList.add(el.dataset.scanKind === "skip" ? "is-skipped" : "is-held")
}

function markGazing(scene: Scene, key: string | null): void {
  if ((scene.gazing?.dataset.scanKey ?? null) === key) return
  scene.gazing?.classList.remove("is-gazing")
  scene.gazing = key === null ? null : pieceElement(key)
  scene.gazing?.classList.add("is-gazing")
}

function pieceElement(key: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-scan-key="${CSS.escape(key)}"]`)
}

function joint(r: number): SVGCircleElement {
  const node = svgNode("circle")
  node.setAttribute("r", String(r))
  return node
}

function svgNode<K extends keyof SVGElementTagNameMap>(tag: K, className?: string): SVGElementTagNameMap[K] {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag)
  if (className) node.setAttribute("class", className)
  return node
}
