<div dir="ltr" align="center">

[**English**](README.md) / [**فارسی**](README.fa.md)

</div>

# @karfekr/date-engine

A zero-dependency TypeScript/JavaScript library for Persian (Jalali) and Gregorian calendar pattern tokenization, validation, compilation, formatting, and parsing.

Extracted from [Persian Calendar](https://github.com/karfekr/obsidian-persian-calendar) by Hossein Maleknejad and contributors (see [Persian Calendar #164](https://github.com/karfekr/obsidian-persian-calendar/pull/164), matching Calendar commit `9ee6d5d`). Calendar conversion and week-numbering logic remain the responsibility of the caller.

## Features

- **Zero runtime dependencies** — works in Node.js, browsers, Electron/Obsidian, Deno, and Bun.
- **Dual ESM & CommonJS builds** — ships compiled `.js`, `.cjs`, `.d.ts`, and `.d.cts` files with full tree-shaking support (`sideEffects: false`).
- **Two pattern modes** — `standard` (Moment.js-style `[escaped]` literals, ideal for filenames) and `bracketed` (only `[tokens]` are evaluated, ideal for folder paths).
- **Bilingual name tokens** — English (`en`) and Persian (`fa`) month, season, weekday, and meridiem formatting and parsing.
- **Pattern validation** — reports empty patterns, unknown tokens, ambiguous adjacent numeric tokens, duplicate target fields, and custom token validation rules.
- **Bounded LRU compilation cache** — caches up to 500 compiled patterns keyed by locale, mode, and pattern string, with automatic invalidation when custom tokens change.
- **Simple custom token API** — register and remove custom tokens with `registerToken` and `unregisterToken`.

## Requirements

- Node.js `>=22.18.0`
- Modern bundlers or Node.js with `exports` support (`moduleResolution`: `node16`, `nodenext`, or `bundler`)

## Installation

```sh
pnpm add @karfekr/date-engine
```

Or with npm:

```sh
npm install @karfekr/date-engine
```

> **Note:** Until the first npm release is published by the maintainers, install from a pinned GitHub commit SHA instead:
>
> ```sh
> pnpm add "git+https://github.com/karfekr/persian-date-engine.git#<commit-sha>"
> ```

## Quick Start

```ts
import { format, parse, validate } from "@karfekr/date-engine";

const date = { jy: 1404, jm: 1, jd: 1, hour: 15, minute: 30 };

format("jYYYY-jMM-jDD", date);
// "1404-01-01"

format("Journal/[jYYYY]/Daily", date, { mode: "bracketed" });
// "Journal/1404/Daily"

format("jMMMM jYYYY", date, { locale: "fa" });
// "فروردین 1404"

format("jYYYY-jMM-jDD hh:mm A", date);
// "1404-01-01 03:30 PM"

parse("jYYYY-jMM-jDD", "1404-01-01");
// { jy: 1404, jm: 1, jd: 1 }

parse("jMMMM jYYYY", "فروردین 1404", { locale: "fa" });
// { jm: 1, jy: 1404 }

parse("h:mm A", "3:30 PM");
// { hour: 15, minute: 30 }

validate("jYYYY-jMM-jDD");
// { valid: true, errors: [] }
```

## Supported Tokens

| Family    | Token           | Context Field | Format Example (`en` / `fa`)    |
| --------- | --------------- | ------------- | ------------------------------- |
| Jalali    | `jYYYY`         | `jy`          | `1404`                          |
| Jalali    | `jYY`           | `jy`          | `04` (lossy 2-digit year)       |
| Jalali    | `jMMMM`         | `jm`          | `Farvardin` / `فروردین`         |
| Jalali    | `jMMM`          | `jm`          | `Far` / `فروردین`               |
| Jalali    | `jMM`           | `jm`          | `01`                            |
| Jalali    | `jM`            | `jm`          | `1`                             |
| Jalali    | `jDD`           | `jd`          | `05`                            |
| Jalali    | `jD`            | `jd`          | `5`                             |
| Jalali    | `jQQQQ`         | `season`      | `Spring` / `بهار`               |
| Jalali    | `jQQ`           | `season`      | `01`                            |
| Jalali    | `jQ`            | `season`      | `1`                             |
| Gregorian | `YYYY`          | `gy`          | `2025`                          |
| Gregorian | `YY`            | `gy`          | `25` (lossy 2-digit year)       |
| Gregorian | `MMMM`          | `gm`          | `March` / `مارس`                |
| Gregorian | `MMM`           | `gm`          | `Mar` / `مارس`                  |
| Gregorian | `MM`            | `gm`          | `03`                            |
| Gregorian | `M`             | `gm`          | `3`                             |
| Gregorian | `DD`            | `gd`          | `21`                            |
| Gregorian | `D`             | `gd`          | `21`                            |
| Gregorian | `DDDD` / `dddd` | `dow`         | `Saturday` / `شنبه`             |
| Week      | `ww`            | `week`        | `01`                            |
| Week      | `w`             | `week`        | `1`                             |
| Time      | `HH`            | `hour`        | `00`–`23` (zero-padded 24-hour) |
| Time      | `H`             | `hour`        | `0`–`23`                        |
| Time      | `hh`            | `hour`        | `01`–`12` (zero-padded 12-hour) |
| Time      | `h`             | `hour`        | `1`–`12`                        |
| Time      | `mm`            | `minute`      | `00`–`59` (zero-padded)         |
| Time      | `m`             | `minute`      | `0`–`59`                        |
| Time      | `ss`            | `second`      | `00`–`59` (zero-padded)         |
| Time      | `s`             | `second`      | `0`–`59`                        |
| Time      | `A`             | `hour`        | `AM` / `PM` (`ق.ظ` / `ب.ظ`)     |
| Time      | `a`             | `hour`        | `am` / `pm` (`ق.ظ` / `ب.ظ`)     |

## Pattern Modes

- **`"standard"` (default)** — every matching token is evaluated everywhere except inside `[square brackets]`, which escape literal text (e.g., `"[Daily] jYYYY-jMM-jDD"` → `"Daily 1404-01-01"`). Because single-letter tokens (`H`, `h`, `m`, `s`, `A`, `a`, `M`, `D`, `w`) match anywhere outside brackets, escape literal English words in `[brackets]` (e.g., `"[Journal]/jYYYY/[Daily]"`) or use `"bracketed"` mode.
- **`"bracketed"`** — text outside `[square brackets]` is always treated as literal text; tokens are only evaluated inside brackets (e.g., `"Journal/[jYYYY]/Daily"` → `"Journal/1404/Daily"`).

## Public API Reference

### Core Functions

All pattern functions accept an optional typed options object (`{ mode?: "standard" | "bracketed", locale?: "en" | "fa" }`):

- `format(pattern, context, options?): string`
  Formats a pattern using values from `context`. Throws `FormatError` (with `.pattern` and `.token` properties) when a required value is missing, non-finite, or invalid.
- `parse(pattern, input, options?): DateContext | null`
  Parses `input` against `pattern` using a fully anchored regex. Returns a partial `DateContext`, or `null` when the input does not match or fails token range/consistency checks.
- `validate(pattern, options?): ValidationResult`
  Returns `{ valid, errors }` where fatal errors are `"empty-pattern"`, `"unknown-token"`, and custom errors (`"custom"`), and warnings are `"ambiguous-adjacent-numeric"`, `"duplicate-field"`, or custom warnings.
- `compile(pattern, options?): CompiledPattern`
  Tokenizes and compiles a pattern into a cached `CompiledPattern`.
- `clearCache(): void`
  Clears all cached compiled patterns.
- `getCacheSize(): number`
  Returns the current number of cached compiled patterns (maximum 500, LRU eviction).
- `tokenize(pattern, options?): PatternSegment[]`
  Splits a pattern into literal and token segments using registered tokens.

### Custom Tokens, Errors, and Localization

- `registerToken(definition: CustomTokenDefinition): void`
  Registers a custom token across `format`, `parse`, `validate`, `compile`, and `tokenize`, and automatically invalidates affected cached patterns.
- `unregisterToken(token: string): boolean`
  Removes a previously registered custom token and invalidates affected cached patterns. Throws if attempting to remove a built-in token.
- `FormatError`
  Error thrown by `format()` when a required context value is missing, non-finite, or invalid.
- `JALALI_MONTHS`, `GREGORIAN_MONTHS`, `SEASONS`, `WEEKDAYS`
  Read-only localization dictionaries for `en` and `fa`.

### Package Subpaths

In addition to `@karfekr/date-engine`, these subpaths are exported for both ESM and CommonJS:

- `@karfekr/date-engine/compiler`
- `@karfekr/date-engine/errors`
- `@karfekr/date-engine/formatter`
- `@karfekr/date-engine/names`
- `@karfekr/date-engine/parser`
- `@karfekr/date-engine/tokenizer`
- `@karfekr/date-engine/tokens`
- `@karfekr/date-engine/types` (types only)
- `@karfekr/date-engine/validator`

## Custom Tokens

Provide `token`, `field`, `match` (a string, `RegExp`, or `(locale) => string | RegExp` without capturing groups), `format`, `parse`, and an optional `validate` callback or `numeric` flag:

```ts
import { format, parse, registerToken, unregisterToken, validate } from "@karfekr/date-engine";

registerToken({
  token: "q",
  field: "quarter",
  match: /[1-4]/,
  numeric: true,
  format: (ctx) =>
    ctx.quarter !== undefined && ctx.quarter >= 1 && ctx.quarter <= 4 ? String(ctx.quarter) : null,
  parse: (raw) => {
    const value = Number(raw);
    return value >= 1 && value <= 4 ? value : null;
  },
  validate: ({ segments }) =>
    segments.some((s) => s.type === "token" && (s.token.field === "jy" || s.token.field === "gy"))
      ? null
      : { severity: "error", message: "q requires a year token." },
});

format("jYYYY-[Q]q", { jy: 1404, quarter: 2 }); // "1404-Q2"
parse("jYYYY-[Q]q", "1404-Q2"); // { jy: 1404, quarter: 2 }
validate("q"); // { valid: false, errors: [{ type: "custom", severity: "error", ... }] }

unregisterToken("q");
```

## Development

Use Node.js `>=22.18.0` and `pnpm` (pinned in `package.json` via `packageManager`).

```sh
pnpm install --frozen-lockfile
pnpm run check
```

Common scripts:

| Script                   | Description                                                                |
| ------------------------ | -------------------------------------------------------------------------- |
| `pnpm run dev`           | Rebuild bundles in watch mode                                              |
| `pnpm run build`         | Build ESM, CJS, and `.d.ts`/`.d.cts` outputs into `dist/`                  |
| `pnpm run clean`         | Remove `dist/` and `coverage/`                                             |
| `pnpm run format`        | Format files with `oxfmt`                                                  |
| `pnpm run format:check`  | Check formatting with `oxfmt`                                              |
| `pnpm run lint`          | Lint with `oxlint` (type-aware + type-checking enabled)                    |
| `pnpm run lint:fix`      | Auto-fix lint issues with `oxlint`                                         |
| `pnpm run typecheck`     | Type-check library (`tsconfig.build.json`) and workspace (`tsconfig.json`) |
| `pnpm test`              | Run unit tests with Vitest                                                 |
| `pnpm run test:watch`    | Run Vitest in watch mode                                                   |
| `pnpm run test:coverage` | Run tests and enforce coverage thresholds                                  |
| `pnpm run check:package` | Validate package with `publint`, `attw`, and tarball integrity checks      |
| `pnpm run check`         | Run the full quality gate                                                  |

Git hooks are installed automatically on `pnpm install` via `simple-git-hooks` (`pre-commit` runs conflict/secret/JSON checks and `nano-staged`; `commit-msg` runs `commitlint`; `pre-push` runs `pnpm run check`).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on commits, testing, and pull requests.

## Security

See [SECURITY.md](SECURITY.md) for reporting vulnerabilities.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

Licensed under [GPL-3.0-only](LICENSE).
