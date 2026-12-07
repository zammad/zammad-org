# Automatic screenshots

The screenshots of the Zammad UI are not drawn by hand. A Playwright suite in `.screenshots/` takes them from a real
Zammad with seeded demo data, every night, so that they follow the UI of Zammad `develop`.

## Parts

- `.screenshots/zammad-stack/start.sh` clones `zammad-docker-compose`, starts Zammad (`develop` by default,
  `ZAMMAD_VERSION` for another version) without Elasticsearch and backup, and seeds it.
- `.screenshots/zammad-stack/seeds/`: `auto_wizard.json` (the company Fast Lane with its users, groups and
  settings), `seeds.rb` (tickets, articles and everything else the screenshots show), `helpers.rb` and `assets/`.
- `.screenshots/playwright.config.js`: Chromium, 1920x1080, one worker, no retries, tests in file order.
- `.screenshots/support/screenshots.js`: the shared helpers. Use them instead of raw Playwright calls:
  `loginAs`, `openTicket`, `screenshot`, `screenshotOf`, `box`, `union`, `highlight`, `waitForGqlResponse`,
  `button`, `textIn`, `withText`, `closeTab`, `discardDraft`.
- `.screenshots/tests/**/*.spec.js`: the specs. The `*.spec.js.example` files show the helpers in use.

## Naming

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

## Writing a spec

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

## Running it

```sh
pnpm screenshots:start-stack   # Zammad at http://localhost:8080, takes a few minutes
pnpm screenshots:build         # all screenshots
pnpm screenshots:dev           # Playwright UI mode, to work on one spec
pnpm screenshots:stop-stack    # removes the stack and its data
```

The suite expects Zammad at `http://localhost:8080` (`SCREENSHOTS_BASE_URL` for another address). Through another
address, Zammad shows a warning on every page, which then is in the screenshots as well. That is fine for working
on a spec, since the generated files are not tracked and CI takes the real ones.

To build without starting a Zammad stack, download the screenshots of the last nightly run instead, see
"Commands" in `AGENTS.md`.

## In CI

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
