import { BODY_HALF_H, BODY_HALF_W, EYE_LOCAL_Y, MAX_TARGETS } from "./config"
import { FACE_DOWN, eyePoint, legBow, shoulderAttach, solveLeg } from "./limb"
import { restFoot } from "./rig"
import { applySpiderTheme } from "./theme-colors"
import type { Slot } from "./types"

export type Scene = {
  boxes: HTMLDivElement
  svg: SVGSVGElement
  body: SVGGElement
  slots: Slot[]
  aimShadow: SVGLineElement
  aimLine: SVGLineElement
  aimMark: SVGCircleElement
}

export function createScene(cx: number, cy: number): Scene {
  const boxes = document.createElement("div")
  boxes.className = "crawler-boxes"
  boxes.setAttribute("aria-hidden", "true")

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.classList.add("crawler-legs")
  svg.setAttribute("aria-hidden", "true")

  const legGroup = document.createElementNS("http://www.w3.org/2000/svg", "g")
  legGroup.setAttribute("class", "crawler-limb-strokes")
  const jointGroup = document.createElementNS("http://www.w3.org/2000/svg", "g")
  jointGroup.setAttribute("class", "crawler-limb-joints")
  const aimGroup = document.createElementNS("http://www.w3.org/2000/svg", "g")
  aimGroup.setAttribute("class", "crawler-gaze")

  const aimShadow = document.createElementNS("http://www.w3.org/2000/svg", "line")
  const aimLine = document.createElementNS("http://www.w3.org/2000/svg", "line")
  const aimMark = document.createElementNS("http://www.w3.org/2000/svg", "circle")
  for (const line of [aimShadow, aimLine]) {
    line.setAttribute("stroke-linecap", "round")
    line.setAttribute("visibility", "hidden")
  }
  aimShadow.setAttribute("stroke-width", "3.4")
  aimShadow.setAttribute("stroke-opacity", "0.55")
  aimLine.setAttribute("stroke-width", "1.55")
  aimMark.setAttribute("stroke-width", "1.1")
  aimMark.setAttribute("visibility", "hidden")
  aimGroup.append(aimShadow, aimLine, aimMark)

  const body = document.createElementNS("http://www.w3.org/2000/svg", "g")
  body.setAttribute("class", "crawler-body")
  body.innerHTML = `
    <defs>
      <clipPath id="spider-shell-clip">
        <rect x="${-BODY_HALF_W + 1.2}" y="${-BODY_HALF_H + 1.2}" width="${BODY_HALF_W * 2 - 2.4}" height="${BODY_HALF_H * 2 - 2.4}"></rect>
      </clipPath>
    </defs>
    <rect class="spider-shell" x="${-BODY_HALF_W}" y="${-BODY_HALF_H}" width="${BODY_HALF_W * 2}" height="${BODY_HALF_H * 2}" stroke-width="2.6"></rect>
    <g clip-path="url(#spider-shell-clip)">
      <rect class="spider-scan" x="${-BODY_HALF_W + 1.4}" y="${-BODY_HALF_H + 2}" width="${BODY_HALF_W * 2 - 2.8}" height="3.4"></rect>
    </g>
    <rect class="spider-eye" x="-2.5" y="${EYE_LOCAL_Y - 2.5}" width="5" height="5"></rect>
  `

  svg.append(legGroup, jointGroup, body, aimGroup)

  const slots: Slot[] = []
  for (let i = 0; i < MAX_TARGETS; i += 1) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path")
    path.setAttribute("fill", "none")
    path.setAttribute("stroke-width", "2.85")
    path.setAttribute("stroke-linecap", "round")
    path.setAttribute("stroke-linejoin", "round")
    path.setAttribute("visibility", "hidden")

    const rect = document.createElement("div")
    rect.className = "crawler-box"
    rect.hidden = true

    const shoulder = jointCircle(2)
    const mid = jointCircle(2.25)
    const knee = jointCircle(2.25)
    const foot = jointCircle(2.75)

    legGroup.append(path)
    boxes.append(rect)
    jointGroup.append(shoulder, mid, knee, foot)

    const planted = restFoot(cx, cy, FACE_DOWN, i)
    slots.push({
      key: null,
      bend: i < 4 ? 1 : -1,
      tipX: planted.x,
      tipY: planted.y,
      anchorX: planted.x,
      anchorY: planted.y,
      easing: false,
      box: null,
      path,
      rect,
      shoulder,
      mid,
      knee,
      foot,
      stepT: 1,
      fromX: planted.x,
      fromY: planted.y,
      swinging: false,
    })
  }

  document.body.append(boxes, svg)
  const scene = { boxes, svg, body, slots, aimShadow, aimLine, aimMark }
  applySpiderTheme(scene)
  return scene
}

