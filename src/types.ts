/** Supported output and parsing locales. */
export type Locale = "fa" | "en";

/** Logical calendar family grouping for a token. */
export type CalendarFamily = "gregorian" | "jalali" | "hijri" | "between";

/** Input and output date/time values exchanged with `format` and `parse`. */
export type DateContext = {
	gy?: number;
	gm?: number;
	gd?: number;
	jy?: number;
	jm?: number;
	jd?: number;
	hy?: number;
	hm?: number;
	hd?: number;
	week?: number;
	season?: number;
	quarter?: number;
	dow?: number;
	hour?: number;
	minute?: number;
	second?: number;
};

/** Valid field names on `DateContext`. */
export type TokenField = keyof DateContext;

/**
 * Pattern interpretation mode:
 * - `"standard"`: evaluate tokens everywhere except inside `[square brackets]` (default).
 * - `"bracketed"`: treat text outside `[square brackets]` as literal and evaluate tokens only inside brackets.
 */
export type PatternMode = "standard" | "bracketed";

/** Shared options for pattern operations. */
export interface PatternOptions {
	/** Pattern interpretation mode. Defaults to `"standard"`. */
	mode?: PatternMode;
	/** Locale used for month, season, weekday, and meridiem names. Defaults to `"en"`. */
	locale?: Locale;
}

/** Options accepted by `format()`. */
export type FormatOptions = PatternOptions;

/** Options accepted by `parse()`. */
export type ParseOptions = PatternOptions;

/** Options accepted by `compile()`. */
export type CompileOptions = PatternOptions;

/** Options accepted by `validate()`. */
export interface ValidateOptions {
	/** Pattern interpretation mode. Defaults to `"standard"`. */
	mode?: PatternMode;
}

/** Options accepted by `tokenize()`. */
export interface TokenizeOptions {
	/** Pattern interpretation mode. Defaults to `"standard"`. */
	mode?: PatternMode;
}

/** Severity level of a validation issue. */
export type ValidationSeverity = "error" | "warning";

/** Identifier for validation errors and warnings. */
export type ValidationErrorType =
	| "empty-pattern"
	| "unknown-token"
	| "ambiguous-adjacent-numeric"
	| "duplicate-field"
	| "custom";

/** A validation issue reported by `validate()`. */
export interface ValidationError {
	type: ValidationErrorType;
	severity: ValidationSeverity;
	message: string;
	token?: string;
}

/** Result returned by `validate()`. */
export interface ValidationResult {
	valid: boolean;
	errors: ValidationError[];
}

/** Issue returned from a custom token's `validate` callback. */
export interface TokenValidationIssue {
	severity: ValidationSeverity;
	message: string;
	type?: ValidationErrorType;
}

/** Context supplied to a custom token's `validate` callback. */
export interface TokenValidationContext {
	pattern: string;
	mode: PatternMode;
	token: string;
	field: TokenField;
	segments: PatternSegment[];
	index: number;
}

/** Internal/compiled representation of a registered token. */
export interface TokenDefinition {
	token: string;
	family: CalendarFamily;
	field: TokenField;
	isNumeric?: boolean;
	format: (ctx: DateContext, locale?: Locale) => string | null;
	regexFragment: (locale: Locale) => string;
	parseValue: (raw: string, locale?: Locale) => number | null;
	validate?: (
		ctx: TokenValidationContext,
	) => TokenValidationIssue | TokenValidationIssue[] | null | undefined;
}

/**
 * Definition for registering a custom token via `registerToken()`.
 *
 * Provide a `match` expression without outer capturing groups — the engine
 * automatically wraps it when compiling patterns.
 */
export interface CustomTokenDefinition {
	/** Non-empty token identifier matched in patterns (e.g. `"q"`, `"Q"`, `"ZZ"`). */
	token: string;
	/** Target field in `DateContext`. */
	field: TokenField;
	/** Optional calendar family grouping. Defaults to `"between"`. */
	family?: CalendarFamily;
	/** Formats the field value from `context`. Return `null` to throw `FormatError`. */
	format: (context: DateContext, locale: Locale) => string | null;
	/**
	 * Unanchored pattern matching the token text (without capturing groups).
	 * Can be a string, `RegExp`, or function returning one per locale.
	 */
	match: string | RegExp | ((locale: Locale) => string | RegExp);
	/** Parses matched token text into a numeric value. Return `null` to fail parsing. */
	parse: (raw: string, locale: Locale) => number | null;
	/** Optional validation rule executed by `validate()` when this token appears in a pattern. */
	validate?: (
		ctx: TokenValidationContext,
	) => TokenValidationIssue | TokenValidationIssue[] | null | undefined;
	/** Marks the token as numeric for adjacent-numeric ambiguity warnings. */
	numeric?: boolean;
}

/** A single segment produced by `tokenize()`. */
export type PatternSegment =
	| { type: "literal"; value: string; escaped?: boolean }
	| { type: "token"; token: TokenDefinition };

/** Compiled, cached representation returned by `compile()`. */
export interface CompiledPattern {
	pattern: string;
	mode: PatternMode;
	locale: Locale;
	segments: PatternSegment[];
	regex: RegExp;
	fields: TokenField[];
}
