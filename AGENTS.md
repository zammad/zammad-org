# Instructions for agents

This repository is the Zammad Hub: the documentation of Zammad for users and administrators, published at
<https://next.zammad.org>. It is a VitePress site with tooling around it: translations, automatically generated
screenshots, a Typesense search, an `llms.txt`, and an MCP server over the documentation.

Read this file before changing anything. It holds what every task needs. What only some tasks need is in the topics
below: read each one that matches your task before you start, and the next one when the task reaches another area.

The three READMEs stay the reference for details, and they are part of the work: when you change how a tool
behaves, update the README that describes it.

- `README.md`: development setup, search tuning, agent output, screenshots, CI behavior.
- `docker/README.md`: web server, production stack, search runbook.
- `mcp/README.md`: MCP server, its tools, settings and tests.

## Topics

| Before you work on | Read |
| --- | --- |
| Pages in `src/en/`, `src/fixtures/` or `src/public/`, a renamed page or heading, `.markdownlint*`, `.vale*` | [Writing documentation](.claude/agent_docs/writing_documentation.md) |
| `i18n/`, `.po4a.conf`, the language YAML files, front matter keys, `locales.json` or a language | [Translations](.claude/agent_docs/translations.md) |
| `.screenshots/`, a new or changed link to `/screenshots/generated/` | [Automatic screenshots](.claude/agent_docs/screenshots.md) |
| `.vitepress/search/`, `.vitepress/theme/search/`, Typesense | [Search](.claude/agent_docs/search.md) |
| `.vitepress/llms/`, the build hooks in `.vitepress/config.mts`, `mcp/` | [Agent access](.claude/agent_docs/agent_access.md) |
| `docker/`, `.gitlab-ci.yml`, `.gitlab/`, `.github/workflows/` | [Web server, deployment and CI](.claude/agent_docs/ci_and_deployment.md) |
| A commit, a branch, a merge request | [Git workflow](.claude/agent_docs/git_workflow.md) |
| A review of a change | [Review rules](.claude/agent_docs/code_review_rules.md), through the `code-reviewer` agent |

When you change a convention, change it in the topic that holds it. Each rule lives in one place.

## Ground rules

- Write content in `src/en/` only. Every other language is generated from the PO files and is not tracked.
- Never edit `i18n/*.po`. Only Weblate changes them, and `pnpm i18n` reverts local changes to them.
- Never commit generated output: `dist/`, `cache/`, `search-index/`, `agent-data/`, `src/<language>/`,
  `src/public/screenshots/generated/`, `.po4a.<language>.conf`. They are in `.gitignore` for that reason.
- After a change to `src/en/` or to the language YAML files, run `pnpm i18n` and commit the regenerated
  `i18n/zammad-org.pot`, `.po4a.conf` and `.vitepress/*.en.yaml.json` together with your change.
- The languages of the site are listed in `locales.json` only. Everything else reads that file or is written from
  it, see [Adding a language](.claude/agent_docs/translations.md#adding-a-language).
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
| `locales.json` | The languages of the site, see [Adding a language](.claude/agent_docs/translations.md#adding-a-language). |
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
| `.claude/` | Setup for Claude Code: `CLAUDE.md` (a link to this file), the topics in `agent_docs/`, the `code-reviewer` agent and its review rules. |
| `install-docker.md`, `install-package.md` | Prompts that agents fetch from GitHub to install Zammad. Do not move. |

## Commands

The dev container (`.devcontainer/`) has everything installed: Node, pnpm, po4a, Ruby, Chromium for Playwright and
access to the Docker engine of the host. Install the dependencies with `pnpm install --frozen-lockfile`.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | English dev server at `http://localhost:5173/en/`. `pnpm dev de` and so on for other languages. |
| `pnpm build en` | Build one language into `dist/en/`. Fastest complete check of a change, see the note below. |
| `pnpm build` | Build all languages. Slow, CI does it on every pipeline. |
| `pnpm preview` | Serve `dist/` as plain files at `http://localhost:4173/`, without redirects and search. |
| `pnpm lint`, `pnpm lint:fix` | markdownlint on `src/en/**/*.md` (Docker). |
| `pnpm vale` | Vale prose linting on `src/en/` (Docker). |
| `pnpm i18n` | Update `.po4a.conf`, the catalog, the YAML JSON files and the languages of nginx; generate all languages. |
| `LOCALE=de pnpm i18n:locale` | Generate the content of one language. |
| `pnpm check:nginx` | Check the language lists of the nginx configuration against `locales.json`. |
| `pnpm search:*` | Local Typesense, indexing and checks, see [Search](.claude/agent_docs/search.md#trying-it-locally). |
| `pnpm screenshots:*` | Zammad stack and screenshots, see [Running it](.claude/agent_docs/screenshots.md#running-it). |
| `pnpm mcp:install`, `pnpm mcp:dev`, `pnpm mcp:test` | MCP server: gems, local server, RSpec and RuboCop. |

Every build needs the generated screenshots in `src/public/screenshots/generated/`. Without them it stops at the
first page that shows one ("Rollup failed to resolve import"). Take them yourself, or download those of the last
nightly run on GitHub, as the `screenshots-reuse` job of the workflow does. This needs a logged in `gh`:

```sh
run=$(gh run list --repo zammad/zammad-org --workflow ci.yml --branch develop --event schedule --status success \
  --limit 1 --json databaseId --jq '.[0].databaseId')
gh run download "$run" --repo zammad/zammad-org --name screenshots --dir src/public/screenshots/generated
```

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

## Checks before a commit

Before you hand over a change, run what matches it:

- Content: `pnpm lint`, `pnpm vale`, `pnpm i18n`, `pnpm build en`.
- Search or `llms.txt` code: `pnpm build en`, then `pnpm search:dev`, and `pnpm mcp:test`.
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

- Read [Git workflow](.claude/agent_docs/git_workflow.md) before you create a branch or write a commit message: the
  branch name decides whether it is mirrored to GitHub, and the type, the issue reference and the squash on merge
  decide whether an issue closes and what lands on `develop`.
- One topic per merge request and per commit. A content change comes with its catalog update, a new screenshot
  with its spec.
- Commit and push only when you are asked to.
