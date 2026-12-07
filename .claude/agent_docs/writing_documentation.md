# Writing documentation

The full rules are in `src/en/contribute/style-guide.md`. Read it before writing content. The essentials follow.

## Pages and navigation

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

## Language and style

- Before you reword a paragraph or rename a page or a screenshot, read [Translations](translations.md): each such
  change costs the translations of every language.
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

## Links, snippets and images

- Internal links to another folder are absolute and carry the language prefix, without file extension:
  `[Search](/en/documentation/use/guides/search#basic-search)`. Links within a folder may be relative
  (`[style guide](style-guide)`). The build fails on a relative link to a page that does not exist, but it checks
  neither the anchor of a link nor links with the language prefix (`ignoreDeadLinks` in `.vitepress/config.mts`,
  because nginx resolves them). Open those targets in `pnpm dev` to make sure they exist.
- External links need `{target=_blank}`: `[Weblate](https://translations.zammad.org/){target=_blank}`.
- JSON examples live in `src/fixtures/` and are included with `<<< @/fixtures/rest-api/slas/get-res.json`. Do not
  paste long payloads into the page.
- Images are referenced from `src/public/` with an absolute path and need a descriptive alt text. Use
  `{.dark-only}` and `{.light-only}` for theme specific images.
- Prefer generated screenshots over hand-made ones, see [Automatic screenshots](screenshots.md).
  Hand-made ones go to `src/public/screenshots/<section>/<page>/` (not `generated/`), at 1920x1080 for the desktop
  view and 400x867 for the mobile view.

## Linting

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

## When a URL or a heading changes

Renaming or moving a page changes its URL, renaming a heading changes its anchor. Then also update:

- the links to it in `src/en/`,
- `pinned` and `checks` in `.vitepress/search/relevance/*.json` (a pin to an unknown URL fails the indexing),
- `mcp/spec/integration/golden.yml`,
- `docker/nginx/redirect_uri_301.map`, if the old address should keep working.
