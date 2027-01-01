# Contributing

This repository exists for tests. Changes from outside are not expected and may be closed without an answer.

## Branches

The repository follows GitFlow.

| Branch           | Starts from | Merged into            | How                                      |
| ---------------- | ----------- | ---------------------- | ---------------------------------------- |
| `main`           |             |                        | Holds the released versions              |
| `develop`        | `main`      |                        | Holds finished work for the next version |
| `feature/<name>` | `develop`   | `develop`              | Squash                                   |
| `bugfix/<name>`  | `develop`   | `develop`              | Squash                                   |
| `release/<x.y>`  | `develop`   | `main`, then `develop` | Merge commit, so that both agree         |
| `hotfix/<name>`  | `main`      | `main`, then `develop` | Merge commit, so that both agree         |

`main` and `develop` change only through a pull request. To bring `main` back into `develop`, open a pull request from a branch `release/<x.y>` or `hotfix/<name>` that contains the new `main`.

## Commits

Commits and titles of pull requests follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), in English: `fix: count a loan as overdue only after its last day`. The check refuses other titles and commits. Types: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`.

## A change is done when

1. `npm run check` passes on a clean copy.
2. The acceptance test of its item passes without being changed (the check refuses a change, except in a pull request of the type `test`), and the item is added to `tests/acceptance/done.json`. From then on the check runs that test every time.
3. Behavior that the acceptance test does not cover has a test in `tests/`.
4. The README describes new addresses.
5. Someone other than the author has approved the last commit, and every conversation is resolved.

Tests use fixed days, a free port of the same computer and made-up names. They need no network and no account.
