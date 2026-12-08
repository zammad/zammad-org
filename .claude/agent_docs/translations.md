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

`locales.json` at the root of the repository is the one list of the languages of the site, in the order of the
language switcher. Everything that needs the languages reads it or is generated from it: the build and its runner
(`.vitepress/app.mts`, behind `pnpm dev` and `pnpm build`), the search extraction, indexer and checks
(`.vitepress/search/locales.mts`), the MCP server (`mcp/lib/zammad_docs_mcp.rb`), `.po4a.conf` and the nginx
configuration.

An entry looks like this:

```json
{ "code": "pt_BR", "label": "Português (Brasil)", "name": "Brazilian Portuguese", "typesense": { "locale": "pt", "stem": true } }
```

- `code`: the language as Weblate names its PO file (`i18n/zammad-org.<code>.po`), also the base path of its app
  (`/<code>/`). It has to be `xx` or `xx_YY`, which nginx and `.gitignore` rely on. Weblate codes of another shape,
  such as `zh_Hans`, do not fit: stop and ask instead of loosening the patterns.
- `label`: the name of the language in that language, shown in the language switcher and in `llms.txt`.
- `name`: the name of the language in English, used in the instructions and tool descriptions of the MCP server.
- `typesense`: the Typesense locale that tokenizes the language and whether its stemmer is used. Use the language's
  own locale where Typesense has one with a stemmer. Where it has none, use `en` with `"stem": false`, as Czech
  does: `en` folds diacritics, which keeps the search usable without accents. See the comment in
  `.vitepress/search/schema.mts`.

To add a language, touch these files and nothing else:

| File | What to do |
| --- | --- |
| `locales.json` | Add the entry, at the place it should have in the language switcher. Edit by hand. |
| `.vitepress/search/relevance/<code>.json` | Add stop words, synonyms, pins and checks, see [Relevance settings](search.md#relevance-settings). Optional but expected: without it the language is searched without any of them. Edit by hand. |
| `.po4a.conf` | Generated: `pnpm i18n` writes `[po4a_langs]`. Do not edit, commit the result. |
| `docker/nginx/conf.d/default.conf` | Generated: `pnpm i18n` writes its three language lists. Do not edit them, commit the result. |

Then run:

```sh
pnpm i18n                       # writes .po4a.conf and the nginx lists, generates the new language
pnpm check:nginx                # the nginx lists match locales.json
LOCALE=<code> pnpm search:dev   # builds the new app, loads its search index and runs its checks (Docker)
pnpm mcp:test                   # the MCP server loads the new list
```

Without Docker, run `pnpm build <code>` instead of `pnpm search:dev`, and say that the search checks did not run.

Commit `locales.json`, the relevance file, `.po4a.conf` and `default.conf` together, and nothing that `pnpm i18n`
generated besides them (see [Ground rules](../../AGENTS.md#ground-rules)).

Do not touch any other file for a new language. In particular, these need no entry, and an entry added there by hand
is a mistake:

- `.gitignore`: the generated files of every language are matched by pattern.
- `package.json`: `pnpm dev <code>` and `pnpm build <code>` take the language as an argument, `pnpm build` builds
  every language of `locales.json`.
- `.vitepress/config.mts`, `.vitepress/search/schema.mts`, `mcp/lib/zammad_docs_mcp.rb`: they read `locales.json`.
- `docker/Dockerfile`, `mcp/Dockerfile` and their `.dockerignore` files: the `search-init` and MCP images already
  carry a copy of `locales.json`.
- The READMEs and the CI files: they name `locales.json`, not the languages.

To remove a language, remove its entry and its relevance file, then run `pnpm i18n` and commit the result as above.
Its PO file stays in `i18n/`: Weblate owns it. Its addresses (`/<code>/...`) go away with it, which makes the commit a
breaking change (see [Git workflow](git_workflow.md)) unless `docker/nginx/redirect_uri_301.map` redirects them.
