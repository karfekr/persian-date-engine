# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Simplified custom token API (`registerToken`, `unregisterToken`) with formatting, parsing, locale-aware matching, custom validation callbacks, numeric ambiguity flag, and automatic cache invalidation.
- Typed options objects (`FormatOptions`, `ParseOptions`, `ValidateOptions`, `CompileOptions`, `TokenizeOptions`) replacing positional `mode` and `locale` arguments.
- Moment-compatible time tokens (`H`, `HH`, `h`, `hh`, `m`, `mm`, `s`, `ss`, `A`, `a`) with range validation, zero-padding, English/Persian meridiem labels (`AM`/`PM`, `am`/`pm`, `ق.ظ`/`ب.ظ`), and 12-hour/24-hour parsing.
- Moment-compatible `dddd` weekday-name token alias matching the existing `DDDD` token across formatting, parsing, and validation.
- Dual ESM and CommonJS production build via `tsdown` with `.d.ts` and `.d.cts` declarations and `isolatedDeclarations` support.
- Optional `locale` parameter (`"en" | "fa"`) for `compilePattern` and `parsePattern` (default `"en"`, backward compatible).
- `TValidationSeverity` type export from the root entry point.
- Explicit package subpath `exports` with `sideEffects: false`, `main`, `module`, `types`, `engines`, and `publishConfig`.
- `oxlint` (with type-aware linting and type-checking via `oxlint-tsgolint`) and `oxfmt` tooling.
- Git workflow hooks via `simple-git-hooks`, `nano-staged`, and `commitlint` (including staged merge conflict, secret, and JSON checks).
- GitHub Actions CI workflow (Node.js 22, 24, 26), Conventional Commits validation, npm Trusted Publishing (OIDC) release workflow, Dependabot config, and issue/PR templates.
- Expanded unit tests covering Persian (`fa`) locale formatting/parsing, Unicode literals, LRU cache eviction, empty registries, defensive token factory checks, and public API surface, with enforced coverage thresholds.
- Bilingual documentation (`README.md` and `README.fa.md`), `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`, `AGENTS.md`, `.editorconfig`, and `.gitattributes`.

### Changed

- **Breaking (public API refactor):** Renamed public functions (`formatPattern` → `format`, `parsePattern` → `parse`, `validatePattern` → `validate`, `compilePattern` → `compile`, `clearCompiledPatternCache` → `clearCache`, `getCompiledPatternCacheSize` → `getCacheSize`), error class (`DatePatternFormatError` → `FormatError`), dictionaries (`GREGORIAN_MONTHS_NAME` → `GREGORIAN_MONTHS`, `JALALI_MONTHS_NAME` → `JALALI_MONTHS`, `SEASONS_NAME` → `SEASONS`, `WEEKDAYS_NAME` → `WEEKDAYS`), and exported types (dropped `T` prefix). Removed internal `TokenRegistry`, `defaultTokenRegistry`, `createNumericToken`, and `createNameToken` from the public entry points and subpaths.
- **Breaking (standard mode):** Because single-letter time tokens (`H`, `h`, `m`, `s`, `A`, `a`) are now registered following Moment.js semantics, unescaped literal words containing those letters (for example `"Journal/jYYYY/[Daily]"`) must be wrapped in `[brackets]` (e.g., `"[Journal]/jYYYY/[Daily]"`) or formatted/parsed in `"bracketed"` mode.

### Fixed

- Fixed empty `TokenRegistry` handling in `tokenize` (previously threw `Unknown token: ` due to an empty regex alternation).
- Fixed `compilePattern` cache to be bounded (LRU, max 500 entries) and isolated by locale.
- Fixed `sortedByLengthDesc()` to return a defensive copy so callers cannot corrupt the internal cache.
- Fixed `TokenRegistry.register()` to reject empty token keys.
- Fixed `createNumericToken` to guard against non-finite values (`Infinity`, `-Infinity`, `NaN`) and blank strings in `parseValue`.
- Fixed `createNameToken` to guard against prototype property lookups via `Object.hasOwn`.
- Fixed `repository.url` in `package.json` to reference `karfekr/persian-date-engine`.

## [1.0.0] - 2026-12-25

### Added

- Initial extraction of `@karfekr/date-engine` from [obsidian-persian-calendar](https://github.com/karfekr/obsidian-persian-calendar) (`9ee6d5d`, PR #164) with standalone Vitest tests.
