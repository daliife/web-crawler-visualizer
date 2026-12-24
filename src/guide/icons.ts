const svg = (body: string) =>
  `<svg class="ui-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`

export const ICON_HELP = svg(
  '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.25c-.7.4-1.1.9-1.1 1.75"/><path d="M12 17h.01"/>',
)

export const ICON_PLAY = svg('<polygon points="8 6 18 12 8 18 8 6" fill="currentColor" stroke="none"/>')

export const ICON_PAUSE = svg(
  '<rect x="7" y="6" width="3.5" height="12" rx="0.6" fill="currentColor" stroke="none"/><rect x="13.5" y="6" width="3.5" height="12" rx="0.6" fill="currentColor" stroke="none"/>',
)

export const ICON_SEARCH = svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>')

export const ICON_REPLAY = svg('<path d="M4 5v5h5"/><path d="M4.6 10A8 8 0 1 1 4 13.5"/>')
