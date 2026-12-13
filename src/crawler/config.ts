export const STOP_KEY = "__webCrawlerStop"

export const MAX_TARGETS = 8
export const BODY_EASE_TAU_MS = 420
/** Gaze eases toward the tag. Slower than a snap so the long ray does not flicker. */
export const GAZE_EASE_TAU_MS = 280
export const BODY_HALF_W = 8
export const BODY_HALF_H = 20
export const MIN_LEG = 40
/** Femur, tibia, metatarsus, as seen from above. */
export const LEG_L1 = 54
export const LEG_L2 = 40
export const LEG_L3 = 30
/** How far the analysis ray can reach across the viewport. The body stays on a short leash. */
export const SCAN_RADIUS = 1600
/** Prefer a gaze that crosses the page instead of the tag sitting next to the body. */
export const MIN_GAZE = 150
/** Feet only plant inside a real step of the body. */
export const LEG_REACH = LEG_L1 + LEG_L2 + LEG_L3 - 12
export const AIM_DWELL_MS = 680
/** Scroll distance before the ray moves on to the next tag. */
export const SCROLL_STEP = 72
/** Half-width of each leg's lane, in radians. Lanes do not overlap. */
export const LEG_WEDGE = 0.24
/** Local Y of the eyes. Positive is down; the face is the bottom of the body. */
export const EYE_LOCAL_Y = 16
