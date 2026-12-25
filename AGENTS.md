# Agent Instructions

## Overview

`@karfekr/date-engine` is a zero-dependency TypeScript library for Persian (Jalali) and Gregorian calendar pattern tokenization, validation, compilation, formatting, and parsing. License: `GPL-3.0-only`.

## Commands

- Package manager: `pnpm` (`pnpm-lock.yaml`). Do not add `package-lock.json` or `yarn.lock`.
- Install: `pnpm install --frozen-lockfile`
- Canonical quality gate: `pnpm run check`
- Individual checks: `format:check`, `lint`, `typecheck`, `test:coverage`, `build`, `check:package`

## Conventions

- Use `oxlint` (with type-aware linting and type-checking) and `oxfmt` (configured in `.oxlintrc.json` and `.oxfmtrc.json`).
- Keep `src/` free of runtime dependencies and Node/Obsidian-specific imports (`platform: "neutral"`).
- Maintain `isolatedDeclarations` compatibility in `src/` (export annotations must be explicit).
- Follow Conventional Commits (enforced by `commitlint` and CI).
- Keep `README.md` and `README.fa.md` semantically synchronized when changing public APIs or usage.
- Do not publish to npm, push commits, create tags, or bypass Git hooks without explicit maintainer approval.
