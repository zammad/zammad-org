# Agent access: `llms.txt` and the MCP server

## Build output for agents

- vitepress-plugin-llms writes `dist/<language>/llms.txt` and a Markdown version of every page next to its HTML.
- The table of contents of `llms.txt` is rendered from the main sidebar by `.vitepress/llms/sidebar.mts`.
  `.vitepress/llms/check.mts` fails the build when a sidebar entry is missing from it or a linked page was not
  built. `llms-full.txt` is not generated on purpose.
- `.vitepress/llms/agent-data.mts` writes `agent-data/<language>/` for the MCP server: `nav.json`, `pages.json`,
  `glossary.json` and `search.json`. These files are never served.

## The MCP server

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
- `typesense.rb`, `search.rb`: the search, with the search-only key. `QUERY` mirrors
  `.vitepress/theme/search/typesense.mts`, see [Querying](search.md#querying), and `Search::SECTIONS` mirrors
  `searchSections`, see [Pages and navigation](writing_documentation.md#pages-and-navigation).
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
