export type Section = {
  id: string
  title: string
  body: string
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
  lede: string
  toc: string
  skipHeading: string
  skipNav: [string, string, string]
  skipCookie: string
  skipScript: string
  skipExplain: string
  recapTitle: string
  recapIdle: string
  recapSkip: string
  sections: Section[]
  referencesTitle: string
  references: string[]
}
