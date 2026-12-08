# Zammad Hub review rules

Single source of truth for how an AI review of this repository decides what to flag, and how it says it.

This file is **tool-neutral on purpose**. It says nothing about `glab`, worktrees, GitLab or GitHub APIs, approval
gates or output transport. Those belong to whichever caller is using these rules.

It is also **not a duplicate of the conventions**. `AGENTS.md`, the topics next to this file in
`.claude/agent_docs/`, the style guide in `src/en/contribute/style-guide.md` and the three READMEs are the
conventions. This file tells a reviewer which of
them to read and how to turn a violation into a useful comment. When a convention changes, it changes there.

## Consumers

| Consumer | Lives in | Uses these rules for |
| --- | --- | --- |
| `.claude/agents/code-reviewer.md` | this repository | Reviewing changes in a fresh context |

When a rule changes, it changes **here** and every consumer picks it up. Do not copy rule text into a consumer.

---

## Step 1: Read the conventions for what the change touches

Before reviewing, identify which areas the diff touches and read **only** the applicable references. Do not read
them all upfront, and do not review conventions from memory. These files are the authority, and they change.

A bare file name below is a topic in `.claude/agent_docs/`, next to this file. A quoted name is a heading of the
file it is named with.

| The diff touches... | Read |
| --- | --- |
| Pages in `src/en/` | `writing_documentation.md`, `src/en/contribute/style-guide.md` |
| A renamed or moved page, a renamed heading | "When a URL or a heading changes" in `writing_documentation.md` |
| `src/fixtures/`, `src/public/`, image links | "Links, snippets and images" in `writing_documentation.md` |
| `.markdownlint*`, `.vale*` | "Linting" in `writing_documentation.md` |
| `i18n/`, `.po4a.conf`, `.vitepress/*.en.yaml`, front matter keys | `translations.md` |
| `locales.json`, a list of languages anywhere else | "Adding a language" in `translations.md` |
| `.screenshots/`, links to `/screenshots/generated/` | `screenshots.md`, "Automatic Screenshots" in `README.md` |
| `.vitepress/search/`, `.vitepress/theme/search/`, `relevance/*.json` | `search.md`, "Search" in `README.md` |
| `.vitepress/llms/`, the build hooks in `.vitepress/config.mts` | "Build output for agents" in `agent_access.md`, "Agents (`llms.txt`, MCP)" in `README.md` |
| `.vitepress/theme/`, the rest of `.vitepress/config.mts` | "Code style" in `AGENTS.md` |
| `mcp/` | "The MCP server" in `agent_access.md`, `mcp/README.md` |
| `docker/` | "Web server and deployment" in `ci_and_deployment.md`, `docker/README.md` |
| `.gitlab-ci.yml`, `.gitlab/`, `.github/workflows/` | "Continuous integration" in `ci_and_deployment.md`, "In CI" in `screenshots.md` |
| `package.json`, a lockfile, `mcp/Gemfile*`, a pinned version | "Ground rules" and "Code style" in `AGENTS.md` |

A convention violation is a finding. "The surrounding content doesn't follow it either" is not a defence: if the
reference says it, the change should do it.

"Ground rules" in `AGENTS.md` carries the repository-wide rules that apply regardless of area:

- Content is written in `src/en/` only. `i18n/*.po` is never edited directly: translations come from Weblate.
- Generated output is never committed. `.gitignore` names it.
- A change to `src/en/` or to the language YAML files comes with its regenerated catalog.
- Dependency versions are not bumped on the side, and no real key or credential enters the repository.
- A change of behavior changes the comment and the README that describe it.

## Step 2: Decide what is worth flagging

Precision matters more than recall. A review that reports five real problems is more useful than one that reports
five real problems buried in fifteen speculative ones, because the second teaches people to skim.

Flag something only when **all** of these hold:

1. It meaningfully impacts what a reader is told, the build and its pipelines, the search, the translations,
   security or maintainability.
2. It is discrete and actionable: one specific problem, not "this page is hard to follow" or a bundle of related
   complaints.
