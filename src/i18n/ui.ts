import type { FragmentKind, SkipReason } from "../guide/fragment"
import type { Locale } from "./locale"

export type Stage = "open" | "read" | "follow"

export type UiCopy = {
  title: string
  description: string
  how: string
  play: string
  pause: string
  replay: string
  playHint: string
  speed: (value: number) => string
  langLabel: string
  themeDark: string
  themeLight: string
  themeToDark: string
  themeToLight: string
  bigScreen: { title: string; text: string; hint: string }

  introTitle: string
  introLead: string
  introSteps: Record<Stage, { title: string; text: string }>
  introHint: string
  introStart: string

  crawlLabel: string
  stage: Record<Stage, string>
  stageHint: Record<Stage, string>
  progressLabel: (done: number, total: number) => string

  waiting: string
  nextPage: string
  verdict: { checking: string; indexed: string; queued: string; duplicate: string; out: string; unread: string }
  reason: Record<Exclude<FragmentKind, "skip">, string>
  reasonDuplicate: string
  reasonSkip: Record<SkipReason, string>

  resultsLabel: string
  index: string
  indexRows: Record<"phrase" | "identifier" | "citation", string>
  queue: string
  queueEmpty: string
  out: string

  finaleTitle: string
  finaleLead: (kept: number, out: number, pages: number) => string
  finaleHere: string
  searchTitle: string
  searchLead: string
  searchTerms: string[]
  searchFound: string
  searchOut: string
  searchUnread: string
  finaleReplay: string
  finaleClose: string

  recapSummary: (total: number, links: number, ids: number, citations: number, phrases: number) => string
}

