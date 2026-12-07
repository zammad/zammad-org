# Translations

- po4a turns `src/en/` and the PO file of a language into `src/<language>/`. It also translates
  `.vitepress/config.en.yaml` and `.vitepress/search.en.yaml`.
- Translators work in Weblate. Its changes arrive as merge requests from `private/develop/weblate-merge`, and a CI
  job adds the regenerated catalog to them.
- A changed paragraph is a new string in every language and shows in English until it is translated again. Do not
  reword or reformat text without a reason.
- Paths of screenshots and links are part of the translatable strings. Renaming a screenshot or a page costs
  translations as well.
- Only the keys listed in `.po4a.conf` are translated: `yfm_keys` for front matter, and the `config-yaml` and
  `search-yaml` aliases for the two YAML files. A new translatable key has to be added there.
- The site reads the YAML files through their generated `.json` twins. `pnpm i18n` regenerates them.
- `i18n/` holds PO files of more languages than the site builds. A language is live only once it is enabled, see
  below.

## Adding a language

These places have to agree. `pnpm check:nginx`, the indexer and the MCP integration specs catch some mismatches,
not all:

- `.vitepress/search/locales.mts`: the list of languages, in the order of the language switcher.
- `.vitepress/config.mts`: `localeLabels`.
- `.vitepress/search/schema.mts`: `typesenseLocales` (tokenization and stemming).
- `.vitepress/search/relevance/<language>.json`: stop words, synonyms, pins and checks.
- `.po4a.conf`: `[po4a_langs]`.
- `.gitignore`: `src/<language>`, `.vitepress/config.<language>.yaml*`, `.vitepress/search.<language>.yaml*`.
- `package.json`: `dev:<language>`, `build:<language>` and the `build` script.
- `docker/nginx/conf.d/default.conf`: the `$request_lang` map, the collapse of prefixed links, and the
  `$accept_lang` and `$lang` maps.
- `mcp/lib/zammad_docs_mcp.rb`: `LOCALES` and `LOCALE_NAMES`.
- `README.md` and `mcp/README.md`, where they list the languages.
