import { clearCache } from "@karfekr/date-engine/compiler";
import { FormatError } from "@karfekr/date-engine/errors";
import { format } from "@karfekr/date-engine/formatter";
import { parse } from "@karfekr/date-engine/parser";
import { validate } from "@karfekr/date-engine/validator";

beforeEach(() => {
	clearCache();
});

describe("time tokens - formatting", () => {
	it("formats 24-hour time with and without zero-padding", () => {
		expect(format("H:m:s", { hour: 0, minute: 0, second: 0 })).toBe("0:0:0");
		expect(format("HH:mm:ss", { hour: 0, minute: 5, second: 9 })).toBe("00:05:09");
		expect(format("H:m:s", { hour: 9, minute: 5, second: 3 })).toBe("9:5:3");
		expect(format("HH:mm:ss", { hour: 23, minute: 59, second: 59 })).toBe("23:59:59");
	});

	it("formats 12-hour time across midnight, morning, noon, and evening", () => {
		const cases: Array<[number, string, string, string, string]> = [
			[0, "12", "12", "AM", "am"],
			[1, "1", "01", "AM", "am"],
			[11, "11", "11", "AM", "am"],
			[12, "12", "12", "PM", "pm"],
			[13, "1", "01", "PM", "pm"],
			[23, "11", "11", "PM", "pm"],
		];

		for (const [hour, h, hh, A, a] of cases) {
			expect(format("h", { hour })).toBe(h);
			expect(format("hh", { hour })).toBe(hh);
			expect(format("A", { hour })).toBe(A);
			expect(format("a", { hour })).toBe(a);
		}
	});

	it("formats Persian meridiem markers when locale is fa", () => {
		expect(format("h:mm A", { hour: 0, minute: 15 }, { locale: "fa" })).toBe("12:15 ق.ظ");
		expect(format("hh:mm a", { hour: 15, minute: 5 }, { locale: "fa" })).toBe("03:05 ب.ظ");
	});

	it("truncates fractional time values within range", () => {
		expect(format("HH:mm:ss", { hour: 9.9, minute: 59.8, second: 0.7 })).toBe("09:59:00");
	});

	it("throws FormatError for out-of-range time values", () => {
		const invalidCases: Array<[string, Record<string, number>]> = [
			["H", { hour: -1 }],
			["HH", { hour: 24 }],
			["h", { hour: -1 }],
			["hh", { hour: 24 }],
			["A", { hour: -1 }],
			["a", { hour: 24 }],
			["m", { minute: -1 }],
			["mm", { minute: 60 }],
			["s", { second: -1 }],
			["ss", { second: 60 }],
		];

		for (const [pattern, ctx] of invalidCases) {
			expect(
				() => format(pattern, ctx),
				`expected ${pattern} to reject ${JSON.stringify(ctx)}`,
			).toThrow(FormatError);
		}
	});
});

describe("time tokens - parsing", () => {
	it("parses 24-hour padded and unpadded times", () => {
		expect(parse("HH:mm:ss", "00:05:09")).toEqual({ hour: 0, minute: 5, second: 9 });
		expect(parse("HH:mm:ss", "23:59:59")).toEqual({ hour: 23, minute: 59, second: 59 });
		expect(parse("H:m:s", "9:5:3")).toEqual({ hour: 9, minute: 5, second: 3 });
		expect(parse("HH:mm:ss", "9:5:3")).toBeNull();
	});

	it("parses 12-hour times with AM/PM in either order", () => {
		expect(parse("h:mm A", "12:00 AM")).toEqual({ hour: 0, minute: 0 });
		expect(parse("h:mm A", "12:30 PM")).toEqual({ hour: 12, minute: 30 });
		expect(parse("hh:mm:ss a", "01:05:09 am")).toEqual({ hour: 1, minute: 5, second: 9 });
		expect(parse("hh:mm:ss a", "11:59:59 pm")).toEqual({ hour: 23, minute: 59, second: 59 });
		expect(parse("A h:mm", "PM 3:45")).toEqual({ hour: 15, minute: 45 });
	});

	it("parses Persian meridiem markers when locale is fa", () => {
		expect(parse("h:mm A", "12:15 ق.ظ", { locale: "fa" })).toEqual({ hour: 0, minute: 15 });
		expect(parse("hh:mm a", "03:05 ب.ظ", { locale: "fa" })).toEqual({ hour: 15, minute: 5 });
		expect(parse("h:mm A", "3:05 PM", { locale: "fa" })).toBeNull();
	});

	it("parses 12-hour tokens without meridiem as raw 1..12 values", () => {
		expect(parse("h:mm", "9:30")).toEqual({ hour: 9, minute: 30 });
		expect(parse("hh:mm", "12:00")).toEqual({ hour: 12, minute: 0 });
		expect(parse("A", "PM")).toEqual({});
	});

	it("enforces consistency when 24-hour tokens are paired with AM/PM", () => {
		expect(parse("HH:mm A", "00:30 AM")).toEqual({ hour: 0, minute: 30 });
		expect(parse("HH:mm A", "14:30 PM")).toEqual({ hour: 14, minute: 30 });
		expect(parse("HH:mm A", "14:30 AM")).toBeNull();
		expect(parse("HH:mm A", "09:30 PM")).toBeNull();
		expect(parse("HH:mm A", "12:00 AM")).toBeNull();
	});

	it("rejects out-of-range time values when parsing", () => {
		expect(parse("H", "24")).toBeNull();
		expect(parse("HH", "24")).toBeNull();
		expect(parse("h", "0")).toBeNull();
		expect(parse("h", "13")).toBeNull();
		expect(parse("hh", "00")).toBeNull();
		expect(parse("hh", "13")).toBeNull();
		expect(parse("m", "60")).toBeNull();
		expect(parse("mm", "60")).toBeNull();
		expect(parse("s", "60")).toBeNull();
		expect(parse("ss", "60")).toBeNull();
	});

	it("round-trips combined Jalali date and time patterns", () => {
		const pattern = "jYYYY-jMM-jDD HH:mm:ss";
		const ctx = { jy: 1404, jm: 1, jd: 15, hour: 18, minute: 4, second: 30 };
		const formatted = format(pattern, ctx);
		expect(formatted).toBe("1404-01-15 18:04:30");
		expect(parse(pattern, formatted)).toEqual(ctx);
	});
});

describe("time tokens - validation", () => {
	it("accepts valid 24-hour and 12-hour patterns without false warnings", () => {
		expect(validate("HH:mm:ss")).toEqual({ valid: true, errors: [] });
		expect(validate("H:m:s")).toEqual({ valid: true, errors: [] });
		expect(validate("hh:mm:ss A")).toEqual({ valid: true, errors: [] });
		expect(validate("h:mm a")).toEqual({ valid: true, errors: [] });
		expect(validate("jYYYY-jMM-jDD HH:mm:ss")).toEqual({ valid: true, errors: [] });
	});

	it("warns on ambiguous adjacent numeric time tokens", () => {
		const result = validate("HHmm");
		expect(result.valid).toBe(true);
		expect(result.errors.some((e) => e.type === "ambiguous-adjacent-numeric")).toBe(true);
	});

	it("warns on duplicate hour, minute, second, or meridiem tokens", () => {
		for (const pattern of ["HH-H", "HH-h", "m-mm", "s-ss", "A a"]) {
			const result = validate(pattern);
			expect(result.valid).toBe(true);
			expect(
				result.errors.some((e) => e.type === "duplicate-field"),
				`expected duplicate-field warning for "${pattern}"`,
			).toBe(true);
		}
	});
});
