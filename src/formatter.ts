import type { DateContext, FormatOptions } from "./types";
import { compile } from "./compiler";
import { FormatError } from "./errors";

/**
 * Formats a pattern using values from `context`.
 * Throws `FormatError` when a token's required value is missing, non-finite, or out of range.
 */
export function format(pattern: string, context: DateContext, options: FormatOptions = {}): string {
	const mode = options.mode ?? "standard";
	const locale = options.locale ?? "en";
	const compiled = compile(pattern, { mode });
	let result = "";

	for (const segment of compiled.segments) {
		if (segment.type === "literal") {
			result += segment.value;
			continue;
		}

		const value = segment.token.format(context, locale);
		if (value === null) {
			throw new FormatError(pattern, segment.token.token);
		}

		result += value;
	}

	return result;
}
