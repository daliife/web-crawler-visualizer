import type { FragmentKind } from "../guide/fragment"
import type { Locale } from "./locale"

export type UiCopy = {
  title: string
  description: string
  how: string
  play: string
  pause: string
  playHint: string
  langLabel: string
  themeDark: string
  themeLight: string
  themeToDark: string
  themeToLight: string
  legendTitle: string
  legendSpider: string
  legendLook: string
  legendKeep: string
  legendSkip: string
  legendLinks: string
  legendNames: string
  legendCitations: string
  legendText: string
  extractTitle: string
  extractWait: string
  extractScroll: string
  extractNow: string
  extractStored: string
  extractCounts: string
  progressLabel: (done: number, total: number) => string
  links: string
  ids: string
  citations: string
  textRuns: string
  skipped: string
  introTitle: string
  introLead: string
  introHint: string
  introStart: string
  kind: Record<FragmentKind, string>
  reason: Record<FragmentKind, string>
  liveStored: (kind: string, text: string) => string
  recapSummary: (total: number, links: number, ids: number, citations: number, phrases: number) => string
}

export const UI: Record<Locale, UiCopy> = {
  en: {
    title: "Web crawler visualizer",
    description: "A visual demo of how a web crawler reads a page, keeps useful pieces, and skips the rest.",
    how: "How this works",
    play: "Play",
    pause: "Pause",
    playHint: "Play lets the crawler read on its own. Pause to scroll yourself.",
    langLabel: "Language",
    themeDark: "Dark mode",
    themeLight: "Light mode",
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
    legendTitle: "Marks on the page",
    legendSpider: "Crawler",
    legendLook: "Checking",
    legendKeep: "Kept",
    legendSkip: "Skipped",
    legendLinks: "Links",
    legendNames: "Names",
    legendCitations: "Citations",
    legendText: "Text",
    extractTitle: "This visit",
    extractWait: "Waiting to check a piece of this page.",
    extractScroll: "Press play, or scroll, to bring the next unread piece into view.",
    extractNow: "Checking",
    extractStored: "Kept",
    extractCounts: "Kept so far",
    progressLabel: (done, total) => `Read ${done} of ${total} pieces`,
    links: "links",
    ids: "names",
    citations: "citations",
    textRuns: "text pieces",
    skipped: "skipped",
    introTitle: "How a web crawler reads",
    introLead: "A crawler visits a page, reads it, and keeps useful pieces: text, names, and links.",
    introHint: "Watch the spider. Nothing is downloaded.",
    introStart: "Start watching",
    kind: {
      link: "Link",
      citation: "Citation",
      identifier: "Name / code",
      phrase: "Text",
    },
    reason: {
      link: "A crawler follows links to the next page.",
      citation: "A citation says where a claim came from.",
      identifier: "A name or code can identify this page later.",
      phrase: "Search needs the words on the page.",
    },
    liveStored: (kind, text) => `Kept ${kind}: ${text}`,
    recapSummary: (total, links, ids, citations, phrases) =>
      `This visit kept ${total} ${total === 1 ? "piece" : "pieces"}: ${links} ${links === 1 ? "link" : "links"}, ${ids} ${ids === 1 ? "name or code" : "names or codes"}, ${citations} ${citations === 1 ? "citation" : "citations"}, and ${phrases} ${phrases === 1 ? "text piece" : "text pieces"}.`,
  },
  ca: {
    title: "Visualitzador de crawler web",
    description: "Una demo visual de com un crawler web llegeix una pàgina, desa les peces útils i deixa la resta.",
    how: "Com funciona",
    play: "Play",
    pause: "Pausa",
    playHint: "Play deixa que el crawler llegeixi sol. Pausa per desplaçar-te tu.",
    langLabel: "Llengua",
    themeDark: "Mode fosc",
    themeLight: "Mode clar",
    themeToDark: "Canvia al mode fosc",
    themeToLight: "Canvia al mode clar",
    legendTitle: "Marques a la pàgina",
    legendSpider: "Crawler",
    legendLook: "Comprovant",
    legendKeep: "Desat",
    legendSkip: "Omès",
    legendLinks: "Enllaços",
    legendNames: "Noms",
    legendCitations: "Cites",
    legendText: "Text",
    extractTitle: "Aquesta visita",
    extractWait: "Esperant per comprovar una peça d'aquesta pàgina.",
    extractScroll: "Prem play, o desplaça't, per veure la peça següent.",
    extractNow: "Comprovant",
    extractStored: "Desat",
    extractCounts: "Desat fins ara",
    progressLabel: (done, total) => `Llegides ${done} de ${total} peces`,
    links: "enllaços",
    ids: "noms",
    citations: "cites",
    textRuns: "textos",
    skipped: "omesos",
    introTitle: "Com llegeix un crawler web",
    introLead: "Un crawler visita una pàgina, la llegeix i desa les peces útils: text, noms i enllaços.",
    introHint: "Mira l'aranya. No es baixa res.",
    introStart: "Comença a mirar",
    kind: {
      link: "Enllaç",
      citation: "Cita",
      identifier: "Nom / codi",
      phrase: "Text",
    },
    reason: {
      link: "Un crawler segueix els enllaços cap a la pàgina següent.",
      citation: "Una cita diu d'on ve una afirmació.",
      identifier: "Un nom o un codi pot identificar aquesta pàgina més endavant.",
      phrase: "La cerca necessita les paraules de la pàgina.",
    },
    liveStored: (kind, text) => `Desat ${kind}: ${text}`,
    recapSummary: (total, links, ids, citations, phrases) =>
      `Aquesta visita ha desat ${total} ${total === 1 ? "peça" : "peces"}: ${links} ${links === 1 ? "enllaç" : "enllaços"}, ${ids} ${ids === 1 ? "nom o codi" : "noms o codis"}, ${citations} ${citations === 1 ? "cita" : "cites"} i ${phrases} ${phrases === 1 ? "text" : "textos"}.`,
  },
  es: {
    title: "Visualizador de crawler web",
    description: "Una demo visual de cómo un crawler web lee una página, guarda las piezas útiles y deja el resto.",
    how: "Cómo funciona",
    play: "Play",
    pause: "Pausa",
    playHint: "Play deja que el crawler lea solo. Pausa para desplazarte tú.",
    langLabel: "Idioma",
    themeDark: "Modo oscuro",
    themeLight: "Modo claro",
    themeToDark: "Cambiar al modo oscuro",
    themeToLight: "Cambiar al modo claro",
    legendTitle: "Marcas en la página",
    legendSpider: "Crawler",
    legendLook: "Comprobando",
    legendKeep: "Guardado",
    legendSkip: "Omitido",
    legendLinks: "Enlaces",
    legendNames: "Nombres",
    legendCitations: "Citas",
    legendText: "Texto",
    extractTitle: "Esta visita",
    extractWait: "Esperando para comprobar una pieza de esta página.",
    extractScroll: "Pulsa play, o desplázate, para ver la siguiente pieza.",
    extractNow: "Comprobando",
    extractStored: "Guardado",
    extractCounts: "Guardado hasta ahora",
    progressLabel: (done, total) => `Leídas ${done} de ${total} piezas`,
    links: "enlaces",
    ids: "nombres",
    citations: "citas",
    textRuns: "textos",
    skipped: "omitidos",
    introTitle: "Cómo lee un crawler web",
    introLead: "Un crawler visita una página, la lee y guarda las piezas útiles: texto, nombres y enlaces.",
    introHint: "Mira la araña. No se descarga nada.",
    introStart: "Empezar a mirar",
    kind: {
      link: "Enlace",
      citation: "Cita",
      identifier: "Nombre / código",
      phrase: "Texto",
    },
    reason: {
      link: "Un crawler sigue los enlaces hacia la página siguiente.",
      citation: "Una cita dice de dónde sale una afirmación.",
      identifier: "Un nombre o un código puede identificar esta página más adelante.",
      phrase: "La búsqueda necesita las palabras de la página.",
    },
    liveStored: (kind, text) => `Guardado ${kind}: ${text}`,
    recapSummary: (total, links, ids, citations, phrases) =>
      `Esta visita ha guardado ${total} ${total === 1 ? "pieza" : "piezas"}: ${links} ${links === 1 ? "enlace" : "enlaces"}, ${ids} ${ids === 1 ? "nombre o código" : "nombres o códigos"}, ${citations} ${citations === 1 ? "cita" : "citas"} y ${phrases} ${phrases === 1 ? "texto" : "textos"}.`,
  },
}

export function ui(locale: Locale): UiCopy {
  return UI[locale]
}
