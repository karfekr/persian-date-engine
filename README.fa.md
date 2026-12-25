<div dir="ltr" align="center">

[**English**](README.md) / [**فارسی**](README.fa.md)

</div>

<div dir="rtl">

# <span dir="ltr">persian-date-engine</span>

کتابخانه‌ای سبک و بدون وابستگی برای قالب‌بندی، تجزیه و اعتبارسنجی الگوهای تاریخ و زمان شمسی و میلادی در جاوااسکریپت و تایپ‌اسکریپت. تبدیل تقویم و بررسی صحت روزهای ماه بر عهده برنامه شماست.

## نحوه نصب

به <span dir="ltr">Node.js</span> نسخه <code dir="ltr">&gt;=22.18.0</code> نیاز دارد و با فرمت‌های <span dir="ltr">ESM</span> و <span dir="ltr">CommonJS</span> همراه با تعاریف <span dir="ltr">TypeScript</span> ارائه می‌شود (<code dir="ltr">sideEffects: false</code>).

</div>

<div dir="ltr">

```sh
npm install persian-date-engine
```

</div>

<div dir="rtl">

## نحوه استفاده

همه توابع الگو یک شیء تنظیمات اختیاری می‌پذیرند: <code dir="ltr">{ mode?: "standard" | "bracketed", locale?: "en" | "fa" }</code> (پیش‌فرض: <code dir="ltr">mode: "standard"</code> و <code dir="ltr">locale: "en"</code>).

- **حالت <code dir="ltr">"standard"</code> (پیش‌فرض):** توکن‌ها همه‌جا به‌جز درون <code dir="ltr">[براکت]</code> پردازش می‌شوند. واژه‌های انگلیسی ثابت را درون براکت بگذارید تا حرف‌هایی مثل <code dir="ltr">a</code>، <code dir="ltr">A</code>، <code dir="ltr">D</code>، <code dir="ltr">M</code>، <code dir="ltr">H</code>، <code dir="ltr">h</code>، <code dir="ltr">m</code>، <code dir="ltr">s</code> یا <code dir="ltr">w</code> توکن گرفته نشوند (مثلاً <code dir="ltr">"[Journal]/jYYYY/[Daily]"</code>).
- **حالت <code dir="ltr">"bracketed"</code>:** متن بیرون از <code dir="ltr">[براکت]</code> ثابت می‌ماند و فقط توکن‌های داخل براکت پردازش می‌شوند (مناسب مسیر پوشه‌ها).

</div>

<div dir="ltr">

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

</div>

<div dir="rtl">

## اعتبارسنجی الگو

پیش از ذخیره یا اجرای الگوهای ورودی کاربر، <code dir="ltr">validate()</code> را صدا بزنید. این تابع خطاها (الگوی خالی، توکن ناشناخته و خطای سفارشی) و هشدارها (توکن‌های عددی چسبیده به هم بدون جداکننده و فیلدهای تکراری) را برمی‌گرداند.

</div>

<div dir="ltr">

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

</div>

<div dir="rtl">

## توکن‌ها

</div>

<div dir="rtl" align="center">

