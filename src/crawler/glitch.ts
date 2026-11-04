const GLITCH_HUES = [
  "62, 224, 255",
  "255, 61, 240",
  "255, 196, 38",
  "61, 255, 138",
  "255, 77, 77",
  "180, 77, 255",
]

export function hashKey(key: string): number {
  let h = 2166136261
  for (let i = 0; i < key.length; i += 1) {
    h ^= key.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function applyGlitchVars(el: HTMLElement, key: string): void {
  const h = hashKey(key)
  const a = GLITCH_HUES[h % GLITCH_HUES.length] ?? GLITCH_HUES[0]
  const b = GLITCH_HUES[(h >>> 3) % GLITCH_HUES.length] ?? GLITCH_HUES[1]
  const c = GLITCH_HUES[(h >>> 7) % GLITCH_HUES.length] ?? GLITCH_HUES[2]
  el.style.setProperty("--glitch-a", a)
  el.style.setProperty("--glitch-b", b)
  el.style.setProperty("--glitch-c", c)
  el.style.setProperty("--glitch-skew", `${((h % 9) - 4) * 0.65}deg`)
  el.style.setProperty("--glitch-shift", `${((h % 7) - 3) * 0.8}px`)
  el.style.setProperty("--glitch-stripe", `${30 + (h % 50)}deg`)
  el.dataset.glitch = String(h % 8)
}

export function clearGlitchVars(el: HTMLElement): void {
  for (const name of [
    "--glitch-a",
    "--glitch-b",
    "--glitch-c",
    "--glitch-skew",
    "--glitch-shift",
    "--glitch-stripe",
    "--analyze-int",
  ]) {
    el.style.removeProperty(name)
  }
  delete el.dataset.glitch
}

export function setAnalyzeIntensity(el: HTMLElement, ratio: number): void {
  el.style.setProperty("--analyze-int", String(Math.min(1, Math.max(0, ratio))))
}

export function markAnalyzing(key: string | null, dwellMs: number, dwellNeed: number): void {
  document.querySelectorAll<HTMLElement>("[data-scan].scan-analyze").forEach((el) => {
    if (el.dataset.scanKey !== key) {
      el.classList.remove("scan-analyze")
      if (!el.classList.contains("is-held")) clearGlitchVars(el)
    }
  })
  if (!key) return
  const el = document.querySelector<HTMLElement>(`[data-scan-key="${CSS.escape(key)}"]`)
  if (!el) return
  applyGlitchVars(el, key)
  el.classList.add("scan-analyze")
  setAnalyzeIntensity(el, dwellNeed > 0 ? dwellMs / dwellNeed : 0)
}

export function syncHeldGlitch(heldKeys: Set<string>): void {
  document.querySelectorAll<HTMLElement>("[data-scan].is-held").forEach((el) => {
    const key = el.dataset.scanKey
    if (!key || !heldKeys.has(key)) {
      el.classList.remove("scan-marked")
      clearGlitchVars(el)
    }
  })
  for (const key of heldKeys) {
    const el = document.querySelector<HTMLElement>(`[data-scan-key="${CSS.escape(key)}"]`)
    if (!el) continue
    applyGlitchVars(el, key)
    el.classList.add("scan-marked")
  }
}
