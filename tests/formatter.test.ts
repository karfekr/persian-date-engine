import { clearCache } from "@karfekr/date-engine/compiler";
import { FormatError } from "@karfekr/date-engine/errors";
import { format } from "@karfekr/date-engine/formatter";

beforeEach(() => {
	clearCache();
});

describe("format - numeric tokens", () => {
	it("zero-pads YYYY/MM/DD", () => {
		expect(format("YYYY-MM-DD", { gy: 2026, gm: 3, gd: 9 })).toBe("2026-03-09");
	});

	it("zero-pads jYYYY/jMM/jDD", () => {
		expect(format("jYYYY-jMM-jDD", { jy: 1403, jm: 1, jd: 5 })).toBe("1403-01-05");
	});

	it("does not pad unpadded M/D tokens", () => {
		expect(format("jM-jD", { jm: 3, jd: 9 })).toBe("3-9");
		expect(format("jQ", { season: 2 })).toBe("2");
	});

	it("renders YY as the last two digits of the year", () => {
		expect(format("YY", { gy: 2026 })).toBe("26");
		expect(format("jYY", { jy: 1403 })).toBe("03");
	});

	it("truncates fractional values before formatting", () => {
		expect(format("MM", { gm: 3.9 })).toBe("03");
	});
});

describe("format - name tokens", () => {
	it("renders full Gregorian month names in English", () => {
		expect(format("MMMM", { gm: 1 })).toBe("January");
		expect(format("MMMM", { gm: 12 })).toBe("December");
	});

	it("renders full Jalali month names in English by default and in Persian when locale is fa", () => {
		expect(format("jMMMM", { jm: 1 })).toBe("Farvardin");
		expect(format("jMMMM", { jm: 1 }, { locale: "fa" })).toBe("فروردین");
		expect(format("jMMM", { jm: 1 }, { locale: "en" })).toBe("Far");
		expect(format("jMMM", { jm: 1 }, { locale: "fa" })).toBe("فروردین");
	});

	it("renders Gregorian month, season, and weekday names in both locales", () => {
		expect(format("MMMM", { gm: 1 }, { locale: "fa" })).toBe("ژانویه");
		expect(format("jQQQQ", { season: 2 }, { locale: "fa" })).toBe("تابستان");
		expect(format("DDDD", { dow: 1 }, { locale: "en" })).toBe("Saturday");
		expect(format("DDDD", { dow: 1 }, { locale: "fa" })).toBe("شنبه");
		expect(format("dddd", { dow: 1 }, { locale: "en" })).toBe("Saturday");
		expect(format("dddd", { dow: 1 }, { locale: "fa" })).toBe("شنبه");
		for (let dow = 1; dow <= 7; dow += 1) {
			expect(format("dddd", { dow }, { locale: "en" })).toBe(
				format("DDDD", { dow }, { locale: "en" }),
			);
			expect(format("dddd", { dow }, { locale: "fa" })).toBe(
				format("DDDD", { dow }, { locale: "fa" }),
			);
		}
	});

	it("renders abbreviated English month names", () => {
		expect(format("MMM", { gm: 1 })).toBe("Jan");
		expect(format("MMM", { gm: 9 })).toBe("Sep");
	});

	it("renders season names by locale", () => {
		expect(format("jQQQQ", { season: 1 })).toBe("Spring");
	});

	it("defaults to English locale when none is given", () => {
		expect(format("MMMM", { gm: 6 })).toBe("June");
	});
});

describe("format - literals and mixed patterns", () => {
	it("preserves literal text and separators verbatim", () => {
		expect(format("[Journal]/jYYYY/[Daily]", { jy: 1403 })).toBe("Journal/1403/Daily");
	});

	it("preserves Persian and Unicode literals", () => {
		expect(format("تاریخ jYYYY-jMM-jDD", { jy: 1404, jm: 1, jd: 5 })).toBe("تاریخ 1404-01-05");
	});

	it("returns an empty string for an empty pattern", () => {
		expect(format("", {})).toBe("");
	});

	it("returns pure literal text unchanged when the pattern has no tokens", () => {
		expect(format("no-token-XYZ", { jy: 1403 })).toBe("no-token-XYZ");
		expect(format("[no-tokens-here]", { jy: 1403 })).toBe("no-tokens-here");
	});
});

describe("format - missing context", () => {
	it("throws FormatError when a required field is absent", () => {
		expect(() => format("jYYYY-jMM-jDD", { jy: 1403, jm: 1 })).toThrow(FormatError);
	});

	it("throws FormatError for non-finite numeric values", () => {
		expect(() => format("jYYYY", { jy: Number.NaN })).toThrow(FormatError);
		expect(() => format("jYYYY", { jy: Number.POSITIVE_INFINITY })).toThrow(FormatError);
		expect(() => format("jYYYY", { jy: Number.NEGATIVE_INFINITY })).toThrow(FormatError);
	});

	it("throws FormatError for out-of-range name token values", () => {
		expect(() => format("jMMMM", { jm: 13 })).toThrow(FormatError);
		expect(() => format("jMMMM", {})).toThrow(FormatError);
	});

	it("error carries the offending pattern and token for UI/debugging", () => {
		expect(() => format("jYYYY-jDD", { jy: 1403 })).toThrow(
			expect.objectContaining({
				name: "FormatError",
				pattern: "jYYYY-jDD",
				token: "jDD",
			}),
		);
	});

	it("does not throw for fields the pattern never references", () => {
		expect(() => format("jYYYY", { jy: 1403, jm: 99, jd: 99 })).not.toThrow();
	});
});
