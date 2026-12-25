<div dir="ltr" align="center">

[**English**](README.md) / [**فارسی**](README.fa.md)

</div>

# persian-date-engine

A lightweight, zero-dependency library for formatting, parsing, and validating Jalali (Persian) and Gregorian date and time patterns in JavaScript and TypeScript. Calendar conversion and calendar date validation belong to your application.

## Installation

Requires Node.js `>=22.18.0`. Ships both ESM and CommonJS with TypeScript definitions (`sideEffects: false`).

```sh
npm install persian-date-engine
```

## Usage

All pattern functions accept an optional options object: `{ mode?: "standard" | "bracketed", locale?: "en" | "fa" }` (defaults: `mode: "standard"`, `locale: "en"`).

- **`"standard"` mode (default):** Evaluates tokens everywhere except inside `[brackets]`. Wrap literal English words in brackets so letters like `a`, `A`, `D`, `M`, `H`, `h`, `m`, `s`, or `w` are not matched as tokens (e.g., `"[Journal]/jYYYY/[Daily]"`).
- **`"bracketed"` mode:** Keeps text outside `[brackets]` literal and evaluates tokens only inside brackets (useful for folder paths).

```ts
import { format, parse } from "persian-date-engine";

const nowruz = { jy: 1404, jm: 1, jd: 1, hour: 15, minute: 30 };

format("jYYYY-jMM-jDD hh:mm A", nowruz); // "1404-01-01 03:30 PM"
format("jMMMM jYYYY", nowruz, { locale: "fa" }); // "فروردین 1404"
format("Journal/[jYYYY]/Daily", nowruz, { mode: "bracketed" }); // "Journal/1404/Daily"

parse("jYYYY-jMM-jDD", "1404-01-01"); // { jy: 1404, jm: 1, jd: 1 }
parse("jMMMM jYYYY", "فروردین 1404", { locale: "fa" }); // { jm: 1, jy: 1404 }
parse("h:mm A", "3:30 PM"); // { hour: 15, minute: 30 }
parse("h:mm A", "3:30 ب.ظ", { locale: "fa" }); // { hour: 15, minute: 30 }
```

## Validate a pattern

Call `validate()` before saving or running user-defined patterns. It reports errors (empty pattern, unknown tokens, and custom errors) and warnings (adjacent numeric tokens without a separator and duplicate fields).

```ts
import { validate } from "persian-date-engine";

validate("jYYYY-jMM-jDD");
// { valid: true, errors: [] }

validate("jYYYYjMM");
// { valid: true, errors: [{ type: "ambiguous-adjacent-numeric", severity: "warning", ... }] }

validate("jYYYY-XXXX");
// { valid: false, errors: [{ type: "unknown-token", severity: "error", token: "XXXX", ... }] }

validate("Journal/[jYYYY]/Daily", { mode: "bracketed" });
// { valid: true, errors: [] }
```

## Tokens

<div align="center">

|  Family   |     Tokens      |  Field   |                              Example (`en` / `fa`)                              |
| :-------: | :-------------: | :------: | :-----------------------------------------------------------------------------: |
|  Jalali   | `jYYYY`, `jYY`  |   `jy`   |                                  `1404`, `04`                                   |
|  Jalali   | `jMMMM`, `jMMM` |   `jm`   |              `Farvardin`, `Far` / <span dir="rtl">`فروردین`</span>              |
|  Jalali   |   `jMM`, `jM`   |   `jm`   |                                    `01`, `1`                                    |
|  Jalali   |   `jDD`, `jD`   |   `jd`   |                                    `05`, `5`                                    |
|  Jalali   |     `jQQQQ`     | `season` |                    `Spring` / <span dir="rtl">`بهار`</span>                     |
|  Jalali   |   `jQQ`, `jQ`   | `season` |                                    `01`, `1`                                    |
| Gregorian |  `YYYY`, `YY`   |   `gy`   |                                  `2025`, `25`                                   |
| Gregorian |  `MMMM`, `MMM`  |   `gm`   |                 `March`, `Mar` / <span dir="rtl">`مارس`</span>                  |
| Gregorian |    `MM`, `M`    |   `gm`   |                                    `03`, `3`                                    |
| Gregorian |    `DD`, `D`    |   `gd`   |                                   `21`, `21`                                    |
| Gregorian | `DDDD`, `dddd`  |  `dow`   |                   `Saturday` / <span dir="rtl">`شنبه`</span>                    |
|   Week    |    `ww`, `w`    |  `week`  |                                    `01`, `1`                                    |
|   Time    |    `HH`, `H`    |  `hour`  |                               `00`–`23`, `0`–`23`                               |
|   Time    |    `hh`, `h`    |  `hour`  |                               `01`–`12`, `1`–`12`                               |
|   Time    |    `mm`, `m`    | `minute` |                               `00`–`59`, `0`–`59`                               |
|   Time    |    `ss`, `s`    | `second` |                               `00`–`59`, `0`–`59`                               |
|   Time    |    `A`, `a`     |  `hour`  | `AM`/`PM`, `am`/`pm` / <span dir="rtl"><code>ق.ظ</code>/<code>ب.ظ</code></span> |

