import { clearCache, compile, getCacheSize } from "@karfekr/date-engine/compiler";
import { FormatError } from "@karfekr/date-engine/errors";
import { format } from "@karfekr/date-engine/formatter";
import { parse } from "@karfekr/date-engine/parser";
import { tokenize } from "@karfekr/date-engine/tokenizer";
import { validate } from "@karfekr/date-engine/validator";
import { createNameToken, createNumericToken } from "../src/tokens/tokenFactories";

beforeEach(() => {
	clearCache();
});

describe("edge cases - lossy 2-digit year (YY/jYY)", () => {
	it("format is lossy: only the last two digits survive", () => {
		expect(format("YY", { gy: 2026 })).toBe("26");
		expect(format("YY", { gy: 1926 })).toBe("26");
	});

	it("parse returns the raw two-digit number, not a reconstructed full year", () => {
		expect(parse("YY", "26")).toEqual({ gy: 26 });
	});
});

describe("edge cases - ambiguous adjacent unpadded tokens", () => {
	it("validator flags this shape as ambiguous", () => {
		expect(validate("jMjD").errors.some((e) => e.type === "ambiguous-adjacent-numeric")).toBe(true);
	});

	it("parsing an ambiguous pattern still returns a deterministic (not necessarily 'intended') result", () => {
		expect(parse("jMjD", "39")).toEqual({ jm: 3, jd: 9 });
		expect(parse("jMjD", "312")).toEqual({ jm: 31, jd: 2 });
	});

	it("adding a literal separator removes the ambiguity entirely", () => {
		expect(validate("jM-jD").errors.some((e) => e.type === "ambiguous-adjacent-numeric")).toBe(
			false,
		);
		expect(parse("jM-jD", "3-9")).toEqual({ jm: 3, jd: 9 });
		expect(parse("jM-jD", "31-2")).toEqual({ jm: 31, jd: 2 });
	});
});

describe("edge cases - regex-special characters in literals", () => {
	it("literal text containing regex metacharacters is matched literally, not as regex", () => {
		expect(format("jYYYY (jMM)", { jy: 1403, jm: 1 })).toBe("1403 (01)");
		expect(parse("jYYYY (jMM)", "1403 (01)")).toEqual({ jy: 1403, jm: 1 });
		expect(parse("jYYYY (jMM)", "1403 01")).toBeNull();
	});

	it("bracket-escaped literals containing regex metacharacters are also matched literally", () => {
		expect(format("jYYYY[.]jMM", { jy: 1403, jm: 1 })).toBe("1403.01");
		expect(parse("jYYYY[.]jMM", "1403.01")).toEqual({ jy: 1403, jm: 1 });
		expect(parse("jYYYY[.]jMM", "1403x01")).toBeNull();
	});
});

describe("edge cases - compiled pattern caching", () => {
	it("returns the same compiled object for repeated calls with the same pattern+locale", () => {
		const a = compile("jYYYY-jMM-jDD");
		const b = compile("jYYYY-jMM-jDD");
		expect(a).toBe(b);
	});

	it("cache can be cleared", () => {
		compile("jYYYY");
		expect(getCacheSize()).toBeGreaterThan(0);

		clearCache();
		expect(getCacheSize()).toBe(0);
	});

	it("keeps cache entries isolated across locales", () => {
		const en = compile("jMMMM", { mode: "standard", locale: "en" });
		const fa = compile("jMMMM", { mode: "standard", locale: "fa" });
		expect(en).not.toBe(fa);
		expect(en.locale).toBe("en");
		expect(fa.locale).toBe("fa");
	});

	it("evicts oldest entries once cache capacity is exceeded", () => {
		for (let i = 0; i < 505; i += 1) {
			compile(`p-${i}-jYYYY`);
		}
		expect(getCacheSize()).toBe(500);
	});
});