3. It matches the rigor this repository actually holds, which is high. A changed page without its catalog update,
   a new screenshot link without its spec, a search query changed in one of its two places, or new behavior of
   the MCP server without a spec **is** a finding. Do not excuse it because something next to it is no better.
4. It was introduced by this change. Pre-existing problems are out of scope.
5. The author would plausibly fix it if they knew. If they would reasonably shrug, it is not a finding.
6. It does not rest on unstated assumptions about the repository, about Zammad or about the author's intent.
7. It is not speculation. "This might break another language" is not a finding unless you can name the file and
   show that it is affected.
8. It is clearly not a deliberate choice by the author. A deliberate choice that breaks a rule of `AGENTS.md`,
   such as a committed secret or an edited PO file, is still a finding.

**On volume:** report every finding that meets the bar, do not stop at the first one. If nothing meets the bar,
report nothing. "No findings" is a legitimate and useful outcome. Inventing issues to make a review look thorough
is not.

Also out of scope in every review:

- Style and formatting that a linter owns (markdownlint and Vale for `src/en/`, RuboCop for `mcp/`), unless it
  actively obscures meaning or breaks a documented standard.
- Wording preferences that neither the style guide nor `writing_documentation.md` covers. Another way to phrase a
  correct sentence is not a finding, and every reworded paragraph costs its translations.
- The quality of translations in `i18n/*.po` and of generated content. Their presence in a change is not out of
  scope, see Translations: `[i18n]` below.
- Speculative future requirements that are not in the issue.
- Pre-existing content or code visible in diff context but untouched by the change.

Verify before reporting: read the actual file, not just the diff hunk. Prefer evidence over inference. In a
working checkout, grep for the other places a value lives in, for the links to a changed page, and for the specs
and checks that cover a changed behavior.

A statement about how Zammad behaves can rarely be checked from this repository. Check it against what is here:
other pages, the fixtures, the seeds of the screenshot suite, the linked issue. If the Zammad source is at hand,
check it there. Otherwise it belongs to Step 5, not to the findings.

An honest "I cannot tell from the repository" is a useful answer. Never manufacture confidence.

## Step 3: Classify

Every finding gets **a category and a severity**. They are independent: the category says what kind of problem it
is, the severity says how much it matters.

**Category** (labels the type of finding):

| Prefix | Meaning |
| --- | --- |
| `[security]` | Security issue introduced by the change |
| `[issue]` | Divergence from the linked issue's use cases or acceptance criteria |
| `[content]` | Documentation that is wrong, contradicts itself or breaks a content convention |
| `[i18n]` | Translation flow: catalog, translatable keys, needless loss of translations |
| `[tooling]` | Build, search, screenshot suite, MCP server, web server or CI: convention or correctness concern |
| `[test]` | Missing or inadequate spec or check for new behavior |
| `[cleanup]` | Leftover artifacts, orphaned files, unnecessary complexity |

**Severity** (drives grouping and ordering):

| Level | Meaning |
| --- | --- |
| P0 | Blocks. Security issue, a broken build, pipeline or deploy, a broken search or MCP server, content that leads a reader to data loss or an insecure setup, an edited `i18n/*.po`. |
| P1 | Should fix. Wrong or contradictory content, places left out of step, a missing catalog update, a missing spec or check, convention violations. |
| P2 | Consider. Minor improvements, alternative approaches. |

Write them together: `[security] P0`, `[content] P2`. Present findings grouped by severity in the order P0, P1,
then P2.

## Step 4: Write the comment

1. Be clear about **why** it is a problem, not just that it is one.
2. **State the preconditions up front:** the language, the installation type, the pipeline or the scenario needed
   for the problem to occur, so the reader can judge severity immediately rather than inferring it.
3. Communicate severity accurately. Never inflate it.
4. One paragraph. The author should grasp it without close reading.
5. Be specific and actionable. Never vague feedback like "this could be better". Say what to do.
6. No code or text chunks longer than about 3 lines. Wrap code in inline code tags or a fenced block.
7. Matter-of-fact tone. Not accusatory, not congratulatory. No "Great job...", no "Thanks for...".
8. Anchor to the tightest line range that pinpoints the problem, 5 to 10 lines at most. Do not restate the
   location in the body, the anchor already carries it.
