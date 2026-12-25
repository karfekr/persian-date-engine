import { clearCache } from "@karfekr/date-engine/compiler";
import { parse } from "@karfekr/date-engine/parser";

beforeEach(() => {
	clearCache();
});

describe("parse - round trips with format", () => {
	it("parses a strict daily jalali filename back into a context", () => {
		expect(parse("jYYYY-jMM-jDD", "1403-01-05")).toEqual({ jy: 1403, jm: 1, jd: 5 });
	});

	it("parses a gregorian filename back into a context", () => {
		expect(parse("YYYY-MM-DD", "2026-03-09")).toEqual({ gy: 2026, gm: 3, gd: 9 });
	});

	it("parses a folder path fragment with a single token amongst literals", () => {
		expect(parse("[Journal]/jYYYY/[Daily]", "Journal/1403/Daily")).toEqual({ jy: 1403 });
	});

	it("parses full month names back to a month index", () => {
		expect(parse("MMMM YYYY", "January 2026")).toEqual({ gm: 1, gy: 2026 });
		expect(parse("jMMMM jYYYY", "Farvardin 1403")).toEqual({ jm: 1, jy: 1403 });
	});

	it("parses abbreviated English month names back to a month index", () => {
		expect(parse("MMM YYYY", "Sep 2026")).toEqual({ gm: 9, gy: 2026 });
	});
});

describe("parse - non-matching input", () => {
	it("returns null when the input doesn't match the pattern's shape at all", () => {
		expect(parse("jYYYY-jMM-jDD", "not-a-date")).toBeNull();
	});

	it("returns null when the input is missing required zero-padding", () => {
		expect(parse("jYYYY-jMM-jDD", "1403-1-5")).toBeNull();
	});

	it("returns null for a month name that doesn't exist in the given locale", () => {
		expect(parse("MMMM YYYY", "Farvardin 2026")).toBeNull();
	});

	it("returns null for trailing or leading extra characters (pattern is fully anchored)", () => {
		expect(parse("jYYYY", "1403x")).toBeNull();
		expect(parse("jYYYY", "x1403")).toBeNull();
	});

	it("returns null for an empty string against a non-empty pattern", () => {
		expect(parse("jYYYY", "")).toBeNull();
	});
});

describe("parse - partial contexts", () => {
	it("only populates fields the pattern actually references", () => {
		const result = parse("jYYYY", "1403");
		expect(result).toEqual({ jy: 1403 });
		expect(result).not.toHaveProperty("jm");
		expect(result).not.toHaveProperty("jd");
	});

	it("an empty pattern matches only an empty string and returns an empty context", () => {
		expect(parse("", "")).toEqual({});
		expect(parse("", "anything")).toBeNull();
	});
});

describe("parse - Persian (fa) locale and Unicode literals", () => {
	it("parses Persian month, season, and weekday names when locale is fa", () => {
		expect(parse("jMMMM jYYYY", "فروردین 1404", { locale: "fa" })).toEqual({
			jm: 1,
			jy: 1404,
		});
		expect(parse("MMMM YYYY", "ژانویه 2026", { locale: "fa" })).toEqual({
			gm: 1,
			gy: 2026,
		});
		expect(parse("jQQQQ jYYYY", "پاییز 1404", { locale: "fa" })).toEqual({
			season: 3,
			jy: 1404,
		});
		expect(parse("DDDD jYYYY-jMM-jDD", "سه‌شنبه 1404-01-05", { locale: "fa" })).toEqual({
			dow: 4,
			jy: 1404,
			jm: 1,
			jd: 5,
		});
		expect(parse("dddd jYYYY-jMM-jDD", "سه‌شنبه 1404-01-05", { locale: "fa" })).toEqual({
			dow: 4,
			jy: 1404,
			jm: 1,
			jd: 5,
		});
		expect(parse("dddd YYYY-MM-DD", "Tuesday 2026-03-24", { locale: "en" })).toEqual({
			dow: 4,
			gy: 2026,
			gm: 3,
			gd: 24,
		});
	});

	it("returns null when input locale does not match the specified locale", () => {
		expect(parse("jMMMM jYYYY", "Farvardin 1404", { locale: "fa" })).toBeNull();
		expect(parse("jMMMM jYYYY", "فروردین 1404", { locale: "en" })).toBeNull();
	});

	it("preserves and matches Persian literal text", () => {
		expect(parse("تاریخ jYYYY-jMM-jDD", "تاریخ 1404-01-05")).toEqual({
			jy: 1404,
			jm: 1,
			jd: 5,
		});
	});
});
