# Web server, deployment and CI

## Web server and deployment

- Production is a Docker Compose stack (`docker/docker-compose.yml`): nginx with the built site, Typesense,
  `search-init` and the MCP server. All of them run with a read-only file system and without capabilities.
- nginx does what the static apps cannot: language detection and redirects, collapsing links that carry a language
  prefix, error pages per language, the search proxy, the proxy to `/mcp`, rate limits and security headers.
- nginx cannot use a variable in a `location` pattern, so `default.conf` spells the languages out in three places.
  `pnpm i18n` writes them from `locales.json` (`docker/nginx_locales.mts`), and `pnpm check:nginx` fails when they
  are out of date.
- Every merge to `develop` builds the images and deploys them. The nightly pipeline does not deploy.
- To test the stack locally, follow "Test Locally" in `docker/README.md`.

## Continuous integration

GitLab is the primary repository. Its pipeline pushes `develop` and `stable` to
<https://github.com/zammad/zammad-org>, where the community opens pull requests.

Two rules for the CI files live with their topic: the rules of `screenshots` and `screenshots:reuse` ("In CI" in
[Automatic screenshots](screenshots.md#in-ci)), and the pinned Typesense version ([Querying](search.md#querying)).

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

The checks to run locally before you hand over a change are in "Checks before a commit" in `AGENTS.md`.
