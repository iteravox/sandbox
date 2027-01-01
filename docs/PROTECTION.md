# Protection of main and develop

GitHub itself has to enforce these rules. A test or a bot that follows them is not a protection. **Nothing here counts as active until it was read back from the GitHub API.**

## Rules

Both branches, in [main.json](../.github/rulesets/main.json) and [develop.json](../.github/rulesets/develop.json):

| Rule                                          | Setting in the file                                                                                        |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Pull request required                         | `pull_request`                                                                                             |
| One approval, not by the author               | `required_approving_review_count: 1`. GitHub does not let authors approve their own pull requests          |
| Approval ends with new commits                | `dismiss_stale_reviews_on_push`                                                                            |
| Last push approved by someone else            | `require_last_push_approval`                                                                               |
| Every conversation resolved                   | `required_review_thread_resolution`                                                                        |
| Check `check` passed, on an up-to-date branch | `required_status_checks` with `strict_required_status_checks_policy`, only from GitHub Actions (app 15368) |
| No force push                                 | `non_fast_forward`                                                                                         |
| No deletion                                   | `deletion`                                                                                                 |
| Nobody may pass by, administrators included   | `bypass_actors` is empty                                                                                   |
| Merge methods                                 | `main`: merge commit. `develop`: squash, or merge commit for releases                                      |

## Set it up

The first push has to come before the rules, because they refuse direct pushes.

1. After the first push, wait until the workflow "CI" has passed once on `main` and on `develop`.
2. **Settings, General.** Default branch: `develop`. Pull Requests: allow merge commits and squash merging, do not allow rebase merging, auto-merge off.
3. **Settings, Actions, General.**
   - Allow the organization's own actions and selected others. Of the further options, tick only "Allow actions created by GitHub", and "Require actions to be pinned to a full-length commit SHA".
   - Fork pull requests: "Require approval for all external contributors".
   - Workflow permissions: reading only. "Allow GitHub Actions to create and approve pull requests" stays off.
4. **Settings, Rulesets, New ruleset, Import a ruleset.** Choose `main.json`. Compare the page with the table above, leave "Bypass list" empty, and check that the enforcement status is "Active". Press "Create". Do the same with `develop.json`.
5. Do not add a classic branch protection rule as well. Two places are harder to check than one.
6. Read the result back from the API, `https://api.github.com/repos/iteravox/sandbox`, with a token of an administrator that may only read. The protection is active when all of this is true:
   - `GET /rules/branches/main` and `GET /rules/branches/develop` each list `deletion`, `non_fast_forward`, `pull_request` and `required_status_checks` with the values of the files.
   - `GET /rulesets/{id}`, for the `ruleset_id` of these rules, answers `"enforcement": "active"` and `"current_user_can_bypass": "never"`.

If rulesets cannot be created here, stop and use a classic branch protection rule for each branch with the same settings, and with "Do not allow bypassing the above settings".

The check runs the workflow and the scripts of the pull request itself, so a pull request can weaken the check that judges it. The approval is what stops that. Look with special care at changes in `.github/`, `scripts/`, `tests/`, `package.json` and `eslint.config.js`.

With an empty bypass list, administrators should be bound too, but they can still change or remove the rules. So they have to be read again before they are relied on.

## What is known

| Capability                                                      | State                                                                                                          |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Classic branch protection, public repository, free organization | Supported. [Documented](https://docs.github.com/en/rest/branches/branch-protection)                            |
| The rules in the table, as rules of a ruleset                   | Supported. [Documented](https://docs.github.com/en/rest/repos/rules)                                           |
| Import of a ruleset from a file                                 | Supported. Documented by GitHub under "Managing rulesets for a repository"                                     |
| Free use of standard machines in public repositories            | Supported. [Documented](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)            |
| Rulesets of a whole organization on the free plan               | Not supported. They need GitHub Team or Enterprise                                                             |
| An approval when only one person has access                     | Not possible. GitHub refuses approval by the author, so nothing can be merged until there is a second identity |
| Rulesets of one public repository on the free plan              | Unknown. The pages that were read do not say it. Seen when the first one is created                            |
| Administrators are bound when the bypass list is empty          | Unknown. Expected, not stated. Seen in the field `current_user_can_bypass` of each ruleset                     |
| 15368 is the number of GitHub Actions                           | Unknown. Seen in the first run of the check. A wrong number blocks merging, it does not open it                |
