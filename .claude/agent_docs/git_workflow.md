# Git workflow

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

The rest of the workflow, one topic per merge request and commits only on request, is in "Git workflow" in
`AGENTS.md`.