9. One comment per distinct problem. Do not merge two issues into one, and do not post the same issue at two
   locations.

### Suggestion blocks

Where the fix is mechanical, offer it as a suggestion the author can apply in one click:

````markdown
```suggestion:-0+0
  the replacement line(s)
```
````

- Preserve the **exact** leading whitespace of the replaced lines, which carries meaning in Markdown lists, in YAML
  and in the nginx configuration.
- Do not add or remove an indentation level unless that is the actual fix.
- Nothing but replacement text inside the block. Explanation goes in the paragraph above it.
- `-N+M` extends the range N lines above and M lines below the anchored line. `-0+0` replaces just the anchored
  line. This is the syntax of GitLab and differs from the one of GitHub.
- In a page, replace the fewest lines that carry the fix. Do not re-wrap the paragraph around it.
- Only when the fix is genuinely mechanical. If it needs a judgement call, describe it instead: a wrong one-click
  fix is worse than prose.

## Step 5: Report what you could not judge

Step 2 is precision-first on purpose: no speculation, nothing resting on unstated assumptions. That makes "I cannot
tell from the repository" an honest and expected outcome. Since it produces no finding, it is lost unless it has
somewhere to go, and it is often the most useful thing a reviewer knows.

Report it separately from the findings: **at most three items**, each naming a place and the question a human
should answer there. Draw only on what the review actually produced:

- An `Unverifiable` acceptance criterion, or an `Unverifiable` row of a security fix's verification table.
- A statement about Zammad's behavior, a UI label or a command that nothing in this repository confirms, with the
  page and the line.
- A specific uncertainty with a named file, not "this might break something elsewhere".
- Something the change cannot show on its own: a rendered page, a generated screenshot, the result of a search on
  the real index, the effect on a translated page, the behavior of nginx behind the reverse proxy.

Two rules keep it honest:

- **Never park a finding here.** If it meets the bar in Step 2 it is a finding, with an anchor and a severity.
  Moving a real problem into this list hides it from whoever has to fix it.
- **No items is the normal case.** Then write nothing, not a reassurance that there is nothing. An open-ended list
  of things to double-check is a "check everything" disclaimer, and it trains people to skim, for exactly the
  reason Step 2 exists.

Where this surfaces is the caller's business: a reviewer working in a terminal can print it for the person running
the review, while one posting to a merge request may deliberately keep it out of the thread. It is guidance for the
human reviewing, not a comment for the author.

---

## What to check

### Correctness

In content: commands, paths, setting names and API calls that do not work as written, steps in the wrong order,
statements that contradict another page or a fixture. In tooling: logic errors, edge cases, incorrect API usage,
broken assumptions, anything that would cause wrong behavior or a failing pipeline.

Also: **unintended side effects**. Does the change affect things that were not part of the plan? A reworded
heading changes its anchor, a renamed file changes its URL and its place in the sidebar, and a change to shared
code under `.vitepress/` runs for every language.

### Security: `[security]`

Issues **introduced by the change**, in the tooling or in what the documentation tells readers to do:

- A real key, token, password or internal hostname in the repository, in a fixture or in a screenshot
- Content that instructs an insecure setup without saying so: disabled TLS verification, credentials on a command
  line or in a URL, world-readable secrets, an admin interface opened to the internet
- A fixture or an example with data of a real person or a real installation instead of the demo data
- nginx: a new location that reaches Typesense or the MCP server beyond the two endpoints, a loosened method,
  size or rate limit, a missing security header, the search-only key or the admin key reaching the browser
- Containers: a removed `read_only`, `cap_drop` or `no-new-privileges`, a service added to a network it does not
  need, a port published beyond `127.0.0.1`
- MCP server: a tool that writes or reaches another system than Typesense, a file opened by a path from a request,
  client input in the call log, a filter value built into `filter_by` without coming from an enum, a loosened
  `Host` or `Origin` check
- Search: raw HTML from the index rendered without escaping (the highlight markup in `typesense.mts`)
- CI: a secret printed to a log, a job that exposes a credential to pull requests from forks

