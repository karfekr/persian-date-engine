import {
	clearCache,
	compile,
	format,
	FormatError,
	getCacheSize,
	GREGORIAN_MONTHS,
	JALALI_MONTHS,
	parse,
	registerToken,
	SEASONS,
	tokenize,
	unregisterToken,
	validate,
	WEEKDAYS,
} from "@karfekr/date-engine";

describe("public API surface", () => {
	it("exports all documented runtime functions, classes, and constants", () => {
		expect(typeof format).toBe("function");
		expect(typeof parse).toBe("function");
		expect(typeof validate).toBe("function");
		expect(typeof compile).toBe("function");
		expect(typeof clearCache).toBe("function");
		expect(typeof getCacheSize).toBe("function");
		expect(typeof tokenize).toBe("function");
		expect(typeof registerToken).toBe("function");
		expect(typeof unregisterToken).toBe("function");
		expect(FormatError).toBeTypeOf("function");
	});

	it("exports complete localization dictionaries for en and fa", () => {
		for (const locale of ["en", "fa"] as const) {
			expect(Object.keys(SEASONS[locale])).toHaveLength(4);
			expect(Object.keys(JALALI_MONTHS[locale])).toHaveLength(12);
			expect(Object.keys(GREGORIAN_MONTHS[locale])).toHaveLength(12);
			expect(Object.keys(WEEKDAYS[locale])).toHaveLength(7);
		}
	});
});