| خانواده |                          توکن‌ها                           |             فیلد              |                                          نمونه (<span dir="ltr"><code>en</code> / <code>fa</code></span>)                                          |
| :-----: | :-------------------------------------------------------: | :---------------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------: |
|  جلالی   | <code dir="ltr">jYYYY</code>، <code dir="ltr">jYY</code>  |   <code dir="ltr">jy</code>   |                                               <code dir="ltr">1404</code>، <code dir="ltr">04</code>                                               |
|  جلالی   | <code dir="ltr">jMMMM</code>، <code dir="ltr">jMMM</code> |   <code dir="ltr">jm</code>   |                          <span dir="ltr"><code>Farvardin</code>, <code>Far</code> / <code dir="rtl">فروردین</code></span>                          |
|  جلالی   |   <code dir="ltr">jMM</code>، <code dir="ltr">jM</code>   |   <code dir="ltr">jm</code>   |                                                <code dir="ltr">01</code>، <code dir="ltr">1</code>                                                 |
|  جلالی   |   <code dir="ltr">jDD</code>، <code dir="ltr">jD</code>   |   <code dir="ltr">jd</code>   |                                                <code dir="ltr">05</code>، <code dir="ltr">5</code>                                                 |
|  جلالی   |               <code dir="ltr">jQQQQ</code>                | <code dir="ltr">season</code> |                                      <span dir="ltr"><code>Spring</code> / <code dir="rtl">بهار</code></span>                                      |
|  جلالی   |   <code dir="ltr">jQQ</code>، <code dir="ltr">jQ</code>   | <code dir="ltr">season</code> |                                                <code dir="ltr">01</code>، <code dir="ltr">1</code>                                                 |
|  میلادی  |  <code dir="ltr">YYYY</code>، <code dir="ltr">YY</code>   |   <code dir="ltr">gy</code>   |                                               <code dir="ltr">2025</code>، <code dir="ltr">25</code>                                               |
|  میلادی  |  <code dir="ltr">MMMM</code>، <code dir="ltr">MMM</code>  |   <code dir="ltr">gm</code>   |                             <span dir="ltr"><code>March</code>, <code>Mar</code> / <code dir="rtl">مارس</code></span>                              |
|  میلادی  |    <code dir="ltr">MM</code>، <code dir="ltr">M</code>    |   <code dir="ltr">gm</code>   |                                                <code dir="ltr">03</code>، <code dir="ltr">3</code>                                                 |
|  میلادی  |    <code dir="ltr">DD</code>، <code dir="ltr">D</code>    |   <code dir="ltr">gd</code>   |                                                <code dir="ltr">21</code>، <code dir="ltr">21</code>                                                |
|  میلادی  | <code dir="ltr">DDDD</code>، <code dir="ltr">dddd</code>  |  <code dir="ltr">dow</code>   |                                     <span dir="ltr"><code>Saturday</code> / <code dir="rtl">شنبه</code></span>                                     |
|  هفته   |    <code dir="ltr">ww</code>، <code dir="ltr">w</code>    |  <code dir="ltr">week</code>  |                                                <code dir="ltr">01</code>، <code dir="ltr">1</code>                                                 |
|  زمان   |    <code dir="ltr">HH</code>، <code dir="ltr">H</code>    |  <code dir="ltr">hour</code>  |                   <span dir="ltr"><code>00</code>–<code>23</code></span>، <span dir="ltr"><code>0</code>–<code>23</code></span>                    |
|  زمان   |    <code dir="ltr">hh</code>، <code dir="ltr">h</code>    |  <code dir="ltr">hour</code>  |                   <span dir="ltr"><code>01</code>–<code>12</code></span>، <span dir="ltr"><code>1</code>–<code>12</code></span>                    |
|  زمان   |    <code dir="ltr">mm</code>، <code dir="ltr">m</code>    | <code dir="ltr">minute</code> |                   <span dir="ltr"><code>00</code>–<code>59</code></span>، <span dir="ltr"><code>0</code>–<code>59</code></span>                    |
|  زمان   |    <code dir="ltr">ss</code>، <code dir="ltr">s</code>    | <code dir="ltr">second</code> |                   <span dir="ltr"><code>00</code>–<code>59</code></span>، <span dir="ltr"><code>0</code>–<code>59</code></span>                    |
|  زمان   |    <code dir="ltr">A</code>، <code dir="ltr">a</code>     |  <code dir="ltr">hour</code>  | <span dir="ltr"><code>AM</code>/<code>PM</code>, <code>am</code>/<code>pm</code> / <span dir="rtl"><code>ق.ظ</code>/<code>ب.ظ</code></span></span> |

</div>

<div dir="rtl">

- توکن‌های زمان بازه معتبر را در <code dir="ltr">format</code> و <code dir="ltr">parse</code> بررسی می‌کنند و ترکیب متناقض ساعت ۲۴ساعته با نشانگر (مثل <code dir="ltr">14:30 AM</code>) در <code dir="ltr">parse</code> مقدار <code dir="ltr">null</code> برمی‌گرداند.
- توکن‌های تاریخ محدوده تقویمی را بررسی نمی‌کنند و سال‌های دورقمی (<code dir="ltr">jYY</code>، <code dir="ltr">YY</code>) اطلاعات قرن را نگه نمی‌دارند.

## افزودن توکن سفارشی

با <code dir="ltr">registerToken()</code> می‌توانید توکن خودتان را به <code dir="ltr">format</code>، <code dir="ltr">parse</code>، <code dir="ltr">validate</code>، <code dir="ltr">compile</code> و <code dir="ltr">tokenize</code> اضافه کنید. مقدار <code dir="ltr">match</code> می‌تواند رشته، <code dir="ltr">RegExp</code> یا تابعی از جنس <code dir="ltr">(locale) =&gt; string | RegExp</code> باشد؛ فقط گروه گیرنده (<code dir="ltr">(...)</code>) نگذارید و اگر به گروه‌بندی نیاز دارید از <code dir="ltr">(?:...)</code> استفاده کنید. کش الگوهای مرتبط خودبه‌خود به‌روز می‌شود.

