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
  const laserStroke = rgbVar("--laser-line")
  const laserCore = rgbVar("--laser-core")
  const laserHalo = rgbVar("--laser-halo")
  const eye = rgbVar("--spider-eye")

  for (const slot of scene.slots) {
    slot.path.setAttribute("stroke", `rgb(${leg})`)
    slot.rect.style.background = `rgb(${mark})`
    for (const node of [slot.shoulder, slot.mid, slot.knee, slot.foot]) {
      node.setAttribute("fill", `rgb(${joint})`)
      node.setAttribute("stroke", "none")
    }
  }

  const shell = scene.body.querySelector(".spider-shell")
  shell?.setAttribute("fill", `rgb(${bodyFill})`)
  shell?.setAttribute("stroke", `rgb(${bodyStroke})`)
  const scan = scene.body.querySelector(".spider-scan")
  scan?.setAttribute("fill", `rgb(${eye})`)
  const sensor = scene.body.querySelector(".spider-eye")
  sensor?.setAttribute("fill", `rgb(${eye})`)
  sensor?.setAttribute("stroke", "none")

  scene.aimShadow.setAttribute("stroke", `rgb(${laserHalo})`)
  scene.aimLine.setAttribute("stroke", `rgb(${laserCore})`)
  scene.aimMark.setAttribute("fill", `rgb(${laserStroke})`)
  scene.aimMark.setAttribute("stroke", `rgb(${laserCore})`)
}
