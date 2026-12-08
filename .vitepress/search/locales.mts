/*
 * Languages of the site, read from `locales.json` at the root of the
 * repository, the one place that lists them. `config.mts` builds an app per
 * entry, and the indexer and ./check.mts refuse a build that is missing one,
 * so that a locale cannot drop out of the search unnoticed.
 *
 * This module lives here and reads the file with nothing but Node, because the
 * `search-init` image runs the indexer from `.vitepress/search/` alone; the
 * image carries `locales.json` at the same place relative to it, see
 * docker/Dockerfile.
 */
import { readFileSync } from 'node:fs'

export interface Locale {
  /** Language of the app and of its PO file, also its base path (`/<code>/`). */
  code: string
  /** Name of the language in that language, for the language switcher. */
  label: string
  /** Name of the language in English. */
  name: string
  /** Typesense locale of the language, and whether its stemmer is used. */
  typesense: { locale: string; stem: boolean }
}

/*
 * A language code is two lowercase letters with an optional region
 * (`pt_BR`): nginx tells the apps apart from the pages by that shape, see
 * docker/nginx/conf.d/default.conf.
 */
const codeShape = /^[a-z]{2}(?:_[A-Z]{2})?$/

function loadLocales(): Locale[] {
  const file = new URL('../../locales.json', import.meta.url)
  const locales = JSON.parse(readFileSync(file, 'utf8')).locales as Locale[]

  for (const entry of locales) {
    const { code, label, name, typesense } = entry ?? {}
    const valid =
      typeof code === 'string' &&
      codeShape.test(code) &&
      typeof label === 'string' &&
      label.trim() !== '' &&
      typeof name === 'string' &&
      name.trim() !== '' &&
      typeof typesense?.locale === 'string' &&
      typeof typesense?.stem === 'boolean'

    if (!valid) throw new Error(`locales.json: invalid entry ${JSON.stringify(entry)}`)
  }

  const codes = locales.map(({ code }) => code)

  // English is the source of every other language and the fallback of the
  // MCP server and of the language detection of nginx.
  if (!codes.includes('en')) throw new Error('locales.json: English (en) is missing')
  if (new Set(codes).size !== codes.length) throw new Error(`locales.json: duplicate code in ${codes.join(', ')}`)

  return locales
}

export const locales: Locale[] = loadLocales()

/** The codes of the languages, in the order of the language switcher. */
export const supportedLocales: string[] = locales.map(({ code }) => code)

/** Entry of a language by its code. */
export function localeOf(code: string): Locale {
  const entry = locales.find((l) => l.code === code)

  if (!entry) throw new Error(`Unknown locale "${code}" (see locales.json)`)

  return entry
}
