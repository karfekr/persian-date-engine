import {
	clearCache,
	compile,
	format,
	FormatError,
	getCacheSize,
	parse,
	registerToken,
	tokenize,
	unregisterToken,
	validate,
} from "@karfekr/date-engine";

beforeEach(() => {
	clearCache();
});

afterEach(() => {
	for (const token of ["Q", "q", "QL", "QV", "QB", "QZ", "QW"]) {
		unregisterToken(token);
	}
	clearCache();
});

describe("custom tokens - registration and full engine integration", () => {
	it("registers a custom token that works across format, parse, validate, compile, and tokenize", () => {
		registerToken({
			token: "q",
			field: "quarter",
			match: /[1-4]/,
			numeric: true,
			format: (ctx) =>
				ctx.quarter !== undefined && ctx.quarter >= 1 && ctx.quarter <= 4
					? String(ctx.quarter)
					: null,
			parse: (raw) => {
				const num = Number(raw);
				return num >= 1 && num <= 4 ? num : null;
			},
		});

		expect(format("jYYYY-[Q]q", { jy: 1404, quarter: 2 })).toBe("1404-Q2");
		expect(() => format("jYYYY-[Q]q", { jy: 1404, quarter: 5 })).toThrow(FormatError);
		expect(parse("jYYYY-[Q]q", "1404-Q2")).toEqual({ jy: 1404, quarter: 2 });
		expect(parse("jYYYY-[Q]q", "1404-Q5")).toBeNull();
		expect(validate("jYYYY-[Q]q")).toEqual({ valid: true, errors: [] });
		expect(validate("jYYYYq").errors.some((e) => e.type === "ambiguous-adjacent-numeric")).toBe(
			true,
		);
		expect(validate("q-q").errors.some((e) => e.type === "duplicate-field")).toBe(true);
		expect(compile("jYYYY-[Q]q").fields).toEqual(["jy", "quarter"]);
		expect(
			tokenize("jYYYY-[Q]q").map((s) => (s.type === "literal" ? s.value : s.token.token)),
		).toEqual(["jYYYY", "-", "Q", "q"]);
	});

	it("supports locale-specific match functions and string patterns", () => {
		registerToken({
			token: "QL",
			field: "quarter",
			match: (locale) => (locale === "fa" ? "ف[1-4]" : "Q[1-4]"),
			format: (ctx, locale) =>
				ctx.quarter !== undefined ? `${locale === "fa" ? "ف" : "Q"}${ctx.quarter}` : null,
			parse: (raw) => {
				const num = Number(raw.slice(1));
				return num >= 1 && num <= 4 ? num : null;
			},
		});

		expect(format("jYYYY QL", { jy: 1404, quarter: 3 }, { locale: "en" })).toBe("1404 Q3");
		expect(format("jYYYY QL", { jy: 1404, quarter: 3 }, { locale: "fa" })).toBe("1404 ف3");
		expect(parse("jYYYY QL", "1404 Q3", { locale: "en" })).toEqual({ jy: 1404, quarter: 3 });
		expect(parse("jYYYY QL", "1404 ف3", { locale: "fa" })).toEqual({ jy: 1404, quarter: 3 });
		expect(parse("jYYYY QL", "1404 Q3", { locale: "fa" })).toBeNull();
	});

	it("executes custom validation hooks returning single issues or arrays", () => {
		registerToken({
			token: "QV",
			field: "quarter",
			match: "[1-4]",
			format: (ctx) => (ctx.quarter !== undefined ? String(ctx.quarter) : null),
			parse: (raw) => Number(raw),
			validate: ({ mode, segments }) => {
				const hasYear = segments.some(
					(s) => s.type === "token" && (s.token.field === "jy" || s.token.field === "gy"),
				);
				if (!hasYear) {
					return { severity: "error", message: "QV requires a year token." };
				}
				if (mode === "bracketed") {
					return [
						{
							severity: "warning",
							message: "QV inside bracketed mode.",
						},
					];
				}
				return null;
			},
		});

		const missingYear = validate("QV");
		expect(missingYear.valid).toBe(false);
		expect(missingYear.errors).toEqual([
			{
				type: "custom",
				severity: "error",
				message: "QV requires a year token.",
				token: "QV",
			},
		]);

		expect(validate("jYYYY-QV")).toEqual({ valid: true, errors: [] });

		const bracketed = validate("[jYYYY]-[QV]", { mode: "bracketed" });
		expect(bracketed.valid).toBe(true);
		expect(bracketed.errors).toEqual([
			{
				type: "custom",
				severity: "warning",
				message: "QV inside bracketed mode.",
				token: "QV",
			},
		]);
	});

	it("invalidates only affected cached patterns when registering and unregistering tokens", () => {
		const unrelated = compile("jYYYY-jMM-jDD");
		const affectedBefore = compile("jYYYY-QB");

		expect(getCacheSize()).toBe(2);

		registerToken({
			token: "QB",
			field: "quarter",
			match: /[1-4]/,
			format: (ctx) => (ctx.quarter !== undefined ? String(ctx.quarter) : null),
			parse: (raw) => Number(raw),
		});

		// Unrelated pattern remains cached; affected pattern was evicted.
		expect(getCacheSize()).toBe(1);
		expect(compile("jYYYY-jMM-jDD")).toBe(unrelated);

		const affectedWithToken = compile("jYYYY-QB");
		expect(affectedWithToken).not.toBe(affectedBefore);
		expect(format("jYYYY-QB", { jy: 1404, quarter: 4 })).toBe("1404-4");
		expect(parse("jYYYY-QB", "1404-4")).toEqual({ jy: 1404, quarter: 4 });

		expect(unregisterToken("QB")).toBe(true);
		expect(unregisterToken("QB")).toBe(false);

		// Unrelated pattern is still warm; affected pattern was evicted again.
		expect(compile("jYYYY-jMM-jDD")).toBe(unrelated);
		const affectedAfter = compile("jYYYY-QB");
		expect(affectedAfter).not.toBe(affectedWithToken);
		expect(validate("jYYYY-QB").valid).toBe(false);
	});

	it("works in bracketed mode without affecting literals outside brackets", () => {
		registerToken({
			token: "Q",
			field: "quarter",
			match: /[1-4]/,
			format: (ctx) => (ctx.quarter !== undefined ? String(ctx.quarter) : null),
			parse: (raw) => Number(raw),
		});

		expect(format("Quarter/[Q]/jYYYY", { quarter: 1 }, { mode: "bracketed" })).toBe(
			"Quarter/1/jYYYY",
		);
		expect(parse("Quarter/[Q]/jYYYY", "Quarter/1/jYYYY", { mode: "bracketed" })).toEqual({
			quarter: 1,
		});
		expect(validate("Quarter/[Q]", { mode: "bracketed" })).toEqual({ valid: true, errors: [] });
	});

	it("rejects invalid custom token definitions and protects built-in tokens", () => {
		expect(() =>
			registerToken({
				token: "",
				field: "quarter",
				match: /[1-4]/,
				format: () => "1",
				parse: () => 1,
			}),
		).toThrow(/non-empty/i);

		expect(() =>
			registerToken({
				token: "jYYYY",
				field: "jy",
				match: /\d{4}/,
				format: () => "1404",
				parse: () => 1404,
			}),
		).toThrow(/already registered/i);

		expect(() =>
			registerToken({
				token: "QZ",
				field: "quarter",
				match: "",
				format: () => "1",
				parse: () => 1,
			}),
		).toThrow(/non-empty/i);

		expect(() =>
			registerToken({
				token: "QW",
				field: "quarter",
				match: /(1)(2)/,
				format: () => "12",
				parse: () => 12,
			}),
		).toThrow(/capturing groups/i);

		expect(() => unregisterToken("jYYYY")).toThrow(/built-in/i);
	});
});
