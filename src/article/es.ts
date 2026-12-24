import { cite, ident, link, phrase } from "./markup"
import type { ArticleCopy } from "./types"

export const es: ArticleCopy = {
  hatnote: "Este artículo trata sobre el programa. Para el animal de ocho patas, véase Araña.",
  title: "Crawler web",
  caption: "Crawler web",
  typeLabel: "Qué es",
  typeValue: "un programa que visita páginas",
  inputLabel: "Qué recibe",
  inputUrl: "una dirección web",
  inputAnd: "y",
  inputHeaders: "una respuesta corta del sitio",
  keepsLabel: "Qué guarda",
  keepsText: "texto",
  keepsIds: "nombres y códigos",
  keepsLinks: "enlaces",
  skipsLabel: "Qué omite",
  skipsScripts: "scripts",
  skipsCookies: "avisos de cookies",
  exampleLabel: "Esta visita",
  exampleValue: "visit-id: 7f20",
  lede: [
    "Un",
    "crawler web",
    ", también llamado",
    "araña",
    ", es un programa que visita páginas web por su cuenta. Abre una página, anota las piezas útiles y sigue los enlaces hacia la siguiente. No ve un diseño terminado, solo las piezas.",
  ],
  wiki: {
    tagline: "La enciclopedia de ejemplo",
    searchHint: "Buscar en Aranea",
    search: "Buscar",
    account: ["Crear una cuenta", "Acceder"],
    languages: "3 idiomas",
    tabs: ["Artículo", "Discusión"],
    views: ["Leer", "Editar", "Ver historial"],
    from: "De Aranea, la enciclopedia de ejemplo",
    top: "(Inicio)",
    edit: "editar",
    cookieOk: "Aceptar",
    adLabel: "Anuncio",
    adText: "Zapatos para arañas: compra ocho, paga cuatro",
    figure: { web: "World Wide Web", list: "Direcciones", index: "Índice", page: "páginas", words: "palabras", links: "enlaces" },
    figureCaption: "Cómo funciona un crawler web",
    categoriesLabel: "Categorías",
    categories: ["Web", "Buscadores", "Cosas con ocho patas"],
    footer: ["Esta página se editó por última vez el 24 de diciembre de 2026.", "Texto original, escrito para esta demo. Aranea no es una enciclopedia real."],
  },
  toc: "Contenido",
  cookie: "Este sitio usa cookies para recordar la visita.",
  recapTitle: "Qué ha guardado esta visita",
  recapIdle: "El resumen se completa a medida que la araña guarda piezas de la página.",
  recapSkip: "Ha omitido el menú, el aviso de cookies y el anuncio, porque no son el artículo.",
  referencesTitle: "Referencias",
  sections: [
    {
      id: "fetch",
      title: "Abrir la página",
      body: `
        <p>
          La visita empieza con una petición sencilla. El crawler pide una
          ${phrase("dirección web")} y recibe una respuesta. Un ${ident("200")}
          significa que la página está. Un ${ident("404")} significa que no
          está. Un ${ident("301")} significa que se ha movido, y el crawler
          guarda la nueva dirección.${cite("1")} Este primer paso solo
          es el sobre, todavía no el artículo.
        </p>
        <p>
          La respuesta también trae etiquetas cortas. ${phrase("Content-Type")}
          dice si el archivo es una página web. ${ident("ETag: crawl-18")}
          permite preguntar más adelante si ha cambiado.
        </p>
      `,
    },
    {
      id: "parse",
      title: "Leer la página e ignorar el marco",
      body: `
        <p>
          La página llega como un árbol de piezas. El crawler guarda las
          piezas que tienen ${phrase("texto")} o ${phrase("enlaces")}, y deja
          el resto. Un ${phrase("menú")} que se repite en cada página suele
          ser ruido. El ${link("artículo principal", "#text")} es lo que la
          gente ha venido a leer.${cite("2")}
        </p>
        <p>
          Los bloques ${ident("<script>")} no se ejecutan. Ejecutarlos
          significaría actuar como un navegador en la página de otra persona.
        </p>
      `,
    },
    {
      id: "links",
      title: "Los enlaces son las páginas siguientes",
      body: `
        <p>
          Cada ${phrase("enlace")} es una visita posible. El crawler completa
          las direcciones cortas y trata ${ident("www.example.test")} y el
          nombre solo como el mismo sitio. Los ${link("enlaces relativos", "#graph")}
          se completan con la página actual.
        </p>
        <p>
          No se sigue cada enlace. ${phrase("mailto")} es un correo, no una
          página. ${ident("rel=nofollow")} es un aviso para dejar ese enlace
          fuera de la ${link("lista de espera", "#frontier")}.${cite("3")}
        </p>
      `,
    },
    {
      id: "text",
      title: "Guardar las palabras",
      body: `
        <p>
          Las palabras se guardan en piezas, no en un solo bloque. Un
          ${phrase("título")} abre una parte nueva. Un ${phrase("párrafo")}
          es una unidad. Más adelante, una búsqueda puede citar
          ${phrase("la frase alrededor de un resultado")} sin inventar un
          corte que no existía.
        </p>
        <p>
          Hay texto presente que aun así no es útil. El ${phrase("texto alternativo")}
          de una imagen decorativa puede repetir solo un pie.
        </p>
      `,
    },
    {
      id: "ids",
      title: "Guardar nombres y códigos",
      body: `
        <p>
          Las páginas nombran la misma obra de varias maneras.
          ${ident("doi:10.1145/crawl.19")} es un código estable de un
          artículo. ${ident("ISBN 978-1-4028-9460-2")} es un libro. Una ruta
          como ${ident("/notes/frontier")} puede cambiar si alguien renombra
          la página.${cite("4")}
        </p>
        <p>
          ${ident("sha256:9f3a")} es una huella de la página. Si cambia una
          coma, cambia la huella. Eso la hace una buena comprobación, no un
          buen nombre.
        </p>
      `,
    },
    {
      id: "citations",
      title: "Guardar de dónde sale una afirmación",
      body: `
        <p>
          Una cita es un enlace con memoria. El crawler guarda las
          ${phrase("palabras del enlace")}, la ${phrase("frase de alrededor")}
          y el destino. Sin eso, un montón de enlaces solo son
          ${link("flechas sin nombre", "#graph")}.${cite("5")}
        </p>
      `,
    },
    {
      id: "skip",
      title: "Dejar algunas cosas fuera",
      body: `
        <p>
          Los avisos de cookies no son el artículo. Los
          píxeles de seguimiento dicen a otro sitio que el
          crawler ha pasado. Una lista corta de omisiones
          es más segura que una larga.
        </p>
        <p>
          Un ${phrase("PDF")} se anota y se trata más tarde. Una
          ${phrase("imagen")} suele aportar la dirección y la descripción
          corta, no el dibujo mismo.
        </p>
      `,
    },
    {
      id: "polite",
      title: "No acelerar un sitio",
      body: `
        <p>
          Un crawler que puede abrir muchas páginas aun así no debe
          martillear un solo sitio. ${ident("429")} significa «ve más
          despacio». ${link("Crawl-delay", "#fresh")} es el sitio pidiendo una pausa.${cite("6")}
        </p>
        <p>
          El crawler también debe decir quién es. Un bot sin nombre parece
          el tráfico que un sitio ya intenta bloquear.
        </p>
      `,
    },
    {
      id: "render",
      title: "Algunas páginas necesitan un navegador",
      body: `
        <p>
          Algunas páginas ya están completas cuando llega el archivo. Otras
          quedan vacías hasta que ${link("un script", "#parse")} las rellena. Un crawler que no
          ejecuta scripts puede perder el artículo. Un crawler que siempre
          abre un navegador pierde tiempo en páginas que no lo necesitaban.
        </p>
      `,
    },
    {
      id: "graph",
      title: "Una página es un mapa de enlaces",
      body: `
        <p>
          Después de leer, la página es un punto con flechas. Cada flecha es
          un ${phrase("enlace")}, las ${phrase("palabras de ese enlace")} y
          la sección donde se encontró. La ${link("lista de espera", "#frontier")}
          son simplemente las flechas que aún no se han seguido.
        </p>
      `,
    },
    {
      id: "fresh",
      title: "Volver más adelante",
      body: `
        <p>
          Las páginas cambian. Las noticias pueden cambiar cada día. Un
          reglamento puede cambiar unas cuantas veces al año.
          ${ident("revisit: 36h")} puede ser correcto para una página y un
          derroche para otra.
        </p>
        <p>
          Si una página falta dos veces, el crawler puede retirarla.
        </p>
      `,
    },
    {
      id: "frontier",
      title: "La visita, en resumen",
      body: `
        <p>
          Una visita es pequeña. Abrir la página. Leerla. Guardar el
          ${phrase("texto")}, los ${phrase("nombres y códigos")} y los
          ${phrase("enlaces")}. Poner los enlaces nuevos en la lista de
          espera. Anotar cuándo hay que volver.
        </p>
        <p>
          La araña de esta página hace la parte central de ese trabajo. Señala
          piezas útiles y las guarda. No se descarga nada. Haz clic en
          cualquier pieza para ver por qué se ha guardado.
        </p>
      `,
    },
  ],
  references: [
    `${phrase("Abrir la página primero")}. La respuesta y la dirección se guardan juntas.`,
    `${phrase("Dejar el marco que se repite")}. Los menús no suelen ser el artículo.`,
    `${phrase("No se sigue cada enlace")}. Los enlaces de correo no son páginas.`,
    `${phrase("Preferir nombres estables")} como ${ident("doi:10.1145/crawl.19")}.`,
    `${phrase("Una cita guarda las palabras y el origen")}.`,
    `${phrase("Ir más despacio cuando el sitio lo pide")}.`,
  ],
}
