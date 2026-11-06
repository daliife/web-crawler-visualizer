import type { Scene } from "./scene"

function rgbVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function applySpiderTheme(scene: Scene): void {
  const leg = rgbVar("--spider-leg")
  const joint = rgbVar("--spider-joint-fill")
  const mark = rgbVar("--spider-mark")
  const bodyFill = rgbVar("--spider-body-fill")
  const bodyStroke = rgbVar("--spider-body-stroke")
  const gazeStroke = rgbVar("--gaze-line")
  const gazeCore = rgbVar("--gaze-core")
  const gazeHalo = rgbVar("--gaze-halo")

  for (const slot of scene.slots) {
    slot.path.setAttribute("stroke", `rgb(${leg})`)
    slot.rect.style.background = `rgba(${mark}, 0.82)`
    for (const node of [slot.shoulder, slot.mid, slot.knee, slot.foot]) {
      node.setAttribute("fill", `rgb(${joint})`)
      node.setAttribute("stroke", "none")
    }
  }

  const shell = scene.body.querySelector(".spider-shell")
  shell?.setAttribute("fill", `rgb(${bodyFill})`)
  shell?.setAttribute("stroke", `rgb(${bodyStroke})`)
  const sensor = scene.body.querySelector(".spider-eye")
  sensor?.setAttribute("fill", `rgb(${gazeCore})`)
  sensor?.setAttribute("stroke", "none")

  scene.aimShadow.setAttribute("stroke", `rgb(${gazeHalo})`)
  scene.aimLine.setAttribute("stroke", `rgb(${gazeCore})`)
  scene.aimMark.setAttribute("fill", `rgb(${gazeStroke})`)
  scene.aimMark.setAttribute("stroke", `rgb(${gazeCore})`)
}
