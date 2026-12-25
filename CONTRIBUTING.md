# Contributing to @karfekr/date-engine

Thank you for your interest in contributing. This guide covers the local development workflow, commit standards, and pull request requirements.

## Prerequisites

- Node.js `>=22.18.0`
- `pnpm` (pinned via `packageManager` in `package.json`)

## Setup

```sh
git clone https://github.com/karfekr/persian-date-engine.git
cd persian-date-engine
pnpm install --frozen-lockfile
```

`pnpm install` runs `scripts/prepare-hooks.mjs`, which configures `simple-git-hooks` in local Git repositories (skipped automatically in CI or when `SIMPLE_GIT_HOOKS_SKIP=1`).

## Quality Gate

Before opening a pull request, run:

```sh
pnpm run check
```

This runs formatting checks (`oxfmt`), linting and type-aware validation (`oxlint`), TypeScript checking (`tsc`), unit tests with coverage thresholds (`vitest`), production build (`tsdown`), and package integrity checks (`publint`, `attw`, and tarball verification).

## Commit Convention

Commits must follow [Conventional Commits](https://www.conventionalcommits.org/), enforced by `commitlint`:

```text
<type>[optional scope]: <short imperative description>
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

Mark breaking changes with `!` (e.g., `feat!: ...`) or a `BREAKING CHANGE:` footer.

## Git Hooks

- **`pre-commit`**: scans staged files for merge conflict markers, obvious secrets, and invalid JSON, then runs `nano-staged` (`oxlint --fix` and `oxfmt --write` on staged files only).
- **`commit-msg`**: validates the commit message with `commitlint`.
- **`pre-push`**: runs `pnpm run check`.

## Pull Requests

- Keep changes focused and maintain backward compatibility where possible.
- Add tests for new behavior, edge cases, and bug fixes.
- Update both `README.md` and `README.fa.md` when public behavior or APIs change.
- Ensure CI passes on all supported Node.js versions.
