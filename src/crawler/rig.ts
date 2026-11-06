import { FACE_DOWN, isLeftLegSlot, legReach, shoulderAttach } from "./limb"
import type { Point } from "./limb"

/**
 * Fan per row, rear → front, measured out from straight sideways.
 * Rear legs trail back, the middle pair spreads to the sides, front legs reach ahead.
 */
const LEG_FAN = [0.9, 0.3, -0.3, -0.9] as const
/** Rest distance from the shoulder. Long enough that the knee stays open, short enough to stretch. */
export const STANCE = legReach() * 0.78

/** Body-local angle of a leg at rest. */
export function slotPreferredAngle(index: number): number {
  const fan = LEG_FAN[index % 4] ?? 0
  return isLeftLegSlot(index) ? Math.PI + fan : -fan
}

/** Where a foot sits when the body is still, in screen coordinates. */
export function restFoot(cx: number, cy: number, heading: number, index: number): Point {
  const shoulder = shoulderAttach(cx, cy, index, heading)
  const angle = slotPreferredAngle(index) + heading - FACE_DOWN
  return {
    x: shoulder.x + Math.cos(angle) * STANCE,
    y: shoulder.y + Math.sin(angle) * STANCE,
  }
}
