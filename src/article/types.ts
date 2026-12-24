export type Section = {
  id: string
  title: string
  body: string
}

/** Everything around the article that makes it look like a wiki. */
export type WikiCopy = {
  tagline: string
  searchHint: string
  search: string
  account: [string, string]
  languages: string
  tabs: [string, string]
  views: [string, string, string]
  from: string
  top: string
  edit: string
  cookieOk: string
  adLabel: string
  adText: string
  figure: { web: string; list: string; index: string; page: string; words: string; links: string }
  figureCaption: string
  categoriesLabel: string
  categories: string[]
  footer: string[]
}

export type ArticleCopy = {
  hatnote: string
  title: string
  caption: string
  typeLabel: string
  typeValue: string
  inputLabel: string
  inputUrl: string
  inputAnd: string
  inputHeaders: string
  keepsLabel: string
  keepsText: string
  keepsIds: string
  keepsLinks: string
  skipsLabel: string
  skipsScripts: string
  skipsCookies: string
  exampleLabel: string
  exampleValue: string
  /** Opening, bold name, joining words, bold second name, rest. */
  lede: [string, string, string, string, string]
  wiki: WikiCopy
  toc: string
  cookie: string
  recapTitle: string
  recapIdle: string
  recapSkip: string
  sections: Section[]
  referencesTitle: string
  references: string[]
}
