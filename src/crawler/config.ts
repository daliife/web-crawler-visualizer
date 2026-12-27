export const LEG_COUNT = 8
export const BODY_EASE_TAU_MS = 420
export const BODY_HALF_W = 8
export const BODY_HALF_H = 20
/** Femur, tibia, metatarsus, as seen from above. */
export const LEG_L1 = 54
export const LEG_L2 = 40
export const LEG_L3 = 30
/**
 * Half-width of the forward look. Pieces behind the face are out of view until it turns.
 * There is no limit on distance: playback waits for every visible piece, so one would stall the visit.
 */
const VISION_HALF_ANGLE = 1.05

export function inVisionCone(
  cx: number,
  cy: number,
  heading: number,
  tx: number,
  ty: number,
): boolean {
  let delta = Math.atan2(ty - cy, tx - cx) - heading
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta < -Math.PI) delta += Math.PI * 2
  return Math.abs(delta) <= VISION_HALF_ANGLE
}
export const AIM_DWELL_MS = 340
/** After a piece is read, the beam rests on it so its verdict can be seen. */
export const AIM_HOLD_MS = 220
/** The first piece of each kind gets time to be read by a person, too. */
export const FIRST_DWELL_MS = 900
export const FIRST_HOLD_MS = 1700
/** Scroll distance before the ray moves on to the next tag. */
export const SCROLL_STEP = 72
/** Local Y of the eyes. Positive is down; the face is the bottom of the body. */
export const EYE_LOCAL_Y = 16
