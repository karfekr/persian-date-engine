import { validate } from "@karfekr/date-engine/validator";

describe("validate - fatal errors", () => {
	it("flags an empty pattern as invalid", () => {
		const result = validate("");
		expect(result.valid).toBe(false);
		expect(result.errors.some((e) => e.type === "empty-pattern")).toBe(true);
	});

	it("flags a whitespace-only pattern as invalid", () => {
		const result = validate("   ");
		expect(result.valid).toBe(false);
		expect(result.errors.some((e) => e.type === "empty-pattern")).toBe(true);
	});

	it("flags unknown tokens (typos) as invalid and names the offending text", () => {
		const result = validate("jYYYY-XXXX");
		expect(result.valid).toBe(false);

		const unknown = result.errors.find((e) => e.type === "unknown-token");
		expect(unknown).toBeDefined();
		expect(unknown?.token).toBe("XXXX");
	});

	it("reports every distinct unknown run, not just the first", () => {
		const result = validate("FOO-jYYYY-BZR");
		const unknownTokens = result.errors
			.filter((e) => e.type === "unknown-token")
			.map((e) => e.token);

		expect(unknownTokens).toEqual(["FOO", "BZR"]);
	});

	it("flags a pattern made entirely of plain letters as invalid (looks like an attempted token)", () => {
		const result = validate("static-name");
		expect(result.valid).toBe(false);
		expect(result.errors.some((e) => e.type === "unknown-token")).toBe(true);
	});
});

describe("validate - valid patterns", () => {
	it("accepts a known, unambiguous pattern with no errors", () => {
		expect(validate("jYYYY-jMM-jDD")).toEqual({ valid: true, errors: [] });
	});

	it("allows Persian and Unicode literal text alongside valid tokens", () => {
		expect(validate("تاریخ jYYYY-jMM-jDD")).toEqual({ valid: true, errors: [] });
	});
});

describe("validate - non-fatal warnings", () => {
	it("warns (but does not invalidate) adjacent numeric tokens with no separator", () => {
		const result = validate("jYYYYjMM");
		expect(result.valid).toBe(true);
		expect(result.errors.some((e) => e.type === "ambiguous-adjacent-numeric")).toBe(true);
	});

	it("does not warn when a literal separator sits between numeric tokens", () => {
		const result = validate("jYYYY-jMM");
		expect(result.errors.some((e) => e.type === "ambiguous-adjacent-numeric")).toBe(false);
	});

	it("does not warn about adjacency between a numeric token and a name token", () => {
		const result = validate("jMMMMjYYYY");
		expect(result.errors.some((e) => e.type === "ambiguous-adjacent-numeric")).toBe(false);
	});

	it("warns when two tokens target the same context field", () => {
		const result = validate("jYYYY-jYY");
		expect(result.valid).toBe(true);
		expect(result.errors.find((e) => e.type === "duplicate-field")).toBeDefined();
	});

	it("does not warn about duplicate fields for tokens targeting different fields", () => {
		const result = validate("jYYYY-jMM-jDD");
		expect(result.errors.some((e) => e.type === "duplicate-field")).toBe(false);
	});

	it("accepts dddd and warns when combined with DDDD (same dow field)", () => {
		expect(validate("dddd jYYYY-jMM-jDD")).toEqual({ valid: true, errors: [] });
		const combined = validate("DDDD-dddd");
		expect(combined.valid).toBe(true);
		expect(combined.errors.some((e) => e.type === "duplicate-field")).toBe(true);
	});
});

describe("validate - bracketed mode", () => {
	it("accepts plain literal folder paths without flagging them as unknown tokens", () => {
		expect(validate("Journal/[jYYYY]/Daily", { mode: "bracketed" })).toEqual({
			valid: true,
			errors: [],
		});
		expect(validate("Daily", { mode: "bracketed" })).toEqual({
			valid: true,
			errors: [],
		});
	});

	it("still flags unrecognized letters inside brackets as unknown tokens", () => {
		const result = validate("Journal/[XXXX]/Daily", { mode: "bracketed" });
		expect(result.valid).toBe(false);
		expect(result.errors.some((e) => e.type === "unknown-token" && e.token === "XXXX")).toBe(true);
	});
});
