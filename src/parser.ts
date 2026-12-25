import type { DateContext, ParseOptions } from "./types";
import { compile } from "./compiler";
import { is12HourToken, isMeridiemToken } from "./tokens/timeTokens";

/**
 * Parses `input` against `pattern` using a fully anchored regex.
 * Returns a partial `DateContext`, or `null` when the input does not match or contains invalid values.
 */
export function parse(
	pattern: string,
	input: string,
	options: ParseOptions = {},
): DateContext | null {
	const mode = options.mode ?? "standard";
	const locale = options.locale ?? "en";
	const compiled = compile(pattern, { mode, locale });
	const match = compiled.regex.exec(input);
	if (!match) return null;

	const context: DateContext = {};
	let groupIndex = 1;
	let hourToken: string | null = null;
	let parsedHour: number | null = null;
	let parsedMeridiem: number | null = null;

	for (const segment of compiled.segments) {
		if (segment.type !== "token") continue;

		const raw = match[groupIndex];
		groupIndex += 1;

		if (raw === undefined) {
			return null;
		}

		const value = segment.token.parseValue(raw, locale);
		if (value === null || !Number.isFinite(value)) {
			return null;
		}

		if (isMeridiemToken(segment.token.token)) {
			parsedMeridiem = value;
			continue;
		}

		if (segment.token.field === "hour") {
			hourToken = segment.token.token;
			parsedHour = value;
		}

		context[segment.token.field] = value;
	}

	if (parsedMeridiem !== null && parsedHour !== null && hourToken !== null) {
		if (is12HourToken(hourToken)) {
			context.hour = parsedMeridiem === 1 ? (parsedHour % 12) + 12 : parsedHour % 12;
		} else {
			const isPm = parsedHour >= 12;
			if (isPm !== (parsedMeridiem === 1)) {
				return null;
			}
		}
	}

	return context;
}
