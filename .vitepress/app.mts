/*
 * Serves or builds the app of a language, so that package.json needs no
 * script per language:
 *
 *   pnpm dev [locale] [options]    one language, English by default
 *   pnpm build [locale…] [options]  the named languages, or all of them
 *
 * Options go to VitePress, for example `pnpm dev de --port 5174`.
 *
 * Every language but English is generated from its PO file first (see
 * .gitlab/i18n_locale.sh), then built as an app of its own with its own base
 * path, selected by `BUILD_LOCALE` (see config.mts). The languages come from
 * `locales.json`.
 */
import { spawnSync } from 'node:child_process'
import { supportedLocales } from './search/locales.mts'

// The locales come first; the first option and everything after it, values
// included (`--port 5174`), are passed on to VitePress.
const [command, ...args] = process.argv.slice(2)
const firstOption = args.findIndex((arg) => arg.startsWith('-'))
const requested = firstOption < 0 ? args : args.slice(0, firstOption)
const options = firstOption < 0 ? [] : args.slice(firstOption)

if (command !== 'dev' && command !== 'build') {
  throw new Error(`Usage: pnpm dev [locale] or pnpm build [locale…], not "${command ?? ''}"`)
}

const unknown = requested.filter((locale) => !supportedLocales.includes(locale))

if (unknown.length) {
  throw new Error(`Unknown locale ${unknown.join(', ')} (expected one of: ${supportedLocales.join(', ')})`)
}

// The dev server serves one app at a time.
if (command === 'dev' && requested.length > 1) throw new Error('`pnpm dev` serves one language at a time')

const locales = requested.length ? requested : command === 'dev' ? ['en'] : supportedLocales

/* Runs a command with the output of this one, and stops on its failure. */
function run(cmd: string, cmdArgs: string[], env: Record<string, string>) {
  const { status, signal, error } = spawnSync(cmd, cmdArgs, { stdio: 'inherit', env: { ...process.env, ...env } })

  if (error) throw error
  if (signal) process.kill(process.pid, signal)
  if (status !== 0) process.exit(status ?? 1)
}

for (const locale of locales) {
  if (locale !== 'en') run('.gitlab/i18n_locale.sh', [], { LOCALE: locale })

  run('vitepress', [command, ...options], {
    BUILD_LOCALE: locale,
    // The build needs more than the default heap of Node.
    ...(command === 'build' ? { NODE_OPTIONS: '--max-old-space-size=4096' } : {}),
  })
}
