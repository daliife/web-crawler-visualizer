import { cite, ident, link, phrase } from "./markup"
import type { ArticleCopy } from "./types"

export const ca: ArticleCopy = {
  hatnote: "Mira l'aranya. Comprova les peces útils d'aquesta pàgina i desa el que un crawler guardaria.",
  title: "Com llegeix un crawler una pàgina",
  caption: "Crawler web",
  typeLabel: "Què és",
  typeValue: "un programa que visita pàgines",
  inputLabel: "Què rep",
  inputUrl: "una adreça web",
  inputAnd: "i",
  inputHeaders: "una resposta curta del lloc",
  keepsLabel: "Què desa",
  keepsText: "text",
  keepsIds: "noms i codis",
  keepsLinks: "enllaços",
  skipsLabel: "Què omet",
  skipsScripts: "scripts",
  skipsCookies: "avisos de galetes",
  exampleLabel: "Aquesta visita",
  exampleValue: "visit-id: 7f20",
  lede:
    "Un crawler web no veu un disseny acabat. Obre una pàgina, anota les peces útils i segueix enllaços cap a la pàgina següent. Aquesta pàgina és l'exemple. L'aranya només fa visible la lectura.",
  toc: "Contingut",
  skipHeading: "Coses que aquest crawler omet",
  skipNav: ["Inici", "Temes", "Cerca"],
  skipCookie: "Aquest lloc usa galetes per recordar la visita.",
  skipScript: "<script>showAdBanner()</script>",
  skipExplain: "Els menús, els avisos de galetes i els scripts es repeteixen a moltes pàgines. Un crawler acostuma a deixar-los fora perquè la pàgina desada parli de l'article.",
  recapTitle: "Què ha desat aquesta visita",
  recapIdle: "El resum s'omple a mesura que l'aranya desa peces de la pàgina.",
  recapSkip: "Ha omès el menú, l'avís de galetes i l'script, perquè no són l'article.",
  referencesTitle: "Notes curtes",
  sections: [
    {
      id: "fetch",
      title: "Obrir la pàgina",
      body: `
        <p>
          La visita comença amb una petició senzilla. El crawler demana una
          ${phrase("adreça web")} i rep una resposta. Un ${ident("200")} vol
          dir que la pàgina hi és. Un ${ident("404")} vol dir que no hi és.
          Un ${ident("301")} vol dir que s'ha mogut, i el crawler desa la
          nova adreça. ${cite("Nota 1")} Aquest primer pas només és el sobre,
          encara no l'article.
        </p>
        <p>
          La resposta també porta etiquetes curtes. ${phrase("Content-Type")}
          diu si el fitxer és una pàgina web. ${ident("ETag: crawl-18")}
          permet preguntar més endavant si ha canviat. ${cite("Nota 2")}
        </p>
      `,
    },
    {
      id: "parse",
      title: "Llegir la pàgina i ignorar el marc",
      body: `
        <p>
          La pàgina arriba com un arbre de peces. El crawler desa les peces
          que tenen ${phrase("text")} o ${phrase("enllaços")}, i deixa la
          resta. Un ${phrase("menú")} que es repeteix a cada pàgina sol ser
          soroll. L'${link("article principal", "#text")} és el que la gent
          ha vingut a llegir. ${cite("Nota 3")}
        </p>
        <p>
          Els blocs ${ident("<script>")} no s'executen. Executar-los voldria
          dir actuar com un navegador a la pàgina d'algú altre. ${cite("Nota 4")}
        </p>
      `,
    },
    {
      id: "links",
      title: "Els enllaços són les pàgines següents",
      body: `
        <p>
          Cada ${phrase("enllaç")} és una visita possible. El crawler completa
          les adreces curtes i tracta ${ident("www.example.test")} i el nom
          sol com el mateix lloc. Els ${link("enllaços relatius", "#graph")}
          es completen amb la pàgina actual. ${cite("Nota 5")}
        </p>
        <p>
          No se segueix cada enllaç. ${phrase("mailto")} és un correu, no una
          pàgina. ${ident("rel=nofollow")} és un avís per deixar aquell
          enllaç fora de la ${link("llista d'espera", "#frontier")}.
          ${cite("Nota 6")}
        </p>
      `,
    },
    {
      id: "text",
      title: "Desar les paraules",
      body: `
        <p>
          Les paraules es desen en peces, no en un sol bloc. Un
          ${phrase("títol")} obre una part nova. Un ${phrase("paràgraf")} és
          una unitat. Més endavant, una cerca pot citar
          ${phrase("la frase al voltant d'un resultat")} sense inventar un
          tall que no hi era. ${cite("Nota 7")}
        </p>
        <p>
          Hi ha text present que igualment no és útil. El ${phrase("text alternatiu")}
          d'una imatge decorativa pot repetir només un peu. ${cite("Nota 8")}
        </p>
      `,
    },
    {
      id: "ids",
      title: "Desar noms i codis",
      body: `
        <p>
          Les pàgines anomenen la mateixa obra de diverses maneres.
          ${ident("doi:10.1145/crawl.19")} és un codi estable d'un article.
          ${ident("ISBN 978-1-4028-9460-2")} és un llibre. Un camí com
          ${ident("/notes/frontier")} pot canviar si algú reanomena la
          pàgina. ${cite("Nota 9")}
        </p>
        <p>
          ${ident("sha256:9f3a")} és una empremta de la pàgina. Si canvia una
          coma, canvia l'empremta. Això la fa una bona comprovació, no un bon
          nom. ${cite("Nota 10")}
        </p>
      `,
    },
    {
      id: "citations",
      title: "Desar d'on ve una afirmació",
      body: `
        <p>
          Una cita és un enllaç amb memòria. El crawler desa les
          ${phrase("paraules de l'enllaç")}, la ${phrase("frase del voltant")}
          i el destí. Sense això, un munt d'enllaços només són
          ${link("fletxes sense nom", "#graph")}. ${cite("Nota 11")}
        </p>
      `,
    },
    {
      id: "skip",
      title: "Deixar algunes coses fora",
      body: `
        <p>
          Els ${phrase("avisos de galetes")} no són l'article. Els
          ${phrase("píxels de seguiment")} diuen a un altre lloc que el
          crawler ha passat. ${cite("Nota 12")} Una llista curta d'omissions
          és més segura que una de llarga.
        </p>
        <p>
          Un ${phrase("PDF")} s'anota i es tracta més tard. Una
          ${phrase("imatge")} sol aportar l'adreça i la descripció curta, no
          el dibuix mateix. ${cite("Nota 13")}
        </p>
      `,
    },
    {
      id: "polite",
      title: "No accelerar un lloc",
      body: `
        <p>
          Un crawler que pot obrir moltes pàgines igualment no ha de
          martellejar un sol lloc. ${ident("429")} vol dir «vés més a poc a
          poc». ${phrase("Crawl-delay")} és el lloc demanant una pausa.
          ${cite("Nota 14")}
        </p>
        <p>
          El crawler també ha de dir qui és. Un bot sense nom sembla el
          trànsit que un lloc ja intenta bloquejar. ${cite("Nota 15")}
        </p>
      `,
    },
    {
      id: "render",
      title: "Algunes pàgines necessiten un navegador",
      body: `
        <p>
          Algunes pàgines ja són completes quan arriba el fitxer. D'altres
          queden buides fins que un script les omple. Un crawler que no
          executa scripts pot perdre l'article. Un crawler que sempre obre un
          navegador perd temps en pàgines que no el necessitaven.
          ${cite("Nota 16")}
        </p>
      `,
    },
    {
      id: "graph",
      title: "Una pàgina és un mapa d'enllaços",
      body: `
        <p>
          Després de llegir, la pàgina és un punt amb fletxes. Cada fletxa és
          un ${phrase("enllaç")}, les ${phrase("paraules d'aquell enllaç")} i
          la secció on s'ha trobat. La ${link("llista d'espera", "#frontier")}
          són simplement les fletxes que encara no s'han seguit.
          ${cite("Nota 17")}
        </p>
      `,
    },
    {
      id: "fresh",
      title: "Tornar més endavant",
      body: `
        <p>
          Les pàgines canvien. Les notícies poden canviar cada dia. Un
          reglament pot canviar unes quantes vegades l'any.
          ${ident("revisit: 36h")} pot ser correcte per a una pàgina i un
          malbaratament per a una altra. ${cite("Nota 18")}
        </p>
        <p>
          Si una pàgina falta dues vegades, el crawler la pot retirar.
          ${cite("Nota 19")}
        </p>
      `,
    },
    {
      id: "frontier",
      title: "La visita, en resum",
      body: `
        <p>
          Una visita és petita. Obrir la pàgina. Llegir-la. Desar el
          ${phrase("text")}, els ${phrase("noms i codis")} i els
          ${phrase("enllaços")}. Posar els enllaços nous a la llista
          d'espera. Anotar quan cal tornar. ${cite("Nota 20")}
        </p>
        <p>
          L'aranya d'aquesta pàgina fa el mig d'aquesta feina. Assenyala
          peces útils i les desa. No es baixa res. Desplaça't, i canvia el
          conjunt de peces a la vista. ${cite("Nota 21")}
        </p>
      `,
    },
  ],
  references: [
    `${cite("Nota 1")}. ${phrase("Obrir la pàgina primer")}. La resposta i l'adreça es desen juntes.`,
    `${cite("Nota 2")}. ${phrase("Desar les etiquetes curtes")}. ${ident("ETag")} pot estalviar una baixada més endavant.`,
    `${cite("Nota 3")}. ${phrase("Deixar el marc que es repeteix")}. Els menús no solen ser l'article.`,
    `${cite("Nota 4")}. ${phrase("No executar scripts")} si un pas posterior no demana un navegador.`,
    `${cite("Nota 5")}. ${phrase("Completar cada enllaç")} abans de tractar-lo com una pàgina.`,
    `${cite("Nota 6")}. ${phrase("No se segueix cada enllaç")}. Els enllaços de correu no són pàgines.`,
    `${cite("Nota 7")}. ${phrase("Desar el text en peces")} perquè una cita conservi la frase.`,
    `${cite("Nota 8")}. ${phrase("Ometre etiquetes repetides")} quan les mateixes paraules ja hi són.`,
    `${cite("Nota 9")}. ${phrase("Preferir noms estables")} com ${ident("doi:10.1145/crawl.19")}.`,
    `${cite("Nota 10")}. ${phrase("Una empremta comprova un canvi")}. És un mal nom.`,
    `${cite("Nota 11")}. ${phrase("Una cita desa les paraules i l'origen")}.`,
    `${cite("Nota 12")}. ${phrase("Ometre avisos de galetes i píxels de seguiment")}.`,
    `${cite("Nota 13")}. ${phrase("Anotar un PDF")} i tractar-lo més tard.`,
    `${cite("Nota 14")}. ${phrase("Anar més a poc a poc quan el lloc ho demana")}.`,
    `${cite("Nota 15")}. ${phrase("Dir qui és el crawler")}.`,
    `${cite("Nota 16")}. ${phrase("Usar un navegador només quan la pàgina és buida")}.`,
    `${cite("Nota 17")}. ${phrase("Una pàgina és un mapa d'enllaços")}.`,
    `${cite("Nota 18")}. ${phrase("Tornar amb un ritme que encaixi amb la pàgina")}.`,
    `${cite("Nota 19")}. ${phrase("Retirar una pàgina que continua faltant")}.`,
    `${cite("Nota 20")}. ${phrase("Una visita desa text, noms i enllaços")}.`,
    `${cite("Nota 21")}. ${phrase("Aquesta demo no baixa res")}. Només mostra la lectura.`,
  ],
}