</div>

- Time tokens enforce valid numeric ranges on both `format` and `parse`; pairing a 24-hour token with a contradicting meridiem (e.g., `14:30 AM`) returns `null` from `parse`.
- Date tokens do not check calendar bounds, and two-digit years (`jYY`, `YY`) drop century information.

## Add custom tokens

Use `registerToken()` to add a token to `format`, `parse`, `validate`, `compile`, and `tokenize`. Pass `match` as a string, `RegExp`, or `(locale) => string | RegExp`; avoid capturing groups (`(...)`) and use non-capturing groups (`(?:...)`) instead. Affected cached patterns invalidate automatically.

```ts
import { format, parse, registerToken, unregisterToken, validate } from "persian-date-engine";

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
validate("q").valid; // false

unregisterToken("q");
```

## API

<div align="center">

|                           Export                           |                                          Description                                           |
| :--------------------------------------------------------: | :--------------------------------------------------------------------------------------------: |
|            `format(pattern, context, options?)`            | Formats `context` using the pattern; throws `FormatError` when a value is missing or invalid.  |
|             `parse(pattern, input, options?)`              | Matches the entire `input` against the pattern and returns a partial `DateContext`, or `null`. |
|               `validate(pattern, options?)`                |                     Returns `{ valid, errors }`. Accepts `{ mode }` only.                      |
|                `compile(pattern, options?)`                |       Returns a cached `CompiledPattern` (max 500 patterns; oldest entry evicted first).       |
|               `tokenize(pattern, options?)`                |          Splits the pattern into literal and token segments. Accepts `{ mode }` only.          |
|             `clearCache()` / `getCacheSize()`              |                 Clears the compiled pattern cache or returns its current size.                 |
|                `registerToken(definition)`                 |                    Registers a custom token across every engine operation.                     |
|                  `unregisterToken(token)`                  |   Removes a custom token (`true` if removed, `false` if absent; throws for built-in tokens).   |
|                       `FormatError`                        |                      Error class with `.pattern` and `.token` properties.                      |
| `JALALI_MONTHS`, `GREGORIAN_MONTHS`, `SEASONS`, `WEEKDAYS` |                       Read-only name dictionaries for `"en"` and `"fa"`.                       |

</div>

Subpath imports: `persian-date-engine/compiler`, `/errors`, `/formatter`, `/names`, `/parser`, `/tokenizer`, `/tokens`, `/types` (types only), and `/validator`.

## Contributing and Support

You can support ongoing development of this project in the following ways:

- Contribute directly (tests, tokens, or docs)
- Report bugs or suggest new features via Issues or Pull Requests
- Follow the Karfekr website and Telegram channel

License: [GPL-3.0-only](LICENSE)

<div dir="ltr" align="center">

[![Website](https://img.shields.io/badge/Website-karfekr.ir-orange)](https://karfekr.ir)
[![Telegram Channel](https://img.shields.io/endpoint?color=neon&label=Karfekr&style=flat-square&url=https%3A%2F%2Ftg.sumanjay.workers.dev%2Fkarfekr)](https://t.me/karfekr)

</div>