const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export const UI: Record<Locale, UiCopy> = {
  en: {
    title: "Web crawler visualizer",
    description: "See how a web crawler works: it opens a page, keeps the useful pieces, and follows the links to the next one.",
    how: "What is this?",
    play: "Play",
    pause: "Pause",
    replay: "Replay",
    playHint: "Play moves down the page for you. You can also scroll, and the spider reads what you show it.",
    speed: (value) => `Speed: ${value}×`,
    langLabel: "Language",
    themeDark: "Dark mode",
    themeLight: "Light mode",
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
    bigScreen: {
      title: "This demo needs a bigger screen",
      text: "Open it on a computer to watch a spider read a web page and choose what to keep.",
      hint: "Already on a computer? Make the window wider or zoom out.",
    },

    introTitle: "What is a web crawler?",
    introLead:
      "A program that visits web pages on its own, one after another. Search engines use crawlers to find out what is on the web.",
    introSteps: {
      open: { title: "Open a page", text: "It asks for an address and gets the page back." },
      read: { title: "Read it", text: "It keeps words, names, and links. It leaves out menus, ads, and notices." },
      follow: { title: "Follow the links", text: "Each link is a page to visit next. Then it starts again." },
    },
    introHint: "The spider is the crawler. This is one example page, and nothing is downloaded.",
    introStart: "Watch one visit",

    crawlLabel: "The crawl, step by step",
    stage: { open: "Open", read: "Read", follow: "Follow" },
    stageHint: {
      open: "The crawler asks for one address, and the page answers.",
      read: "It checks each piece: keep it, or leave it out?",
      follow: "This page is done. Its links are the next pages.",
    },
    progressLabel: (done, total) => `${done} of ${total} pieces read`,

    waiting: "Opening the page…",
    nextPage: "Next page",
    verdict: {
      checking: "Reading",
      indexed: "Saved",
      queued: "New page to visit",
      duplicate: "Already on the list",
      out: "Left out",
      unread: "Not read yet",
    },
    reason: {
      link: "A link leads to another page, so its address goes on the list.",
      citation: "It says where a claim comes from.",
      identifier: "A name or code tells this page apart from others.",
      phrase: "These are the words people will search for.",
    },
    reasonDuplicate: "Another link already led to this page. One visit is enough.",
    reasonSkip: {
      menu: "The same menu is on every page. It says nothing about this one.",
      cookie: "A notice for visitors, not part of the article.",
      ad: "An ad. It has nothing to do with the article.",
    },

    resultsLabel: "What this visit collects",
    index: "Saved in the index",
    indexRows: {
      phrase: "Words",
      identifier: "Names, codes",
      citation: "Sources",
    },
    queue: "Pages to visit next",
    queueEmpty: "No links found yet",
    out: "Left out",

    finaleTitle: "On to the next page",
    finaleLead: (kept, out, pages) =>
      `The crawler saved ${n(kept, "piece", "pieces")}, left out ${out}, and found ${n(pages, "new page", "new pages")}. Now it opens the first one and does it all again.`,
    finaleHere: "this page",
    searchTitle: "Why do all this? So people can search.",
    searchLead: "A search engine looks in the saved index, not at the live web. Try a word:",
    searchTerms: ["404", "ISBN", "waiting list", "shoes"],
    searchFound: "1 page found",
    searchOut: "No pages found. That word was only in the ad, and the crawler left it out.",
    searchUnread: "No pages found. The spider did not reach that piece on this visit.",
    finaleReplay: "Watch again",
    finaleClose: "Explore the page",

    recapSummary: (total, links, ids, citations, phrases) =>
      `This visit kept ${n(total, "piece", "pieces")}: ${n(links, "link", "links")}, ${n(ids, "name or code", "names or codes")}, ${n(citations, "source", "sources")}, and ${n(phrases, "group of words", "groups of words")}.`,
  },
  ca: {
    title: "Visualitzador de crawler web",
    description: "Mira com funciona un crawler web: obre una pàgina, desa les peces útils i segueix els enllaços cap a la següent.",
    how: "Què és això?",
    play: "Play",
    pause: "Pausa",
    replay: "Repeteix",
    playHint: "Play baixa per la pàgina per tu. També pots desplaçar-te, i l'aranya llegeix el que li mostres.",
    speed: (value) => `Velocitat: ${value}×`,
    langLabel: "Llengua",
    themeDark: "Mode fosc",
    themeLight: "Mode clar",
    themeToDark: "Canvia al mode fosc",
    themeToLight: "Canvia al mode clar",
    bigScreen: {
      title: "Aquesta demo necessita una pantalla més gran",
      text: "Obre-la en un ordinador per veure com una aranya llegeix una pàgina web i tria què desa.",
      hint: "Ja ets en un ordinador? Eixampla la finestra o redueix el zoom.",
    },

    introTitle: "Què és un crawler web?",
    introLead:
      "Un programa que visita pàgines web tot sol, una darrere l'altra. Els cercadors fan servir crawlers per saber què hi ha al web.",
    introSteps: {
      open: { title: "Obre una pàgina", text: "Demana una adreça i rep la pàgina." },
      read: { title: "La llegeix", text: "Desa paraules, noms i enllaços. Descarta menús, anuncis i avisos." },
      follow: { title: "Segueix els enllaços", text: "Cada enllaç és una pàgina per visitar. I torna a començar." },
    },
    introHint: "L'aranya és el crawler. És una sola pàgina d'exemple i no es baixa res.",
    introStart: "Mira una visita",

    crawlLabel: "El recorregut, pas a pas",
    stage: { open: "Obre", read: "Llegeix", follow: "Segueix" },
    stageHint: {
      open: "El crawler demana una adreça i la pàgina respon.",
      read: "Comprova cada peça: la desa o la descarta?",
      follow: "Pàgina acabada. Els seus enllaços són les pàgines següents.",
    },
    progressLabel: (done, total) => `${done} de ${total} peces llegides`,

    waiting: "Obrint la pàgina…",
    nextPage: "Pàgina següent",
    verdict: {
      checking: "Llegint",
      indexed: "Desat",
      queued: "Pàgina nova per visitar",
      duplicate: "Ja és a la llista",
      out: "Descartat",
      unread: "Encara no llegit",
    },
    reason: {
      link: "Un enllaç porta a una altra pàgina: l'adreça va a la llista.",
      citation: "Diu d'on surt una afirmació.",
      identifier: "Un nom o codi distingeix aquesta pàgina de les altres.",
      phrase: "Són les paraules que la gent buscarà.",
    },
    reasonDuplicate: "Un altre enllaç ja portava a aquesta pàgina. Amb una visita n'hi ha prou.",
    reasonSkip: {
      menu: "El mateix menú surt a cada pàgina. No diu res d'aquesta.",
      cookie: "Un avís per als visitants, no és part de l'article.",
      ad: "Un anunci. No té res a veure amb l'article.",
    },

    resultsLabel: "Què recull aquesta visita",
    index: "Desat a l'índex",
    indexRows: {
      phrase: "Paraules",
      identifier: "Noms, codis",
      citation: "Fonts",
    },
    queue: "Pàgines per visitar",
    queueEmpty: "Encara no hi ha enllaços",
    out: "Descartat",

    finaleTitle: "Cap a la pàgina següent",
    finaleLead: (kept, out, pages) =>
      `El crawler ha desat ${n(kept, "peça", "peces")}, n'ha descartat ${out} i ha trobat ${n(pages, "pàgina nova", "pàgines noves")}. Ara obre la primera i torna a començar.`,
    finaleHere: "aquesta pàgina",
    searchTitle: "Per què serveix? Perquè la gent pugui cercar.",
    searchLead: "Un cercador mira l'índex desat, no el web en directe. Prova una paraula:",
    searchTerms: ["404", "ISBN", "llista d'espera", "sabates"],
    searchFound: "1 pàgina trobada",
    searchOut: "Cap pàgina trobada. Aquesta paraula només era a l'anunci, i el crawler l'ha descartat.",
    searchUnread: "Cap pàgina trobada. L'aranya no ha arribat a aquesta peça en aquesta visita.",
    finaleReplay: "Torna-ho a veure",
    finaleClose: "Explora la pàgina",

    recapSummary: (total, links, ids, citations, phrases) =>
      `Aquesta visita ha desat ${n(total, "peça", "peces")}: ${n(links, "enllaç", "enllaços")}, ${n(ids, "nom o codi", "noms o codis")}, ${n(citations, "font", "fonts")} i ${n(phrases, "grup de paraules", "grups de paraules")}.`,
  },
  es: {
    title: "Visualizador de crawler web",
    description: "Mira cómo funciona un crawler web: abre una página, guarda las piezas útiles y sigue los enlaces hacia la siguiente.",
    how: "¿Qué es esto?",
    play: "Play",
    pause: "Pausa",
    replay: "Repetir",
    playHint: "Play baja por la página por ti. También puedes desplazarte, y la araña lee lo que le muestras.",
    speed: (value) => `Velocidad: ${value}×`,
    langLabel: "Idioma",
    themeDark: "Modo oscuro",
    themeLight: "Modo claro",
    themeToDark: "Cambiar al modo oscuro",
    themeToLight: "Cambiar al modo claro",
    bigScreen: {
      title: "Esta demo necesita una pantalla más grande",
      text: "Ábrela en un ordenador para ver cómo una araña lee una página web y elige qué guardar.",
      hint: "¿Ya estás en un ordenador? Ensancha la ventana o reduce el zoom.",
    },

    introTitle: "¿Qué es un crawler web?",
    introLead:
      "Un programa que visita páginas web por su cuenta, una tras otra. Los buscadores usan crawlers para saber qué hay en la web.",
    introSteps: {
      open: { title: "Abre una página", text: "Pide una dirección y recibe la página." },
      read: { title: "La lee", text: "Guarda palabras, nombres y enlaces. Descarta menús, anuncios y avisos." },
      follow: { title: "Sigue los enlaces", text: "Cada enlace es una página por visitar. Y vuelve a empezar." },
    },
    introHint: "La araña es el crawler. Es una sola página de ejemplo y no se descarga nada.",
    introStart: "Mira una visita",

    crawlLabel: "El recorrido, paso a paso",
    stage: { open: "Abre", read: "Lee", follow: "Sigue" },
    stageHint: {
      open: "El crawler pide una dirección y la página responde.",
      read: "Comprueba cada pieza: ¿la guarda o la descarta?",
      follow: "Página terminada. Sus enlaces son las páginas siguientes.",
    },
    progressLabel: (done, total) => `${done} de ${total} piezas leídas`,

    waiting: "Abriendo la página…",
    nextPage: "Página siguiente",
    verdict: {
      checking: "Leyendo",
      indexed: "Guardado",
      queued: "Página nueva por visitar",
      duplicate: "Ya está en la lista",
      out: "Descartado",
      unread: "Aún sin leer",
    },
    reason: {
      link: "Un enlace lleva a otra página: su dirección va a la lista.",
      citation: "Dice de dónde sale una afirmación.",
      identifier: "Un nombre o código distingue esta página de las demás.",
      phrase: "Son las palabras que la gente buscará.",
    },
    reasonDuplicate: "Otro enlace ya llevaba a esta página. Con una visita basta.",
    reasonSkip: {
      menu: "El mismo menú sale en cada página. No dice nada de esta.",
      cookie: "Un aviso para los visitantes, no es parte del artículo.",
      ad: "Un anuncio. No tiene nada que ver con el artículo.",
    },

    resultsLabel: "Qué recoge esta visita",
    index: "Guardado en el índice",
    indexRows: {
      phrase: "Palabras",
      identifier: "Nombres, códigos",
      citation: "Fuentes",
    },
    queue: "Páginas por visitar",
    queueEmpty: "Aún no hay enlaces",
    out: "Descartado",

    finaleTitle: "A por la página siguiente",
    finaleLead: (kept, out, pages) =>
      `El crawler ha guardado ${n(kept, "pieza", "piezas")}, ha descartado ${out} y ha encontrado ${n(pages, "página nueva", "páginas nuevas")}. Ahora abre la primera y vuelve a empezar.`,
    finaleHere: "esta página",
    searchTitle: "¿Para qué sirve? Para que la gente pueda buscar.",
    searchLead: "Un buscador mira el índice guardado, no la web en directo. Prueba una palabra:",
    searchTerms: ["404", "ISBN", "lista de espera", "zapatos"],
    searchFound: "1 página encontrada",
    searchOut: "Ninguna página encontrada. Esa palabra solo estaba en el anuncio, y el crawler lo descartó.",
    searchUnread: "Ninguna página encontrada. La araña no llegó a esa pieza en esta visita.",
    finaleReplay: "Verlo otra vez",
    finaleClose: "Explorar la página",

    recapSummary: (total, links, ids, citations, phrases) =>
      `Esta visita ha guardado ${n(total, "pieza", "piezas")}: ${n(links, "enlace", "enlaces")}, ${n(ids, "nombre o código", "nombres o códigos")}, ${n(citations, "fuente", "fuentes")} y ${n(phrases, "grupo de palabras", "grupos de palabras")}.`,
  },
}

export function ui(locale: Locale): UiCopy {
  return UI[locale]
}