</div>

<div dir="ltr">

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

</div>

<div dir="rtl">

## معرفی توابع

</div>

<div dir="rtl" align="center">

|                                                                     خروجی                                                                      |                                                                        توضیح                                                                        |
| :--------------------------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------: |
|                                           <code dir="ltr">format(pattern, context, options?)</code>                                            | مقادیر <code dir="ltr">context</code> را بر اساس الگو به رشته تبدیل می‌کند؛ در نبود یا نامعتبر بودن مقدار، <code dir="ltr">FormatError</code> می‌دهد. |
|                                             <code dir="ltr">parse(pattern, input, options?)</code>                                             | کل رشته <code dir="ltr">input</code> را با الگو تطبیق می‌دهد و یک <code dir="ltr">DateContext</code> جزئی یا <code dir="ltr">null</code> برمی‌گرداند. |
|                                               <code dir="ltr">validate(pattern, options?)</code>                                               |                   شیء <code dir="ltr">{ valid, errors }</code> را برمی‌گرداند. فقط گزینه <code dir="ltr">{ mode }</code> می‌پذیرد.                    |
|                                               <code dir="ltr">compile(pattern, options?)</code>                                                |                       یک <code dir="ltr">CompiledPattern</code> کش‌شده برمی‌گرداند (حداکثر ۵۰۰ الگو؛ قدیمی‌ترین مورد حذف می‌شود).                       |
|                                               <code dir="ltr">tokenize(pattern, options?)</code>                                               |                            الگو را به بخش‌های متن ثابت و توکن می‌شکند. فقط گزینه <code dir="ltr">{ mode }</code> می‌پذیرد.                             |
|                                 <span dir="ltr"><code>clearCache()</code> / <code>getCacheSize()</code></span>                                 |                                            کش الگوهای کامپایل‌شده را پاک می‌کند یا اندازه‌اش را برمی‌گرداند.                                            |
|                                                <code dir="ltr">registerToken(definition)</code>                                                |                                                  یک توکن سفارشی را در تمام عملیات موتور ثبت می‌کند.                                                  |
|                                                 <code dir="ltr">unregisterToken(token)</code>                                                  |    یک توکن سفارشی را حذف می‌کند (<code dir="ltr">true</code> اگر حذف شود، <code dir="ltr">false</code> اگر نباشد؛ برای توکن‌های داخلی خطا می‌دهد).     |
|                                                       <code dir="ltr">FormatError</code>                                                       |                                کلاس خطا با ویژگی‌های <code dir="ltr">.pattern</code> و <code dir="ltr">.token</code>.                                 |
| <code dir="ltr">JALALI_MONTHS</code>، <code dir="ltr">GREGORIAN_MONTHS</code>، <code dir="ltr">SEASONS</code>، <code dir="ltr">WEEKDAYS</code> |                             دیکشنری‌های فقط‌خواندنی نام‌ها برای <code dir="ltr">"en"</code> و <code dir="ltr">"fa"</code>.                             |

</div>

<div dir="rtl">

زیرمسیرهای قابل ایمپورت: <code dir="ltr">persian-date-engine/compiler</code>، <code dir="ltr">/errors</code>، <code dir="ltr">/formatter</code>، <code dir="ltr">/names</code>، <code dir="ltr">/parser</code>، <code dir="ltr">/tokenizer</code>، <code dir="ltr">/tokens</code>، <code dir="ltr">/types</code> (فقط نوع‌ها) و <code dir="ltr">/validator</code>.

## مشارکت و حمایت

شما می‌توانید از ادامه‌ی توسعه‌ی این پروژه با روش‌های زیر حمایت کنید:

- مشارکت مستقیم در توسعه‌ی پروژه (تست، توکن یا مستندات)
- گزارش باگ‌ها یا پیشنهاد قابلیت‌های جدید از طریق <span dir="ltr">Issue</span> یا <span dir="ltr">Pull Request</span>
- دنبال کردن وب‌سایت و کانال تلگرام کرفکر

مجوز: [<span dir="ltr">GPL-3.0-only</span>](LICENSE)

</div>

<div dir="ltr" align="center">

[![Website](https://img.shields.io/badge/Website-karfekr.ir-orange)](https://karfekr.ir)
[![Telegram Channel](https://img.shields.io/endpoint?color=neon&label=Karfekr&style=flat-square&url=https%3A%2F%2Ftg.sumanjay.workers.dev%2Fkarfekr)](https://t.me/karfekr)

</div>
