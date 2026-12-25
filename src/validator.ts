import type { PatternSegment, ValidateOptions, ValidationError, ValidationResult } from "./types";
import { tokenize } from "./tokenizer";
import { isMeridiemToken } from "./tokens/timeTokens";

function isNumericTokenSegment(
	segment: PatternSegment,
): segment is Extract<PatternSegment, { type: "token" }> {
	if (segment.type !== "token") return false;
	return segment.token.isNumeric ?? segment.token.regexFragment("en").startsWith("(\\d");
}

/**
 * Validates a pattern and returns `{ valid, errors }`.
 * Runs built-in structural checks plus any `validate` callbacks defined on custom tokens.
 */
export function validate(pattern: string, options: ValidateOptions = {}): ValidationResult {
	const mode = options.mode ?? "standard";
	const errors: ValidationError[] = [];

	if (!pattern || pattern.trim() === "") {
		errors.push({
			type: "empty-pattern",
			severity: "error",
			message: "Pattern is empty.",
		});
		return { valid: false, errors };
	}

	const segments = tokenize(pattern, { mode });

	for (const segment of segments) {
		if (segment.type !== "literal" || segment.escaped) continue;

		const unknownRuns = segment.value.match(/[A-Za-z]+/g);
		if (!unknownRuns) continue;

		for (const run of unknownRuns) {
			errors.push({
				type: "unknown-token",
				severity: "error",
				message: `"${run}" is not a recognized token.`,
				token: run,
			});
		}
	}

	for (let i = 0; i < segments.length - 1; i++) {
		const current = segments[i];
		const next = segments[i + 1];

		if (isNumericTokenSegment(current) && isNumericTokenSegment(next)) {
			errors.push({
				type: "ambiguous-adjacent-numeric",
				severity: "warning",
				message: `"${current.token.token}" and "${next.token.token}" are adjacent with no literal separator between them; parsing this back may be ambiguous.`,
			});
		}
	}

	const seenFields = new Map<string, string>();
	for (let i = 0; i < segments.length; i++) {
		const segment = segments[i];
		if (segment.type !== "token") continue;

		const fieldKey = isMeridiemToken(segment.token.token) ? "meridiem" : segment.token.field;
		const previousToken = seenFields.get(fieldKey);
		if (previousToken) {
			errors.push({
				type: "duplicate-field",
				severity: "warning",
				message: `"${previousToken}" and "${segment.token.token}" both target the same value; the later one wins when parsing.`,
			});
		} else {
			seenFields.set(fieldKey, segment.token.token);
		}

		if (segment.token.validate) {
			const result = segment.token.validate({
				pattern,
				mode,
				token: segment.token.token,
				field: segment.token.field,
				segments,
				index: i,
			});

			if (result) {
				const issues = Array.isArray(result) ? result : [result];
				for (const issue of issues) {
					errors.push({
						type: issue.type ?? "custom",
						severity: issue.severity,
						message: issue.message,
						token: segment.token.token,
					});
				}
			}
		}
	}

	const valid = !errors.some((error) => error.severity === "error");
	return { valid, errors };
}
