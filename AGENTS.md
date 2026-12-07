# Instructions for agents

This repository is the Zammad Hub: the documentation of Zammad for users and administrators, published at
<https://next.zammad.org>. It is a VitePress site with tooling around it: translations, automatically generated
screenshots, a Typesense search, an `llms.txt`, and an MCP server over the documentation.

Read this file before changing anything. The three READMEs stay the reference for details, and they are part of the
work: when you change how a tool behaves, update the README that describes it.

- `README.md`: development setup, search tuning, agent output, screenshots, CI behavior.
- `docker/README.md`: web server, production stack, search runbook.
- `mcp/README.md`: MCP server, its tools, settings and tests.

## Ground rules

- Write content in `src/en/` only. Every other language is generated from the PO files and is not tracked.
- Never edit `i18n/*.po`. Only Weblate changes them, and `pnpm i18n` reverts local changes to them.
- Never commit generated output: `dist/`, `cache/`, `search-index/`, `agent-data/`, `src/<language>/`,
  `src/public/screenshots/generated/`, `.po4a.<language>.conf`. They are in `.gitignore` for that reason.
- After a change to `src/en/` or to the language YAML files, run `pnpm i18n` and commit the regenerated
  `i18n/zammad-org.pot`, `.po4a.conf` and `.vitepress/*.en.yaml.json` together with your change.
