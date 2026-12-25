<div dir="ltr" align="center">

[**English**](README.md) / [**فارسی**](README.fa.md)

</div>

# @karfekr/date-engine

یک کتابخانه بدون وابستگی زمان اجرا (zero-dependency) برای TypeScript و JavaScript جهت تجزیه، اعتبارسنجی، کامپایل، قالب‌بندی و پارس کردن الگوهای تقویم شمسی (جلالی) و میلادی.

این بسته از افزونه [Persian Calendar](https://github.com/karfekr/obsidian-persian-calendar) ساخته حسین ملک‌نژاد و مشارکت‌کنندگان استخراج شده است (مشاهده [Persian Calendar #164](https://github.com/karfekr/obsidian-persian-calendar/pull/164)، منطبق با کامیت `9ee6d5d`). منطق تبدیل تقویم و تنظیمات شماره هفته همچنان بر عهده فراخواننده است.

## ویژگی‌ها

- **بدون وابستگی زمان اجرا** — قابل استفاده در Node.js، مرورگر، Electron/Obsidian، Deno و Bun.
- **خروجی دوگانه ESM و CommonJS** — شامل فایل‌های کامپایل‌شده `.js`، `.cjs`، `.d.ts` و `.d.cts` با پشتیبانی از tree-shaking (`sideEffects: false`).
- **دو حالت الگو** — حالت `standard` (متن ثابت درون `[براکت]` مشابه Moment.js، مناسب نام فایل) و حالت `bracketed` (تنها توکن‌های درون `[براکت]` ارزیابی می‌شوند، مناسب مسیر پوشه‌ها).
- **توکن‌های نام دوزبانه** — قالب‌بندی و پارس کردن نام ماه‌ها، فصل‌ها، روزهای هفته و نشانگرهای قبل‌ازظهر/بعدازظهر در دو زبان انگلیسی (`en`) و فارسی (`fa`).
- **اعتبارسنجی الگو** — شناسایی الگوی خالی، توکن ناشناخته، توکن‌های عددی مجاور مبهم، فیلدهای تکراری و قوانین اعتبارسنجی توکن‌های سفارشی.
- **کش محدود با الگوریتم LRU** — نگهداری حداکثر ۵۰۰ الگوی کامپایل‌شده بر اساس زبان، حالت و متن الگو همراه با ابطال خودکار هنگام تغییر توکن‌های سفارشی.
- **رابط ساده برای توکن‌های سفارشی** — ثبت و حذف توکن‌های سفارشی با توابع `registerToken` و `unregisterToken`.

## پیش‌نیازها

- نسخه Node.js برابر با `>=22.18.0`
- باندلرهای مدرن یا نسخه Node.js دارای پشتیبانی از `exports` (با `moduleResolution` روی `node16`، `nodenext` یا `bundler`)

## نصب

```sh
pnpm add @karfekr/date-engine
```

یا با npm:

```sh
npm install @karfekr/date-engine
```

> **توجه:** تا پیش از انتشار نخستین نسخه در npm توسط نگه‌دارندگان، می‌توانید بسته را مستقیماً از یک کامیت مشخص در GitHub نصب کنید:
>
> ```sh
> pnpm add "git+https://github.com/karfekr/persian-date-engine.git#<commit-sha>"
> ```

## شروع سریع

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

## توکن‌های پشتیبانی‌شده

| خانواده | توکن            | فیلد ورودی | نمونه خروجی (`en` / `fa`)         |
| ------- | --------------- | ---------- | --------------------------------- |
| جلالی    | `jYYYY`         | `jy`       | `1404`                            |
| جلالی    | `jYY`           | `jy`       | `04` (سال دورقمی؛ غیرقابل بازگشت) |
| جلالی    | `jMMMM`         | `jm`       | `Farvardin` / `فروردین`           |
| جلالی    | `jMMM`          | `jm`       | `Far` / `فروردین`                 |
| جلالی    | `jMM`           | `jm`       | `01`                              |
| جلالی    | `jM`            | `jm`       | `1`                               |
| جلالی    | `jDD`           | `jd`       | `05`                              |
| جلالی    | `jD`            | `jd`       | `5`                               |
| جلالی    | `jQQQQ`         | `season`   | `Spring` / `بهار`                 |
| جلالی    | `jQQ`           | `season`   | `01`                              |
| جلالی    | `jQ`            | `season`   | `1`                               |
| میلادی   | `YYYY`          | `gy`       | `2025`                            |
| میلادی   | `YY`            | `gy`       | `25` (سال دورقمی؛ غیرقابل بازگشت) |
| میلادی   | `MMMM`          | `gm`       | `March` / `مارس`                  |
| میلادی   | `MMM`           | `gm`       | `Mar` / `مارس`                    |
| میلادی   | `MM`            | `gm`       | `03`                              |
| میلادی   | `M`             | `gm`       | `3`                               |
| میلادی   | `DD`            | `gd`       | `21`                              |
| میلادی   | `D`             | `gd`       | `21`                              |
| میلادی   | `DDDD` / `dddd` | `dow`      | `Saturday` / `شنبه`               |
| هفته    | `ww`            | `week`     | `01`                              |
| هفته    | `w`             | `week`     | `1`                               |
| زمان    | `HH`            | `hour`     | `00` تا `23` (۲۴ ساعته با صفر)    |
| زمان    | `H`             | `hour`     | `0` تا `23`                       |
| زمان    | `hh`            | `hour`     | `01` تا `12` (۱۲ ساعته با صفر)    |
| زمان    | `h`             | `hour`     | `1` تا `12`                       |
| زمان    | `mm`            | `minute`   | `00` تا `59` (با صفر)             |
| زمان    | `m`             | `minute`   | `0` تا `59`                       |
| زمان    | `ss`            | `second`   | `00` تا `59` (با صفر)             |
| زمان    | `s`             | `second`   | `0` تا `59`                       |
| زمان    | `A`             | `hour`     | `AM` / `PM` (`ق.ظ` / `ب.ظ`)       |
| زمان    | `a`             | `hour`     | `am` / `pm` (`ق.ظ` / `ب.ظ`)       |

## حالت‌های الگو

- **`"standard"` (پیش‌فرض)** — تمام توکن‌های شناخته‌شده در کل رشته ارزیابی می‌شوند، به‌جز بخش‌هایی که درون `[براکت]` قرار دارند (برای مثال `"[Daily] jYYYY-jMM-jDD"` ← `"Daily 1404-01-01"`). از آنجا که توکن‌های تک‌حرفی (`H`، `h`، `m`، `s`، `A`، `a`، `M`، `D`، `w`) در هر جای بیرون از براکت تطبیق داده می‌شوند، واژه‌های ثابت انگلیسی را درون `[براکت]` قرار دهید (مثلاً `"[Journal]/jYYYY/[Daily]"`) یا از حالت `"bracketed"` استفاده کنید.
- **`"bracketed"`** — متن بیرون از `[براکت]` همیشه به‌عنوان متن ثابت در نظر گرفته می‌شود و فقط توکن‌های درون براکت ارزیابی می‌شوند (برای مثال `"Journal/[jYYYY]/Daily"` ← `"Journal/1404/Daily"`).

## مرجع API عمومی

### توابع اصلی

تمام توابع الگو یک شیء تنظیمات اختیاری با نوع قوی (`{ mode?: "standard" | "bracketed", locale?: "en" | "fa" }`) می‌پذیرند:

- `format(pattern, context, options?): string`
  الگو را با مقادیر `context` قالب‌بندی می‌کند. اگر مقدار مورد نیاز وجود نداشته باشد، متناهی نباشد یا نامعتبر باشد، خطای `FormatError` (دارای ویژگی‌های `.pattern` و `.token`) پرتاب می‌شود.
- `parse(pattern, input, options?): DateContext | null`
  رشته `input` را با یک عبارت منظم کاملاً مهارشده (anchored) بر اساس `pattern` پارس می‌کند. یک شیء جزئی `DateContext` یا در صورت عدم تطابق مقدار `null` برمی‌گرداند.
- `validate(pattern, options?): ValidationResult`
  شیء `{ valid, errors }` را برمی‌گرداند. خطاهای بحرانی شامل `"empty-pattern"`، `"unknown-token"` و خطاهای سفارشی (`"custom"`) و هشدارها شامل `"ambiguous-adjacent-numeric"`، `"duplicate-field"` یا هشدارهای سفارشی هستند.
- `compile(pattern, options?): CompiledPattern`
  الگو را توکن‌بندی و کامپایل کرده و در کش داخلی ذخیره می‌کند.
- `clearCache(): void`
  کش الگوهای کامپایل‌شده را پاک می‌کند.
- `getCacheSize(): number`
  تعداد الگوهای فعلی موجود در کش را برمی‌گرداند (حداکثر ۵۰۰ مورد با جایگزینی LRU).
- `tokenize(pattern, options?): PatternSegment[]`
  الگو را با استفاده از توکن‌های ثبت‌شده به بخش‌های متن ثابت و توکن تقسیم می‌کند.

### توکن‌های سفارشی، خطاها و دیکشنری‌ها

- `registerToken(definition: CustomTokenDefinition): void`
  یک توکن سفارشی را برای استفاده در `format`، `parse`، `validate`، `compile` و `tokenize` ثبت می‌کند و کش الگوهای مرتبط را به‌صورت خودکار باطل می‌نماید.
- `unregisterToken(token: string): boolean`
  یک توکن سفارشی ثبت‌شده را حذف می‌کند و کش الگوهای مرتبط را باطل می‌نماید. در صورت تلاش برای حذف توکن‌های داخلی، خطا پرتاب می‌شود.
- `FormatError`
  خطای پرتاب‌شده توسط `format()` هنگام نبود، نامتناهی بودن یا نامعتبر بودن مقدار مورد نیاز.
- `JALALI_MONTHS`، `GREGORIAN_MONTHS`، `SEASONS` و `WEEKDAYS`
  دیکشنری‌های فقط‌خواندنی برای زبان‌های `en` و `fa`.

### زیرمسیرهای بسته

افزون بر `@karfekr/date-engine`، زیرمسیرهای زیر برای هر دو فرمت ESM و CommonJS صادر می‌شوند:

- `@karfekr/date-engine/compiler`
- `@karfekr/date-engine/errors`
- `@karfekr/date-engine/formatter`
- `@karfekr/date-engine/names`
- `@karfekr/date-engine/parser`
- `@karfekr/date-engine/tokenizer`
- `@karfekr/date-engine/tokens`
- `@karfekr/date-engine/types` (فقط نوع‌های TypeScript)
- `@karfekr/date-engine/validator`

## توکن‌های سفارشی

برای تعریف توکن سفارشی کافی است `token`، `field`، `match` (رشته، `RegExp` یا تابعی بر اساس زبان بدون گروه گیرنده)، `format`، `parse` و در صورت نیاز `validate` یا `numeric` را مشخص کنید:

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

## توسعه

از Node.js نسخه `>=22.18.0` و `pnpm` (تعیین‌شده در فیلد `packageManager` فایل `package.json`) استفاده کنید.

```sh
pnpm install --frozen-lockfile
pnpm run check
```

اسکریپت‌های پرکاربرد:

| اسکریپت                  | توضیح                                                        |
| ------------------------ | ------------------------------------------------------------ |
| `pnpm run dev`           | ساخت مجدد خروجی‌ها در حالت watch                              |
| `pnpm run build`         | تولید خروجی‌های ESM، CJS و `.d.ts`/`.d.cts` در مسیر `dist/`   |
| `pnpm run clean`         | حذف پوشه‌های `dist/` و `coverage/`                            |
| `pnpm run format`        | قالب‌بندی فایل‌ها با `oxfmt`                                   |
| `pnpm run format:check`  | بررسی قالب‌بندی با `oxfmt`                                    |
| `pnpm run lint`          | بررسی کد با `oxlint` (شامل تحلیل نوع و type-check)           |
| `pnpm run lint:fix`      | اصلاح خودکار خطاهای قابل‌اصلاح `oxlint`                         |
| `pnpm run typecheck`     | بررسی نوع‌ها در `tsconfig.build.json` و `tsconfig.json`       |
| `pnpm test`              | اجرای تست‌های واحد با Vitest                                  |
| `pnpm run test:watch`    | اجرای Vitest در حالت watch                                   |
| `pnpm run test:coverage` | اجرای تست‌ها همراه با بررسی آستانه پوشش کد                    |
| `pnpm run check:package` | اعتبارسنجی بسته با `publint`، `attw` و بررسی محتویات tarball |
| `pnpm run check`         | اجرای کامل دروازه کیفیت پروژه                                |

هوک‌های Git به‌صورت خودکار هنگام اجرای `pnpm install` از طریق `simple-git-hooks` نصب می‌شوند (`pre-commit` بررسی تعارض merge، اسرار احتمالی، صحت JSON و `nano-staged` را اجرا می‌کند؛ `commit-msg` با `commitlint` پیام کامیت را بررسی می‌کند؛ و `pre-push` دستور `pnpm run check` را اجرا می‌کند).

## مشارکت

برای راهنمای پیام‌های کامیت، تست‌نویسی و ثبت درخواست ادغام (Pull Request)، فایل [CONTRIBUTING.md](CONTRIBUTING.md) را مطالعه کنید.

## امنیت

برای گزارش آسیب‌پذیری‌های امنیتی، فایل [SECURITY.md](SECURITY.md) را مشاهده کنید.

## تاریخچه تغییرات

تاریخچه نسخه‌ها در فایل [CHANGELOG.md](CHANGELOG.md) ثبت شده است.

## مجوز

تحت مجوز [GPL-3.0-only](LICENSE) منتشر شده است.