#### Security fix pass

Only when the change fixes a reported vulnerability. How the reviewer knows is the caller's business: a linked
security tracking issue, a branch name, a label. A security fix is held to a stricter bar than other changes,
because it will later be called the fix: a path it missed is taken for closed while it is not, and a weakness it
adds reaches the public site with the next merge.

Run all five parts, in this order, in addition to the rest of the review.

1. **Fix completeness: a closed checklist.** Like the acceptance-criteria pass, and exempt from the flagging
   threshold in the same way. The list is what the tracking issue says about the weakness: every reproduction it
   gives and every affected path it lists, including paths added later in its comments. Write each one as the
   expectation the fix has to meet ("`get_page` no longer returns a file outside the pages of the build") and
   give it one verdict, in the vocabulary of the acceptance-criteria pass:
   - **Met:** the path is closed. Cite the `file:line` that closes it.
   - **Not met:** the path is still open, or closed for only part of its input. A `[security] P0` finding.
   - **Unverifiable:** the repository alone cannot settle it. State why.

   Report it as a table every time, labelled as fix verification so nobody reads it as acceptance criteria.
   Without the tracking issue there is no list: say that the pass could not be run, and do not call the change a
   fix.

2. **Variants.** Search for the same weakness on a path the tracking issue does not list: the same data or action
   reached through another entry point (each of the four MCP tools, `/mcp` and `/search-api/`, the site search and
   the MCP search, the dev server proxy and nginx, every language, the GitLab pipeline and the GitHub workflow),
   and the same shape of code elsewhere, found by grepping for the pattern the fix corrects. Rule 4 of Step 2 does
   not apply here: a sibling path the fix leaves open is a finding against the fix. Rules 6 and 7 still do: name
   the file and show that the weakness reaches it. A variant is a `[security] P0` finding and a row of its own in
   the table.

3. **Bypasses of the fix itself.** Read the new check the way an attacker would:
   - a denylist where an allowlist is possible, or input filtering where the output has to be encoded
   - case, encoding, Unicode normalization, whitespace and path variants of a blocked value (`..`, `%2e`, a
     trailing slash, a language prefix)
   - an array or an object where a string is expected, `null`, an empty value, a value beyond a length limit
   - a check in nginx that the MCP server does not repeat, or the other way round, where the service is also
     reachable without nginx
   - a check before a lookup that a fallback to English, a redirect or a rewrite undoes
   - a default or error path that skips the check

   A bypass is a `[security] P0` finding.

4. **No new weakness, no lost access.** Go through every input, request, rendered output and limit the change
   adds, one by one, against the list above, not as a general impression of the diff. Then check the opposite
   direction: a fix that also refuses a request that is entitled to an answer (a language, a section, a client of
   an earlier protocol version, the internal chat behind one address) is broken functionality, a P0 under
   `[tooling]` or `[issue]`.

5. **A regression test that runs the attack.** Each closed path in `mcp/` needs a spec that performs the attack
   and asserts that it is refused or neutralized. A spec that only shows the legitimate request still succeeds
   proves nothing about the fix. Paths behind one entry point may share a spec. A missing or happy-path-only spec
   is a `[test] P0` in a security fix. The nginx configuration has no test harness beyond `nginx -t`: a path
   closed there is `Unverifiable` unless the change shows a request and its answer against the local stack.

**Disclosure.** A merged change is pushed to the public GitHub repository and deployed to the public site at once.
Check what the change makes public (commit messages, comments, spec descriptions, pages) and flag as
`[security] P1`:

- a reference to an advisory or CVE ID that is not published yet, or a link into a private tracker
- a description of how to exploit the weakness, step by step or with a working payload in prose
- a comment that marks the change as a security fix or names the weakness it closes
- a page that describes a weakness of Zammad, or the setting that closes it, before the Zammad release that fixes
  it is out

A commit message may name the weakness in one plain sentence, and a spec may contain the attack input it needs.
Neither is a finding.

A security fix with no findings is **not** clean while a row of the fix verification table is `Unverifiable`. Never
call the weakness fixed. Say which paths were verified closed.