- The language list exists in several places that have to agree, see [Adding a language](#adding-a-language).
- Do not bump dependency versions on the side. Renovate does that, one merge request per update.
- No secrets in the repository. The keys in `docker/.env` and in the CI files are made up for local and throwaway
  containers; production keys exist only on the web host.
- Keep the explaining comments. Configuration and scripts here say why they do what they do; when you change the
  behavior, change the comment with it.
- If in doubt about wording, markup or structure, align with what is already there.

## How the parts fit together

```plain
src/en/**/*.md + i18n/zammad-org.<language>.po
      |  po4a (pnpm i18n:locale)
      v
src/<language>/**/*.md                      generated, not tracked
      |  vitepress build, once per language (BUILD_LOCALE)
      v
dist/<language>/                            HTML, llms.txt, one .md per page  -> nginx image
search-index/<language>.jsonl               one document per page section     -> search-init image -> Typesense
agent-data/<language>/                      navigation, pages, glossary       -> MCP server image

.screenshots/ (Playwright) + Zammad stack   -> src/public/screenshots/generated/   needed by every build
```

Every language is an app of its own with its own base path (`/en/`, `/de/`, ...). One build handles one language,
selected by `BUILD_LOCALE`. `pnpm build` runs them one after another.

| Path | What it is |
| --- | --- |
| `src/en/` | The documentation, in English. The only content you edit. |
| `src/fixtures/` | JSON examples that pages include as code snippets (REST API, GraphQL, Elasticsearch). |
| `src/public/` | Static files: `assets/`, and `screenshots/` with the hand-made screenshots. |
| `i18n/` | Translation catalog (`zammad-org.pot`) and the PO files of Weblate. |
| `.po4a.conf` | po4a configuration. The list of content files at its end is generated. |
| `.vitepress/config.mts` | The site configuration and the build hooks that write search and agent data. |
| `.vitepress/config.en.yaml`, `search.en.yaml` | Translatable texts of the theme and of the search dialog. |
| `.vitepress/theme/` | Custom theme: layout, language switcher, glossary, search dialog. |
| `.vitepress/search/` | Search: extraction, schema, indexer, relevance settings, checks. |
| `.vitepress/llms/` | `llms.txt` table of contents, its check, and the data of the MCP server. |
| `.screenshots/` | Playwright suite that takes the screenshots, and the Zammad stack with its seeds. |
| `mcp/` | The MCP server of the documentation (Ruby). |
| `docker/` | nginx configuration, images and the production stack. |
| `.gitlab/`, `.gitlab-ci.yml`, `.github/workflows/ci.yml` | CI and its helper scripts. |
| `.markdownlint*`, `.vale*` | Linting of the content. |
| `.claude/` | Setup for Claude Code: `CLAUDE.md` (a link to this file), the `code-reviewer` agent and its review rules. |
| `install-docker.md`, `install-package.md` | Prompts that agents fetch from GitHub to install Zammad. Do not move. |

## Commands

The dev container (`.devcontainer/`) has everything installed: Node, pnpm, po4a, Ruby, Chromium for Playwright and
access to the Docker engine of the host. Install the dependencies with `pnpm install --frozen-lockfile`.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | English dev server at `http://localhost:5173/en/`. `pnpm dev:de` and so on for other languages. |
| `pnpm build:en` | Build one language into `dist/en/`. Fastest complete check of a change, see the note below. |
| `pnpm build` | Build all languages. Slow, CI does it on every pipeline. |
| `pnpm preview` | Serve `dist/` as plain files at `http://localhost:4173/`, without redirects and search. |
| `pnpm lint`, `pnpm lint:fix` | markdownlint on `src/en/**/*.md` (Docker). |
| `pnpm vale` | Vale prose linting on `src/en/` (Docker). |
| `pnpm i18n` | Update `.po4a.conf`, the catalog and the YAML JSON files; generate all languages. |
| `LOCALE=de pnpm i18n:locale` | Generate the content of one language. |
| `pnpm check:nginx` | Check the language lists of the nginx configuration against the site's list. |
| `pnpm search:start`, `pnpm search:stop` | Local Typesense (Docker). |
| `pnpm search:dev` | Start Typesense, build English and index it. `LOCALE=de` for another language. |
| `pnpm search:index`, `pnpm search:check` | Load `search-index/` into Typesense, check the live index. Both need a key. |
| `pnpm screenshots:start-stack`, `pnpm screenshots:stop-stack` | Zammad stack with demo data (Docker). |
| `pnpm screenshots:build`, `pnpm screenshots:dev` | Take all screenshots, or open Playwright's UI mode. |
| `pnpm mcp:install`, `pnpm mcp:dev`, `pnpm mcp:test` | MCP server: gems, local server, RSpec and RuboCop. |

Every build needs the generated screenshots in `src/public/screenshots/generated/`. Without them it stops at the
first page that shows one ("Rollup failed to resolve import"). Take them yourself, or download those of the last
nightly run, see [Running it](#running-it).

`pnpm lint`, `pnpm vale`, the search and the screenshot stack need Docker. If Docker is not available in your
session, say which checks you could not run instead of claiming that they pass.

`pnpm lint` and `pnpm vale` mount the repository into a container (`docker run -v $PWD:/workdir`). Where the
Docker engine runs outside of your environment, as in the dev container, that path may not exist on its side, and
the linter then sees an empty directory and passes. So read the output: it has to name the files it linted, for
example `Linting: 105 files`. A run over zero files proves nothing. markdownlint also runs without Docker, with the
same configuration and custom rules:

```sh
pnpm dlx markdownlint-cli2 "src/en/**/*.md"
```

A pre-commit hook (husky with lint-staged) runs markdownlint and Vale on staged `src/en/**/*.md` files, both
through Docker. Do not skip it with `--no-verify` on your own. If the hook cannot run because Docker is missing,
stop, report it and let the person you work for decide. If they tell you to commit without the hook, run
markdownlint without Docker first and say that Vale did not run.

## Writing documentation

The full rules are in `src/en/contribute/style-guide.md`. Read it before writing content. The essentials follow.

### Pages and navigation

- A page is a Markdown file below `src/en/`, named in lowercase with dashes (`backup-restore-docker.md`).
- Start it with front matter (`title`, `order`), followed by exactly one `# h1` heading. A page without an h1 fails
  the build, because the search needs it. The `index.md` of a folder is the exception, see below: with nothing but
  front matter, it has no content and is left out of the search.
- The sidebar is generated from the files: the title comes from the front matter or the h1, the position from
  `order`. Nothing has to be registered by hand. The same goes for `llms.txt`, the search and the MCP server.
- `index.md` of a folder names its sidebar group (`title`, `order`). Keep it to front matter. The sidebar never
  links a group to its index page (`useFolderLinkFromIndexFile` is not set in `config.mts`): an index page with
  content is built, searchable and linked from `llms.txt` and the MCP navigation, but readers cannot reach it from
  the navigation of the site.
- Whether a group is collapsed is set for all groups at once, in `commonSidebarConfig` in `config.mts`. A
  `collapsed` key in front matter is not read.
- Other front matter in use: `search: false` (keep a page out of the search), `features` (cards for
  `<VPDocFeatures />`), `prev` and `next`, `layout: home`.
- A new top-level folder below `src/en/` is a new section of the site. The build fails until it is added to
  `searchSections` in `.vitepress/search/schema.mts`, and the MCP server needs it in `Search::SECTIONS` in
  `mcp/lib/zammad_docs_mcp/search.rb`.
- Do not name a top-level file or folder like a language code (`xx` or `xx_YY`). `pnpm check:nginx` rejects it.
- `src/en/modules/` holds snippets for reuse, included with `<!--@include: @/en/modules/<name>.md-->`. They are no
  pages. `TEMPLATE.md` is no page either.
- `src/en/documentation/use/guides/mcp-server.md` and `src/en/reference/mcp-tools.md` describe the MCP server of
  the Zammad product. That is not the MCP server in `mcp/`, which serves this documentation.

### Language and style

- American English, short and clear sentences, sentence case for titles and headings.
- Describe what the reader needs to reach a goal, not every click. For third-party tools, say what Zammad needs and
  link to the vendor's documentation.
- Lines are at most 120 characters long (links, image paths, tables and code blocks excepted).
- `-` for lists, `_italic_`, `**bold**`, fenced code blocks with backticks and a language (`plain` if none fits).
- Markup of UI elements:

  | Element | Markup |
  | --- | --- |
  | Labeled buttons | `` `Sign in` `` |
  | Fields, labeled UI elements, menu items | `**Name**` |
  | Navigation paths | `_Settings > Channels > Email_` |
  | Paths, ports, configuration values | `` `/opt/zammad` `` |
  | Placeholders in configuration | `` `<your-fqdn>` `` |
  | Placeholders in API requests | `` `{ticket id}` `` |
  | Keys, in lowercase | `[[ctrl]]`, `[[enter]]` |
  | Icons | `::+::` add, `::x::` delete, `::a::` action menu, `::c::` copy, `::d::` Docker, `::p::` package |

- Boxes are VitePress containers with a space after the colons: `::: info`, `::: tip`, `::: warning`,
  `::: danger`, `::: details`. Nest them with more colons on the outer one.
- Tabs come from vitepress-plugin-tabs (`:::: tabs` with `=== Label` lines), definition lists, footnotes and
  `<Badge type="tip" text="..." />` are available as well.
- The glossary (`src/en/reference/glossary.md`) is a definition list inside `<VPGlossary>`. The MCP server reads its
  terms from the built page, so keep that structure. The build fails when the glossary has no terms.

### Links, snippets and images

- Internal links to another folder are absolute and carry the language prefix, without file extension:
  `[Search](/en/documentation/use/guides/search#basic-search)`. Links within a folder may be relative
  (`[style guide](style-guide)`). Dead internal links fail the build.
- External links need `{target=_blank}`: `[Weblate](https://translations.zammad.org/){target=_blank}`.
- JSON examples live in `src/fixtures/` and are included with `<<< @/fixtures/rest-api/slas/get-res.json`. Do not
  paste long payloads into the page.
- Images are referenced from `src/public/` with an absolute path and need a descriptive alt text. Use
  `{.dark-only}` and `{.light-only}` for theme specific images.
- Prefer generated screenshots over hand-made ones, see [Automatic screenshots](#automatic-screenshots).
  Hand-made ones go to `src/public/screenshots/<section>/<page>/` (not `generated/`), at 1920x1080 for the desktop
  view and 400x867 for the mobile view.

### Linting

markdownlint (`.markdownlint.yaml`) runs with these custom rules from `.markdownlint/rules.cjs`:

- MD901: key markup starts with a lowercase letter (`[[ctrl]]`, never capitalized).
- MD902: a space after the colons of a container (`::: warning`).
- MD903: single backticks for inline code.
- MD904: `{target=_blank}` on every external link.

Vale (`.vale.ini`, `.vale/styles/zammad/`) checks the prose, outside of fenced code blocks:

- Product names in their own casing: Docker Compose, Elasticsearch, GitHub, GitLab, JavaScript, Markdown, Node.js,
  Rails console, Ruby on Rails, TypeScript, VitePress.
- No em dash and no `--` in prose. Use a comma, parentheses, or rephrase.
- "ticket detail view" instead of "ticket zoom", "to" instead of "in order to", "and" instead of "as well as".
- No "blacklist", "whitelist" or "master/slave". One spelling per document for pairs like "email" and "e-mail".

Leave no markdownlint error and no Vale warning in the files you touch. A new recurring mistake is a reason to add a
rule there, not only to fix the text.

### When a URL or a heading changes

Renaming or moving a page changes its URL, renaming a heading changes its anchor. Then also update:

- the links to it in `src/en/`,
- `pinned` and `checks` in `.vitepress/search/relevance/*.json` (a pin to an unknown URL fails the indexing),
- `mcp/spec/integration/golden.yml`,
- `docker/nginx/redirect_uri_301.map`, if the old address should keep working.

## Translations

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

### Adding a language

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

## Automatic screenshots

The screenshots of the Zammad UI are not drawn by hand. A Playwright suite in `.screenshots/` takes them from a real
Zammad with seeded demo data, every night, so that they follow the UI of Zammad `develop`.

### Parts

- `.screenshots/zammad-stack/start.sh` clones `zammad-docker-compose`, starts Zammad (`develop` by default,
  `ZAMMAD_VERSION` for another version) without Elasticsearch and backup, and seeds it.
- `.screenshots/zammad-stack/seeds/`: `auto_wizard.json` (the company Fast Lane with its users, groups and
  settings), `seeds.rb` (tickets, articles and everything else the screenshots show), `helpers.rb` and `assets/`.
- `.screenshots/playwright.config.js`: Chromium, 1920x1080, one worker, no retries, tests in file order.
- `.screenshots/support/screenshots.js`: the shared helpers. Use them instead of raw Playwright calls:
  `loginAs`, `openTicket`, `screenshot`, `screenshotOf`, `box`, `union`, `highlight`, `waitForGqlResponse`,
  `button`, `textIn`, `withText`, `closeTab`, `discardDraft`.
- `.screenshots/tests/**/*.spec.js`: the specs. The `*.spec.js.example` files show the helpers in use.

### Naming

The screenshot `foo` of `tests/documentation/use/guide-search.spec.js` is written to
`src/public/screenshots/generated/documentation/use/guide-search/foo.png`, and a page shows it with:

```md
![Screenshot shows ...](/screenshots/generated/documentation/use/guide-search/foo.png)
```

Specs sit flat in the folder of their section, not in the folder of their page, and their names differ from the
page names: `guide-search.spec.js` belongs to `guides/search.md`, `guide-2fa.spec.js` to `guides/two-factor-auth.md`,
`user-profile.spec.js` to `personal-settings.md`, and `basics.spec.js` to several pages below `basics/`.

- Before adding a screenshot, look at which spec the page already takes its screenshots from, and extend that one.
- For a page without a spec, follow the names next to it, such as `guide-<topic>.spec.js` for a page in `guides/`.
- Do not rename or move a spec or a screenshot to tidy up. Its path is part of the image links, which are
  translatable strings in every language.
- Names of screenshots are lowercase with dashes.

### Writing a spec

- All tests share one Zammad and run one after another. A test that changes data changes it for every test after
  it. Leave the system as you found it: discard drafts (`discardDraft`), close the taskbar tabs you opened
  (`closeTab`), undo state changes, or pick a ticket that no other test uses.
- Wait for the state you want to show, not for time: `expect(...).toBeVisible()`, no `aria-busy` elements left,
  `waitForGqlResponse`. A fixed `waitForTimeout` is only acceptable for a CSS transition, with a comment that says
  so.
- Select elements by role, label, `aria-label`, `id` or visible text. Styling classes change with the UI.
- Show only what the text talks about: crop with `box` and `union` or `screenshotOf`, and frame the element in
  question with `highlight`.
- Log in with one of the seeded accounts (`ADMIN`, `AGENT1`, `AGENT2` in `users`).
- If a screenshot needs data that is not there, add it to `seeds.rb`, with dates relative to now. Do not create it
  through the UI in the spec.
- The stack has no Elasticsearch. Search results come from the database search, which finds less.
- Comment what is not obvious about the UI state, as the existing specs do.

### Running it

```sh
pnpm screenshots:start-stack   # Zammad at http://localhost:8080, takes a few minutes
pnpm screenshots:build         # all screenshots
pnpm screenshots:dev           # Playwright UI mode, to work on one spec
pnpm screenshots:stop-stack    # removes the stack and its data
```

The suite expects Zammad at `http://localhost:8080` (`SCREENSHOTS_BASE_URL` for another address). Through another
address, Zammad shows a warning on every page, which then is in the screenshots as well. That is fine for working
on a spec, since the generated files are not tracked and CI takes the real ones.

To build without starting a Zammad stack, download the screenshots of the last nightly run on GitHub, as the
`screenshots-reuse` job of the workflow does. This needs a logged in `gh`:

```sh
run=$(gh run list --repo zammad/zammad-org --workflow ci.yml --branch develop --event schedule --status success \
  --limit 1 --json databaseId --jq '.[0].databaseId')
gh run download "$run" --repo zammad/zammad-org --name screenshots --dir src/public/screenshots/generated
```

### In CI

Taking the screenshots needs most of a pipeline's time, so only some pipelines do it: the nightly one of `develop`,
those of `stable` on GitLab (from Zammad `stable` instead of `develop`), those that change `.screenshots/` or the
CI file, and those started with `FORCE_SCREENSHOTS=true` (GitLab) or "force" (GitHub). All others reuse the
screenshots of `develop`. This has consequences:

- A page that shows a new screenshot has to come with its spec in the same merge request. That change to
  `.screenshots/` makes the pipeline take the screenshots.
- A change of the Zammad UI can break a spec without any change here. Then the nightly pipeline fails and the others
  keep reusing the last good screenshots. Fix the spec, do not delete the screenshot.
- In `.gitlab-ci.yml`, the rules of `screenshots` and `screenshots:reuse` are the inverse of each other. Change
  them together.
- `@playwright/test` is pinned to an exact version in `.screenshots/package.json`. The Playwright image of the CI
  runner follows that version.

## Search

The search of the site is a self-hosted Typesense, not the local search of VitePress. That one must not come back:
CI fails when `localSearchIndex` is part of the build.

### Extraction at build time

`buildEnd` in `.vitepress/config.mts` calls `.vitepress/search/extract.mts`, which reads the built HTML of the
language and writes `search-index/<language>.jsonl`:

- One document per section of a page: the intro before the first h2, and every h2 and h3. Deeper headings are part
  of their parent section. So a section that should be found on its own needs an h2 or h3.
- A document carries `url` (with anchor), `page_url`, `title`, `heading`, `breadcrumb`, `content`, `locale`,
  `section`, `audience`, `level` and `order`. The shape is defined in `schema.mts`.
- `section` and `audience` follow from the path: `documentation/use` is for users, `documentation/manage` for
  administrators, everything else is general.
- All tabs of a tab group are indexed, although the built page only contains the selected one.
- Not indexed: the 404 page, `TEMPLATE.md`, `modules/`, pages with `search: false`, pages without content.
- The build fails on a page without h1, on a duplicate URL and on a page outside the known sections.

### Indexing

`.vitepress/search/indexer.mts` (`pnpm search:index [language...]`, with `TYPESENSE_ADMIN_KEY` set) loads the
documents into Typesense:

1. Every language goes into a new collection `docs_<language>_<version>_<hash>`. The hash covers everything that
   goes into it. A language whose alias already points to a collection with the same hash is skipped (`--force`
   loads it anyway).
2. The new collections are verified (`verify.mts`): a sample of pages has to find itself by title, every result has
   to be complete, and the `checks` of the language have to pass (`--no-checks` skips this locally).
3. Only when all languages passed, the aliases `docs_<language>` switch to the new collections. The site queries
   the aliases only. A failure before that drops the new collections and leaves the live search untouched.
4. The previous collection of each language is kept for a rollback, older ones are deleted. The search-only key is
   created if missing, and Typesense writes a snapshot.

In production, the `search-init` container does this on every deploy, with the documents of the same build as the
site. The indexer and everything it imports run there with nothing but Node: no npm packages, only TypeScript
syntax that Node can strip, and imports with their `.mts` extension.

The image holds only `search-index/`, `.vitepress/search/` and `.vitepress/theme/search/typesense.mts`. A file that
the indexer imports from anywhere else has to be added to both `docker/Dockerfile` and
`docker/Dockerfile.dockerignore`. Nothing in CI catches a missing one: the search checks run from the checkout, the
image is built but not run, and the deploy does not wait for `search-init`. The live search would then silently
stay on its previous index.

### Relevance settings

`.vitepress/search/relevance/<language>.json` is maintained by hand, not through Weblate:

- `stopwords`: words left out of every query.
- `synonyms`: lists of words that find each other. They are applied while indexing, as `keywords` of the documents,
  because Typesense's own synonyms do not work together with its stemmer.
- `pinned`: sections that come first for a query, by URL with anchor.
- `checks`: a query and the page that has to be among its first results.

When the search does not find what it should, first add a check that fails, then change the content, a synonym or a
pin until it passes. See "Tuning the search" in `README.md`.

### Querying

- The browser sends its searches to `/search-api/multi_search` on the same origin. nginx in production, and the
  Vite dev server locally, forward them to Typesense and add the search-only key. The page carries no key.
- The request is built in `.vitepress/theme/search/typesense.mts`: fields, weights, grouping by page and stop
  words. The checks use the same code.
- The MCP server repeats that request in Ruby (`QUERY` in `mcp/lib/zammad_docs_mcp/search.rb`). Change both
  together, so that agents and the site share one ranking.
- The dialog is `SearchDialog.vue`, opened by `VPNavBarSearch.vue`, which replaces the component of the default
  theme through an alias in `config.mts`.
- The Typesense version is pinned in `docker/docker-compose.yml`, `.gitlab-ci.yml` and `.github/workflows/ci.yml`.
  Keep them equal.

### Trying it locally

```sh
pnpm search:dev    # Typesense, build and index of English
pnpm dev           # the dev server searches the local Typesense
```

Run `pnpm search:dev` again after content changes that you want to find. Without Typesense, the site works and the
search reports that it is unavailable.

Only `pnpm search:dev` and `pnpm dev` fall back to the dev keys of `docker/.env`. The indexer and the check stop
without a key, so name it when you run them on their own:

```sh
TYPESENSE_ADMIN_KEY=local-dev-admin-key pnpm search:index en --no-checks
TYPESENSE_SEARCH_KEY=local-dev-search-key pnpm search:check en
```

## Agent access: `llms.txt` and the MCP server

### Build output for agents

- vitepress-plugin-llms writes `dist/<language>/llms.txt` and a Markdown version of every page next to its HTML.
- The table of contents of `llms.txt` is rendered from the main sidebar by `.vitepress/llms/sidebar.mts`.
  `.vitepress/llms/check.mts` fails the build when a sidebar entry is missing from it or a linked page was not
  built. `llms-full.txt` is not generated on purpose.
- `.vitepress/llms/agent-data.mts` writes `agent-data/<language>/` for the MCP server: `nav.json`, `pages.json`,
  `glossary.json` and `search.json`. These files are never served.

### The MCP server

`mcp/` is a read-only MCP server over the documentation, public at `https://next.zammad.org/mcp`. It is a plain
Rack app on Puma with the `mcp` gem, without Rails, and speaks stateless Streamable HTTP with JSON responses.

| Tool | Purpose |
| --- | --- |
| `search_docs` | Searches the Typesense index like the site does. One result per page section. |
| `get_page` | Returns a page, or one section of it, as Markdown. |
| `list_sections` | Returns the navigation of a language. |
| `get_glossary_term` | Returns the definition of a glossary term, or the closest terms. |

You can use the public server to look up the published documentation. It answers from the last deploy of `develop`,
not from your working tree.

Layout of `mcp/lib/zammad_docs_mcp/`:

- `config.rb`: settings from the environment.
- `content.rb`: loads the agent data once at start. The server refuses to start without build output.
- `context.rb`: what the tools work with (settings, Typesense client, content, call log), built once at start.
- `typesense.rb`, `search.rb`: the search, with the search-only key.
- `pages.rb`, `glossary.rb`: pages and glossary from the build output.
- `tools/*.rb`: one class per tool, on top of `tools/base.rb`.
- `server.rb`: the list of tools and the instructions for clients.
- `app.rb`: the Rack app with `/mcp` and `/healthz`.
- `call_log.rb`: one JSON line per tool call.

Rules for changes:

- The server only reads. No tool writes anything or reaches another system than Typesense.
- Every result carries the canonical URL to cite. English results for another language are marked with
  `fallback: true`.
- A tool declares an input and an output schema, and its results are validated against the output schema.
- A tool implements `run` and `log_entry`. Problems a client can act on are returned with `failure`, not raised.
- The call log never contains what a client typed: no query, page, term, address or header. Only the tool, the
  language, enum and number filters, counts and timings.
- Markdown files are only opened by the paths in `pages.json`, never by a path from a request.
- A new tool also needs: its `require` in `lib/zammad_docs_mcp.rb`, its entry in `Server::TOOLS`, a spec in
  `spec/zammad_docs_mcp/tools/`, the tool list of `spec/integration/build_output_spec.rb` and the table in
  `mcp/README.md`.
- The Ruby version is set in `mcp/.ruby-version`, `mcp/Dockerfile` and the image of `.devcontainer/devcontainer.json`.

Tests:

```sh
pnpm mcp:test    # RSpec and RuboCop, on fixtures, without network
```

The specs in `mcp/spec/integration/` run only with `MCP_INTEGRATION=1`, against the build output of all languages
and a Typesense with their index. They run the checks of the site search through `search_docs` and the questions in
`golden.yml`. See `mcp/README.md` for the command.

## Web server and deployment

- Production is a Docker Compose stack (`docker/docker-compose.yml`): nginx with the built site, Typesense,
  `search-init` and the MCP server. All of them run with a read-only file system and without capabilities.
- nginx does what the static apps cannot: language detection and redirects, collapsing links that carry a language
  prefix, error pages per language, the search proxy, the proxy to `/mcp`, rate limits and security headers.
- nginx cannot use a variable in a `location` pattern, so `default.conf` spells the languages out in three places.
  `pnpm check:nginx` keeps them in step with `.vitepress/search/locales.mts`.
- Every merge to `develop` builds the images and deploys them. The nightly pipeline does not deploy.
- To test the stack locally, follow "Test Locally" in `docker/README.md`.

## Continuous integration

GitLab is the primary repository. Its pipeline pushes `develop` and `stable` to
<https://github.com/zammad/zammad-org>, where the community opens pull requests.

The jobs of `.gitlab-ci.yml`, by stage. A new job has to name one of these stages:

| Stage | Job | What it does |
| --- | --- | --- |
| `pre` | `push to github` | Mirrors `develop` and `stable`. |
| `pre` | `disable squash for weblate MRs`, `push translations update commit` | Weblate merge requests only. |
| `lint` | `markdownlint`, `vale` | Lint `src/en/`. |
| `screenshots` | `screenshots` or `screenshots:reuse` | Takes the screenshots, or reuses those of `develop`. |
| `build documentation` | `build documentation` | `pnpm check:nginx` and `pnpm build`, with all their checks. |
| `check search index` | `check search index` | Loads all languages into a throwaway Typesense, runs the checks. |
| `check search index` | `test mcp` | RuboCop, the specs and the integration specs of the MCP server on that build. |
| `build docker image` | `build docker image` | On `develop` only, not in the nightly pipeline. |
| `deploy` | `deploy to website` | On `develop` only, not in the nightly pipeline. |

The GitHub workflow runs the same checks for pull requests, without Vale and without a deploy.

Before you hand over a change, run what matches it:

- Content: `pnpm lint`, `pnpm vale`, `pnpm i18n`, `pnpm build:en`.
- Search or `llms.txt` code: `pnpm build:en`, then `pnpm search:dev`, and `pnpm mcp:test`.
- Screenshot specs: `pnpm screenshots:build`, or at least the changed spec, against a fresh stack.
- MCP server: `pnpm mcp:test`.
- Languages or nginx: `pnpm check:nginx`.

After these checks and before a commit, invoke the `code-reviewer` agent (`.claude/agents/code-reviewer.md`) on the
change. Fix its P0 findings before you commit, and report the findings you leave open.

## Code style

- `.editorconfig` applies everywhere: UTF-8, LF, two spaces, final newline, 120 characters.
- TypeScript (`.vitepress/**/*.mts`) and the Playwright specs: ES modules, single quotes, no semicolons. The scripts
  run directly on Node 24 or newer, without a compile step.
- Vue components of the theme use `<script setup>`. Components of the default theme are replaced through aliases in
  `config.mts`, which depend on file names inside VitePress. Check them when VitePress is updated.
- Ruby (`mcp/`): RuboCop with `mcp/.rubocop.yml`, `# frozen_string_literal: true`, a comment on every class and
  module that says what it is for.
- Shell scripts are POSIX `sh` or Bash with `set -e`. They run in CI images, so keep their dependencies small.
- There are two pnpm projects with a lockfile each, the root and `.screenshots/`, and a `Gemfile.lock` in `mcp/`.
  Install with `--frozen-lockfile`, and commit a lockfile only when you changed its dependencies on purpose.

## Git workflow

- Branch from `develop` and target `develop`.
- Internal branches start with `private/`, for example `private/<user>/<topic>`. They are not mirrored to GitHub
  and get merge request pipelines only.
- Commit messages follow Conventional Commits 1.0.0 (<https://www.conventionalcommits.org/en/v1.0.0/>):

  ```plain
  <type>[(<scope>)][!]: <description>

  [body]

  [footers]
  ```

  ```plain
  fix: #123 Update browser compatibility.
  feat: #228 Add the visibility icons to the knowledge base table.
  fix: zammad-documentation#958 Replace Portainer walkthroughs with tool-neutral GUI deployment docs.
  ci: Take the screenshots of stable from Zammad stable.
  ```

  - The type says what kind of change it is:

    | Type | Use it for |
    | --- | --- |
    | `feat` | Something new: a page or a section of the documentation, a feature of the site, the search or the MCP server. |
    | `fix` | A correction: wrong or outdated content, a bug of the site or of its tooling. |
    | `docs` | The documentation of this repository itself: the READMEs, `AGENTS.md`, `.claude/`. Not the content in `src/en/`. |
    | `refactor` | Content or code that is restructured, and says and does the same as before. |
    | `test` | Specs of the MCP server, checks of the search, a screenshot spec without a change to its page. |
    | `build` | The build, the Docker images, a dependency changed on purpose. |
    | `ci` | `.gitlab-ci.yml`, `.gitlab/` and `.github/workflows/`. |
    | `chore` | Everything else that does not change the site. `chore(deps):` is reserved for Renovate. |

  - The description starts with the issue the work belongs to, if there is one: `#<number>` for an issue of
    `zammad/zammad-org` on GitHub. An issue of another repository of Zammad on GitHub has the name of that
    repository in front of it, such as the legacy documentation in `zammad-documentation` and
    `zammad-admin-documentation`, or Zammad itself (`zammad-documentation#958`, `zammad#5937`).
  - The rest of the description is one sentence in the imperative. It starts with a capital letter and ends with
    a period.
  - `fix: #<number>` closes that issue on GitHub once the commit is on `develop`: `fix` followed by the reference
    is one of GitHub's closing keywords. The other types are none, and neither is `fix` with a scope or a `!`
    behind it, so close the issue by hand after such a commit. Every `fix: #<number>` commit closes its issue, also
    one that leaves work open: reopen the issue then.
  - The scope is optional and names the part of the repository that changes (`search`, `mcp`, `screenshots`,
    `i18n`).
  - A body is optional and says why, not what. A blank line separates it from the description, and another one
    from the footers. A footer is a token, a colon and a value (`Co-Authored-By: ...`).
  - A change that breaks what others rely on has a `!` before the colon and a `BREAKING CHANGE: <description>`
    footer: a public address that goes away without a redirect, or a tool of the MCP server that changes for its
    clients.
  - Weblate writes the messages of its own commits. Leave them as they are: a rule in `.gitlab-ci.yml` matches
    their text.
- Merge requests are squashed on merge by default, except those of Weblate, where a CI job turns it off. A merge
  request with more than one commit lands as one commit with its title as the whole message: the bodies and
  footers of its commits are dropped. So write the title in the form of a commit message, and add a body or
  footer that has to land (`BREAKING CHANGE:`, `Co-Authored-By:`) to the squash commit message when merging. A
  merge request with a single commit lands with the message of that commit.
- One topic per merge request and per commit. A content change comes with its catalog update, a new screenshot
  with its spec.
- Commit and push only when you are asked to.