describe("edge cases - token factories defensive checks", () => {
	it("createNumericToken handles negative encoded years, empty strings, and non-finite encodes", () => {
		expect(format("YY", { gy: -1 })).toBe("99");

		const numeric = createNumericToken({
			token: "X",
			family: "between",
			field: "week",
			digits: 2,
			pad: true,
			encode: (v) => (v === 0 ? Number.POSITIVE_INFINITY : v),
		});

		expect(numeric.format({ week: 0 })).toBeNull();
		expect(numeric.parseValue("")).toBeNull();
		expect(numeric.parseValue("   ")).toBeNull();
		expect(numeric.parseValue("not-a-number")).toBeNull();
	});

	it("createNameToken guards against prototype keys and unknown labels", () => {
		const nameToken = createNameToken({
			token: "TEST",
			family: "between",
			field: "season",
			namesByLocale: {
				en: { 1: "One" },
				fa: { 1: "یک" },
			},
		});

		expect(nameToken.parseValue("toString", "en")).toBeNull();
		expect(nameToken.parseValue("Unknown", "en")).toBeNull();
		expect(nameToken.format({ season: 2 }, "en")).toBeNull();
	});
});

describe("edge cases - out-of-range values", () => {
	it("formatting does not validate calendar correctness (e.g. month 13) - that's the caller's job", () => {
		expect(format("jMM", { jm: 13 })).toBe("13");
	});

	it("parsing does not reject out-of-range numeric values either", () => {
		expect(parse("jMM", "13")).toEqual({ jm: 13 });
	});
});

describe("edge cases - single-letter tokens colliding with plain English words", () => {
	it("an unescaped word containing token letters is misparsed as those tokens", () => {
		const segments = tokenize("Daily");
		expect(segmentSummaryFor(segments)).toEqual([
			{ token: "D" },
			{ token: "a" },
			{ literal: "ily" },
		]);
	});

	it("this then makes formatting fail, because the pattern now silently requires a 'gd' value", () => {
		expect(() => format("Journal/jYYYY/Daily", { jy: 1403 })).toThrow(FormatError);
	});

	it("wrapping the literal word in [brackets] fixes it, exactly as it does in moment.js-style formatters", () => {
		expect(format("[Journal]/jYYYY/[Daily]", { jy: 1403 })).toBe("Journal/1403/Daily");
	});

	it("also affects 'Monthly' (M) and 'Seasonal' (a), unless escaped in brackets or bracketed mode", () => {
		expect(() => format("Monthly", { jy: 1403 })).toThrow(FormatError);
		expect(() => format("Seasonal", {})).toThrow(FormatError);
		expect(format("[Seasonal]", {})).toBe("Seasonal");
		expect(format("Seasonal", {}, { mode: "bracketed" })).toBe("Seasonal");
	});
});

describe("edge cases - bracketed mode cache isolation and behavior", () => {
	it("keeps standard and bracketed compiled cache entries isolated for the same pattern", () => {
		const std = compile("Daily", { mode: "standard" });
		const brk = compile("Daily", { mode: "bracketed" });
		expect(std).not.toBe(brk);
		expect(format("Daily", { gd: 9, hour: 9 }, { mode: "standard" })).toBe("9amily");
		expect(format("Daily", { gd: 9, hour: 9 }, { mode: "bracketed" })).toBe("Daily");
		expect(format("[D]aily", { gd: 9, hour: 9 }, { mode: "standard" })).toBe("Damily");
		expect(format("[D]aily", { gd: 9, hour: 9 }, { mode: "bracketed" })).toBe("9aily");
	});

	it("formats and parses bracketed paths round-trip", () => {
		const pattern = "Journal/[jYYYY]/Daily";
		const formatted = format(pattern, { jy: 1404 }, { mode: "bracketed" });
		expect(formatted).toBe("Journal/1404/Daily");
		expect(parse(pattern, formatted, { mode: "bracketed" })).toEqual({ jy: 1404 });
	});
});

function segmentSummaryFor(segments: ReturnType<typeof tokenize>) {
	return segments.map((s) =>
		s.type === "literal" ? { literal: s.value } : { token: s.token.token },
	);
}
