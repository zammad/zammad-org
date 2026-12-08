# Search

The search of the site is a self-hosted Typesense, not the local search of VitePress. That one must not come back:
CI fails when `localSearchIndex` is part of the build.

## Extraction at build time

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

## Indexing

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

The image holds only `search-index/`, `.vitepress/search/`, `.vitepress/theme/search/typesense.mts` and
`locales.json` (read by `.vitepress/search/locales.mts`). A file that the indexer imports or reads from anywhere else
has to be added to both `docker/Dockerfile` and `docker/Dockerfile.dockerignore`. Nothing in CI catches a missing
one: the search checks run from the checkout, the image is built but not run, and the deploy does not wait for
`search-init`. The live search would then silently stay on its previous index.

## Relevance settings

`.vitepress/search/relevance/<language>.json` is maintained by hand, not through Weblate:

- `stopwords`: words left out of every query.
- `synonyms`: lists of words that find each other. They are applied while indexing, as `keywords` of the documents,
  because Typesense's own synonyms do not work together with its stemmer.
- `pinned`: sections that come first for a query, by URL with anchor.
- `checks`: a query and the page that has to be among its first results.

When the search does not find what it should, first add a check that fails, then change the content, a synonym or a
pin until it passes. See "Tuning the search" in `README.md`.

## Querying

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

## Trying it locally

```sh
pnpm search:dev    # Typesense, build and index of English; LOCALE=de for another language
pnpm dev           # the dev server searches the local Typesense
pnpm search:stop   # stops the local Typesense (pnpm search:start starts it alone)
```

Run `pnpm search:dev` again after content changes that you want to find. Without Typesense, the site works and the
search reports that it is unavailable.

Only `pnpm search:dev` and `pnpm dev` fall back to the dev keys of `docker/.env`. The indexer and the check stop
without a key, so name it when you run them on their own:

```sh
TYPESENSE_ADMIN_KEY=local-dev-admin-key pnpm search:index en --no-checks
TYPESENSE_SEARCH_KEY=local-dev-search-key pnpm search:check en
```