### Issue alignment: `[issue]`

Only when a linked issue was found. Does the change cover the use cases the issue describes, and the edge cases
implied by them?

Acceptance criteria get their own pass below. Do not fold them in here.

#### Acceptance criteria pass

When the linked issue lists acceptance criteria, this is a **closed checklist, not an open search**. Work through
it item by item rather than forming a general impression of whether the change "documents the right thing".

This pass is **exempt from the flagging threshold**: every criterion gets a verdict whether or not it produces a
finding.

- Enumerate **every** criterion verbatim, in the issue's own order. Do not merge, reword, skip or summarize any of
  them, not even ones that look trivially satisfied.
- Give each criterion exactly one verdict:
  - **Met:** demonstrably done. Cite the `file:line` that satisfies it.
  - **Not met:** not done, or only partially. Each becomes an `[issue]` finding.
  - **Unverifiable:** cannot be judged from the repository alone (needs the rendered page, a generated
    screenshot, a search on the real index, knowledge of Zammad's behavior). State _why_. Never invent a Met or
    Not met verdict just to avoid this outcome.
- Report as a table **every time**, including when everything is met. "All criteria verified" is itself the answer
  the reviewer needs, not merely an absence of findings.

  | # | Acceptance criterion | Verdict | Evidence |
  | --- | --- | --- | --- |
  | 1 | &lt;verbatim text&gt; | Met | `src/en/documentation/use/guides/chat.md:42` |
  | 2 | &lt;verbatim text&gt; | Not met | not addressed |
  | 3 | &lt;verbatim text&gt; | Unverifiable | needs the generated screenshot |

- If the linked issue has **no** acceptance criteria, say so in one line and move on. Do not invent criteria from
  the issue's prose.
- A change with no findings but an unaddressed or unverifiable criterion is **not** clean.

#### Use-case cross-check

Criteria and use cases are written at different moments and drift apart. A criteria list can pass completely while
the story it was meant to describe is only half covered. So after the criteria pass, map the issue's use cases or
user stories onto its criteria.

Like the criteria pass, this is a **closed mapping between two lists the issue already contains**, not a fresh
search for content the issue never asked for. Never invent a use case from prose.

It is **exempt from the flagging threshold** in the same way: every use case gets a verdict, and the case "Not
covered, and the change does not address it" below is a finding even when the author left it out on purpose.

Give each use case exactly one verdict:

| Verdict | Meaning |
| --- | --- |
| Covered | a criterion asserts its observable outcome (cite the criterion numbers) |
| Partially covered | an edge case, an installation type or a role it describes has no criterion |
| Not covered | no criterion touches it |
| Conflicts | a criterion asserts something the use case contradicts |

What a gap means depends on the change, and the distinction decides who has work to do:

- **Not covered, but the change documents or implements it:** not a finding. The change is fine, the issue's
  criteria list is incomplete. Report it as that, and never attach it to the author's lines.
- **Not covered, and the change does not address it:** an `[issue]` finding. This is the case the cross-check
  exists for: it is invisible to the criteria pass, because there is no criterion to fail.
- **Partially covered:** apply the same two cases to the uncovered aspect alone. Do not re-litigate the part the
  criteria already cover.
- **Conflicts:** stop and ask. A self-contradictory issue is not resolved by quietly picking whichever reading
  matches the change.

If the issue lists use cases but **no** acceptance criteria, there is no second list to map onto, so the verdicts
above do not apply. Run the acceptance-criteria pass over the use cases instead, exactly as written: each use case
verbatim, one verdict each (Met, Not met, Unverifiable), evidence as `file:line`, table every time. Label the
table as use cases, not criteria, so nobody reads it as something the issue asserted. Use cases are descriptive
rather than assertive, so a verdict against one is weaker evidence than a verdict against a criterion, but
dropping them entirely is worse. A contradiction _between_ two use cases is still a stop-and-ask.

### Content principles: `[content]`

Only when the change touches `src/en/`, `src/fixtures/` or `src/public/`. These expand
`writing_documentation.md`. Read the style guide for everything else about how pages are written.

They regress silently because the page still builds. It just misleads some readers, hides from the search or
points to something that is gone.

- **Agreement with the rest of the documentation.** A setting, an environment variable, a path, a permission or a
  default that the changed page names has to match the pages that define it (`reference/environment-variables.md`,
  the REST API pages, the glossary). Flag a contradiction the change introduces, and name both places.
- **Examples that work as written.** Placeholders follow the style guide (`<your-fqdn>`, `{ticket id}`), commands
  are complete, and an included fixture matches the request or response the text describes. A fixture that is
  valid JSON but belongs to another endpoint is a finding.
- **The right place for the audience.** Where a page lives decides who finds it: `documentation/use` is offered
  to users, `documentation/manage` to administrators. Flag administration steps in a user page and the other way
  round, unless the page links to the other side for them.
- **Findable sections.** The search and the MCP server know a page by its h1, h2 and h3. Flag a new topic that
  readers will search for but that sits under an h4, in a details block without a heading, or in an `index.md`
  with content, which the sidebar never links to.
- **Changed anchors and addresses.** A renamed heading or a moved page needs its links in `src/en/`, its pins and
  checks in `.vitepress/search/relevance/*.json`, the questions in `mcp/spec/integration/golden.yml` and, for an
  address that was public, a redirect. Flag each place that still names the old one.
- **Screenshots.** A view of Zammad that the screenshot suite can reach is generated, not added by hand. A link
  to `/screenshots/generated/` needs a spec that writes exactly that path. Every image has an alt text that says
  what it shows. Flag a hand-made screenshot of the desktop UI where a spec would do, and a link no spec writes.
- **Third-party tools.** The style guide asks to say what Zammad needs and to link to the vendor's documentation.
  Flag a new click-by-click walkthrough or a screenshot of another product's UI.
- **Reuse over copies.** Flag a long payload pasted into a page instead of a fixture, and a hint copied between
  pages that already exists in `src/en/modules/`.
- **Structures the tooling reads.** The glossary stays a definition list inside `<VPGlossary>`, every page keeps
  exactly one h1 (the `index.md` of a folder, kept to front matter, has none), and a top-level file or folder is not
  named like a language code.

### Translations: `[i18n]`

Only when the change touches `src/en/`, the language YAML files, `.po4a.conf` or `i18n/`.

- **Catalog.** A change to `src/en/` or to `.vitepress/*.en.yaml` comes with the regenerated `i18n/zammad-org.pot`.
  A new or removed page also shows in the file list of `.po4a.conf`, and a changed YAML file in its `.json` twin.
  Flag the missing companion. Flag a catalog that changed in ways the change does not explain, too.
- **Files that are not edited.** A change to `i18n/*.po` outside of a Weblate merge request is a P0. Generated
  content (`src/<language>/`, `.po4a.<language>.conf`) in the change is a finding.
- **Lost translations.** Every changed paragraph falls back to English in all languages until it is translated
  again. Flag paragraphs reworded without a change of meaning, and renamed screenshots or pages where the rename
  is not the purpose of the change.
- **Keys that stay English.** A new translatable front matter key, or a new key in one of the two YAML files, is
  only translated when `.po4a.conf` lists it (`yfm_keys`, `config-yaml`, `search-yaml`).
- **Links.** Internal links carry the `/en/` prefix that translators replace. Flag a link to another language's
  page in English content, and a link without the prefix that leaves its folder.

Never flag a change to `i18n/*.po` as the fix. Those files are managed in Weblate.

### Tooling: `[tooling]`

The conventions live in the files routed in Step 1. Read those rather than reviewing VitePress,
Playwright or Rack practice from memory. Beyond them, the recurring concerns worth checking:

- **Places that have to stay in step.** Several values exist more than once, and nothing fails when only one
  changes. Grep for the others before accepting a change to: a list of languages outside `locales.json` (see
  "Adding a language" in `translations.md`), the search request (`typesense.mts` and `QUERY` in
  `mcp/lib/zammad_docs_mcp/search.rb`), the sections (`searchSections` and `Search::SECTIONS`), the Typesense
  version (three files), the Ruby version (three files), the rules of `screenshots` and `screenshots:reuse`, and a
  check that the GitLab pipeline and the GitHub workflow both run.
- **Loud failures.** The build, the indexer and the checks stop on purpose rather than produce less: a page
  without h1, a pin to an unknown URL, a language without search documents, a sidebar entry missing from
  `llms.txt`. Flag a change that turns such a stop into a skip, a default or a warning.
- **What runs where.** The indexer runs in the `search-init` image with nothing but Node and three paths of the
  repository, and CI does not run that image. Flag a new import from outside those paths, an npm package, or
  TypeScript syntax that Node cannot strip. The same goes for the MCP server image: it holds `mcp/`, the agent
  data and the Markdown pages of the build, so flag a file it reads from anywhere else that `mcp/Dockerfile` does
  not copy.
- **Screenshot specs.** One Zammad is shared by all tests, in file order. Flag a test that leaves a draft, an open
  tab or changed data behind, a fixed wait that is not a commented CSS transition, a selector on styling classes,
  and data created through the UI that belongs in `seeds.rb`. Flag a renamed spec or screenshot whose links in
  `src/en/` did not follow.
- **MCP server.** The rules under "The MCP server" in `agent_access.md` are short and each one is a finding when
  broken: read-only, a canonical URL in every result, marked fallbacks, an output schema, `failure` instead of an
  exception, and a new tool registered in all five places.
- **Deployment.** The site has to be served while Typesense or the MCP server is down. Flag a `depends_on`, a
  static `proxy_pass` or a health check that ties nginx to them. Flag a job that changes the outside world without
  `interruptible: false`.
- **Documentation of the tooling.** A change of behavior without the README, the agent instructions (`AGENTS.md`
  or its topic in `.claude/agent_docs/`) and the code comment that describe it leaves the next reader with a wrong
  description. Flag the one that is now false.

### Tests: `[test]`

What counts as a test differs by area, and a reviewer asks for the kind the area has:

- **MCP server:** RSpec. New public behavior (a tool, an argument, a fallback, a limit) has a spec in
  `mcp/spec/zammad_docs_mcp/`, and behavior that depends on the real content a question in
  `mcp/spec/integration/golden.yml`.
- **Search:** the `checks` in `.vitepress/search/relevance/<language>.json`. A synonym, a pin or a content change
  made so that a query finds a page comes with the check for that query.
- **Screenshots:** a new link to a generated screenshot comes with its spec in the same change, which is also
  what makes the pipeline take it.
- **Build code under `.vitepress/` and `docker/`:** there is no unit test harness. The build, `pnpm check:nginx`,
  the `llms.txt` check and the search checks are the tests. Do not ask for a unit test here. Ask which of those
  would fail if the change were wrong, and flag new behavior that none of them reaches.

For every bug fix, ask: **would this test have caught the original bug?** Answer it by reading the assertions
against what the fix changes. A fix to the order of search results whose check only asks for the page among the
first five passes before and after the fix, and proves nothing. A test whose assertions do not reach the changed
behavior is a `[test]` finding, with the same severity as a missing one. When reading cannot settle it, the
finding asks the author for the evidence: a failure at that assertion before the fix, and a pass after it.

Flag the gap. Do not write the test as part of a review.

### Leftover artifacts and cleanup: `[cleanup]`

- Debug code introduced by this change: `console.log` in the theme, `test.only`, `test.skip` or `page.pause()` in
  a screenshot spec, `binding.irb`, `binding.pry` or `puts` in `mcp/`, commented-out blocks, TODOs. The progress
  lines that the build scripts print on purpose are not debug code.
- Scaffolding: a copy of a `*.spec.js.example` file left as a spec, a `markdownlint-disable` comment without a
  reason, a `--no-checks` or `--force` flag that moved from a local command into a script or a pipeline.
- Files the change orphaned: a fixture, a hand-made screenshot, a module or an asset that nothing includes any
  more, a helper in `support/screenshots.js` without a caller, a redirect to a page that no longer exists.
- Obvious duplication introduced by the change, and unnecessary complexity.

This matters most when reviewing an agent's own output, where scaffolding tends to survive into the diff.
