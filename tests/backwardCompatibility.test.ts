import { clearCache } from "@karfekr/date-engine/compiler";
import { format } from "@karfekr/date-engine/formatter";
import { parse } from "@karfekr/date-engine/parser";

const legacyDaily = (year: number, month: number, day: number) =>
	`${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;

const legacyMonthly = (year: number, month: number) =>
	`${year}-${month.toString().padStart(2, "0")}`;

const legacySeasonal = (year: number, seasonNumber: number) => `${year}-S${seasonNumber}`;

beforeEach(() => {
	clearCache();
});

describe("backward compatibility - filename generation", () => {
	it("daily Jalali legacy format matches jYYYY-jMM-jDD", () => {
		expect(format("jYYYY-jMM-jDD", { jy: 1403, jm: 1, jd: 5 })).toBe(legacyDaily(1403, 1, 5));
		expect(format("jYYYY-jMM-jDD", { jy: 1403, jm: 12, jd: 29 })).toBe(legacyDaily(1403, 12, 29));
	});

	it("daily Gregorian legacy format matches YYYY-MM-DD", () => {
		expect(format("YYYY-MM-DD", { gy: 2026, gm: 3, gd: 9 })).toBe(legacyDaily(2026, 3, 9));
	});

	it("monthly legacy format matches jYYYY-jMM", () => {
		expect(format("jYYYY-jMM", { jy: 1403, jm: 7 })).toBe(legacyMonthly(1403, 7));
	});

	it("seasonal legacy format matches jYYYY-[S]jQ", () => {
		expect(format("jYYYY-[S]jQ", { jy: 1403, season: 3 })).toBe(legacySeasonal(1403, 3));
	});

	it("yearly legacy format matches jYYYY", () => {
		expect(format("jYYYY", { jy: 1403 })).toBe("1403");
	});
});

describe("backward compatibility - folder token substitution", () => {
	it("reproduces resolvePathTokens behavior for jYYYY", () => {
		expect(format("[Journal]/jYYYY/[Daily]", { jy: 1403 })).toBe("Journal/1403/Daily");
	});

	it("reproduces resolvePathTokens behavior for jMM/jM/jMMMM together", () => {
		expect(format("[Journal]/jYYYY/jMM-jMMMM", { jy: 1403, jm: 1 })).toBe(
			"Journal/1403/01-Farvardin",
		);
	});

	it("reproduces resolvePathTokens behavior for season tokens (jQQQQ/jQQ/jQ)", () => {
		expect(format("[Journal]/jYYYY/jQQQQ", { jy: 1403, season: 1 })).toBe("Journal/1403/Spring");
	});

	it("default settings folder patterns round-trip unchanged when literals are bracket-escaped or using bracketed mode", () => {
		const defaults: Array<[string, Record<string, number>, string]> = [
			["[Journal]/jYYYY/[Daily]", { jy: 1403 }, "Journal/1403/Daily"],
			["[Journal]/jYYYY/[Weekly]", { jy: 1403 }, "Journal/1403/Weekly"],
			["[Journal]/jYYYY/[Monthly]", { jy: 1403 }, "Journal/1403/Monthly"],
			["[Journal]/jYYYY/[Seasonal]", { jy: 1403 }, "Journal/1403/Seasonal"],
			["[Journal]/jYYYY", { jy: 1403 }, "Journal/1403"],
		];

		for (const [pattern, ctx, expected] of defaults) {
			expect(format(pattern, ctx)).toBe(expected);
		}

		expect(format("Journal/[jYYYY]/Daily", { jy: 1403 }, { mode: "bracketed" })).toBe(
			"Journal/1403/Daily",
		);
	});
});

describe("backward compatibility - filename parsing", () => {
	it("matches the old strict isDailyRegex behavior: requires exactly 4-2-2 digits", () => {
		expect(parse("jYYYY-jMM-jDD", "1403-01-05")).toEqual({ jy: 1403, jm: 1, jd: 5 });
		expect(parse("jYYYY-jMM-jDD", "1403-1-5")).toBeNull();
		expect(parse("jYYYY-jMM-jDD", "not-a-date")).toBeNull();
	});
});
