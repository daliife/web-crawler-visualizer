import { cite, ident, link, phrase } from "./markup"
import type { ArticleCopy } from "./types"

export const es: ArticleCopy = {
  hatnote: "Mira la araña. Comprueba las piezas útiles de esta página y guarda lo que un crawler almacenaría.",
  title: "Cómo lee un crawler una página",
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
  lede:
    "Un crawler web no ve un diseño terminado. Abre una página, anota las piezas útiles y sigue enlaces hacia la página siguiente. Esta página es el ejemplo. La araña solo hace visible la lectura.",
  toc: "Contenido",
  skipHeading: "Cosas que este crawler omite",
  skipNav: ["Inicio", "Temas", "Buscar"],
  skipCookie: "Este sitio usa cookies para recordar la visita.",
  skipScript: "<script>showAdBanner()</script>",
  skipExplain: "Los menús, los avisos de cookies y los scripts se repiten en muchas páginas. Un crawler suele dejarlos fuera para que la página guardada hable del artículo.",
  recapTitle: "Qué ha guardado esta visita",
  recapIdle: "El resumen se completa a medida que la araña guarda piezas de la página.",
  recapSkip: "Ha omitido el menú, el aviso de cookies y el script, porque no son el artículo.",
  referencesTitle: "Notas cortas",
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
          guarda la nueva dirección. ${cite("Nota 1")} Este primer paso solo
          es el sobre, todavía no el artículo.
        </p>
        <p>
          La respuesta también trae etiquetas cortas. ${phrase("Content-Type")}
          dice si el archivo es una página web. ${ident("ETag: crawl-18")}
          permite preguntar más adelante si ha cambiado. ${cite("Nota 2")}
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
          gente ha venido a leer. ${cite("Nota 3")}
        </p>
        <p>
          Los bloques ${ident("<script>")} no se ejecutan. Ejecutarlos
          significaría actuar como un navegador en la página de otra persona.
          ${cite("Nota 4")}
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
          se completan con la página actual. ${cite("Nota 5")}
        </p>
        <p>
          No se sigue cada enlace. ${phrase("mailto")} es un correo, no una
          página. ${ident("rel=nofollow")} es un aviso para dejar ese enlace
          fuera de la ${link("lista de espera", "#frontier")}. ${cite("Nota 6")}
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
          corte que no existía. ${cite("Nota 7")}
        </p>
        <p>
          Hay texto presente que aun así no es útil. El ${phrase("texto alternativo")}
          de una imagen decorativa puede repetir solo un pie. ${cite("Nota 8")}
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
          la página. ${cite("Nota 9")}
        </p>
        <p>
          ${ident("sha256:9f3a")} es una huella de la página. Si cambia una
          coma, cambia la huella. Eso la hace una buena comprobación, no un
          buen nombre. ${cite("Nota 10")}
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
          ${link("flechas sin nombre", "#graph")}. ${cite("Nota 11")}
        </p>
      `,
    },
    {
      id: "skip",
      title: "Dejar algunas cosas fuera",
      body: `
        <p>
          Los ${phrase("avisos de cookies")} no son el artículo. Los
          ${phrase("píxeles de seguimiento")} dicen a otro sitio que el
          crawler ha pasado. ${cite("Nota 12")} Una lista corta de omisiones
          es más segura que una larga.
        </p>
        <p>
          Un ${phrase("PDF")} se anota y se trata más tarde. Una
          ${phrase("imagen")} suele aportar la dirección y la descripción
          corta, no el dibujo mismo. ${cite("Nota 13")}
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
          despacio». ${phrase("Crawl-delay")} es el sitio pidiendo una pausa.
          ${cite("Nota 14")}
        </p>
        <p>
          El crawler también debe decir quién es. Un bot sin nombre parece
          el tráfico que un sitio ya intenta bloquear. ${cite("Nota 15")}
        </p>
      `,
    },
    {
      id: "render",
      title: "Algunas páginas necesitan un navegador",
      body: `
        <p>
          Algunas páginas ya están completas cuando llega el archivo. Otras
          quedan vacías hasta que un script las rellena. Un crawler que no
          ejecuta scripts puede perder el artículo. Un crawler que siempre
          abre un navegador pierde tiempo en páginas que no lo necesitaban.
          ${cite("Nota 16")}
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
          ${cite("Nota 17")}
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
          derroche para otra. ${cite("Nota 18")}
        </p>
        <p>
          Si una página falta dos veces, el crawler puede retirarla.
          ${cite("Nota 19")}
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
          espera. Anotar cuándo hay que volver. ${cite("Nota 20")}
        </p>
        <p>
          La araña de esta página hace la mitad de ese trabajo. Señala
          piezas útiles y las guarda. No se descarga nada. Desplázate, y
          cambia el conjunto de piezas a la vista. ${cite("Nota 21")}
        </p>
      `,
    },
  ],
  references: [
    `${cite("Nota 1")}. ${phrase("Abrir la página primero")}. La respuesta y la dirección se guardan juntas.`,
    `${cite("Nota 2")}. ${phrase("Guardar las etiquetas cortas")}. ${ident("ETag")} puede ahorrar una descarga más adelante.`,
    `${cite("Nota 3")}. ${phrase("Dejar el marco que se repite")}. Los menús no suelen ser el artículo.`,
    `${cite("Nota 4")}. ${phrase("No ejecutar scripts")} si un paso posterior no pide un navegador.`,
    `${cite("Nota 5")}. ${phrase("Completar cada enlace")} antes de tratarlo como una página.`,
    `${cite("Nota 6")}. ${phrase("No se sigue cada enlace")}. Los enlaces de correo no son páginas.`,
    `${cite("Nota 7")}. ${phrase("Guardar el texto en piezas")} para que una cita conserve la frase.`,
    `${cite("Nota 8")}. ${phrase("Omitir etiquetas repetidas")} cuando las mismas palabras ya están.`,
    `${cite("Nota 9")}. ${phrase("Preferir nombres estables")} como ${ident("doi:10.1145/crawl.19")}.`,
    `${cite("Nota 10")}. ${phrase("Una huella comprueba un cambio")}. Es un mal nombre.`,
    `${cite("Nota 11")}. ${phrase("Una cita guarda las palabras y el origen")}.`,
    `${cite("Nota 12")}. ${phrase("Omitir avisos de cookies y píxeles de seguimiento")}.`,
    `${cite("Nota 13")}. ${phrase("Anotar un PDF")} y tratarlo más tarde.`,
    `${cite("Nota 14")}. ${phrase("Ir más despacio cuando el sitio lo pide")}.`,
    `${cite("Nota 15")}. ${phrase("Decir quién es el crawler")}.`,
    `${cite("Nota 16")}. ${phrase("Usar un navegador solo cuando la página está vacía")}.`,
    `${cite("Nota 17")}. ${phrase("Una página es un mapa de enlaces")}.`,
    `${cite("Nota 18")}. ${phrase("Volver con un ritmo que encaje con la página")}.`,
    `${cite("Nota 19")}. ${phrase("Retirar una página que sigue faltando")}.`,
    `${cite("Nota 20")}. ${phrase("Una visita guarda texto, nombres y enlaces")}.`,
    `${cite("Nota 21")}. ${phrase("Esta demo no descarga nada")}. Solo muestra la lectura.`,
  ],
}