export function drawLegs(slots: Slot[], cx: number, cy: number, heading: number): void {
  slots.forEach((slot, index) => {
    const attach = shoulderAttach(cx, cy, index, heading)
    const footX = slot.tipX
    const footY = slot.tipY
    const out = { x: attach.x - cx, y: attach.y - cy }
    const limb = solveLeg(attach.x, attach.y, footX, footY, out.x, out.y, legBow(attach, footX, footY, heading, index))
    slot.path.setAttribute(
      "d",
      [
        `M ${px(limb.start.x)} ${px(limb.start.y)}`,
        `L ${px(limb.knee.x)} ${px(limb.knee.y)}`,
        `L ${px(limb.ankle.x)} ${px(limb.ankle.y)}`,
        `L ${px(limb.foot.x)} ${px(limb.foot.y)}`,
      ].join(" "),
    )
    slot.path.setAttribute("visibility", "visible")
    slot.shoulder.setAttribute("visibility", "hidden")
    placeJoint(slot.mid, limb.knee.x, limb.knee.y, 3.1)
    placeJoint(slot.knee, limb.ankle.x, limb.ankle.y, 2.8)
    placeJoint(slot.foot, limb.foot.x, limb.foot.y, 3.6)
    for (const joint of [slot.mid, slot.knee, slot.foot]) {
      joint.setAttribute("visibility", "visible")
    }

    if (slot.box) {
      slot.rect.hidden = false
      slot.rect.classList.add("crawler-box--held")
      if (slot.key) slot.rect.dataset.scanKey = slot.key
      slot.rect.style.transform = `translate(${slot.box.x}px, ${slot.box.y}px)`
      slot.rect.style.width = `${slot.box.w}px`
      slot.rect.style.height = `${slot.box.h}px`
    } else {
      slot.rect.hidden = true
      slot.rect.classList.remove("crawler-box--held")
      delete slot.rect.dataset.scanKey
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
  const startX = eye.x + (dx / len) * 4
  const startY = eye.y + (dy / len) * 4
  for (const node of [scene.aimShadow, scene.aimLine]) {
    node.setAttribute("x1", startX.toFixed(1))
    node.setAttribute("y1", startY.toFixed(1))
    node.setAttribute("x2", x.toFixed(1))
    node.setAttribute("y2", y.toFixed(1))
    node.setAttribute("visibility", "visible")
  }
  scene.aimMark.setAttribute("cx", x.toFixed(1))
  scene.aimMark.setAttribute("cy", y.toFixed(1))
  scene.aimMark.setAttribute("r", "2.4")
  scene.aimMark.setAttribute("visibility", "visible")
  markGazing(gazeKey)
}

export function setReading(scene: Scene, reading: boolean, checking: boolean): void {
  scene.body.classList.toggle("is-reading", reading)
  scene.body.classList.toggle("is-checking", checking)
}

export function hideAim(scene: Scene): void {
  scene.aimShadow.setAttribute("visibility", "hidden")
  scene.aimLine.setAttribute("visibility", "hidden")
  scene.aimMark.setAttribute("visibility", "hidden")
  markGazing(null)
}

/** Tags already read stay marked, even after they leave the screen. That is the index. */
export function markScanned(gazed: Set<string>): void {
  document.querySelectorAll<HTMLElement>("[data-scan]").forEach((el) => {
    const key = el.dataset.scanKey
    const read = Boolean(key && gazed.has(key))
    const out = el.dataset.scanKind === "skip"
    el.classList.toggle("is-held", read && !out)
    el.classList.toggle("is-skipped", read && out)
  })
}

function markGazing(gazeKey: string | null): void {
  document.querySelectorAll<HTMLElement>(".is-gazing").forEach((el) => {
    if (el.dataset.scanKey !== gazeKey) el.classList.remove("is-gazing")
  })
  if (!gazeKey) return
  const el = document.querySelector<HTMLElement>(`[data-scan-key="${CSS.escape(gazeKey)}"]`)
  el?.classList.add("is-gazing")
}

/**
 * Front legs kink toward the head, rear legs toward the tail, like a spider seen from above.
 * Neighboring rows kink apart, so knees do not meet.
 */
function jointCircle(r: number): SVGCircleElement {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "circle")
  node.setAttribute("r", String(r))
  node.setAttribute("stroke-width", "1.2")
  node.setAttribute("visibility", "hidden")
  return node
}

function placeJoint(node: SVGCircleElement, x: number, y: number, r: number): void {
  node.setAttribute("cx", px(x))
  node.setAttribute("cy", px(y))
  node.setAttribute("r", String(r))
}

function px(n: number): string {
  return Math.round(n).toString()
}
