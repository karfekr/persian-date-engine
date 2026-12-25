import { GREGORIAN_MONTHS, WEEKDAYS } from "../names";
import type { TokenDefinition } from "../types";
import { createNameToken, createNumericToken } from "./tokenFactories";

export const gregorianTokens: TokenDefinition[] = [
	createNumericToken({ token: "YYYY", family: "gregorian", field: "gy", digits: 4, pad: true }),
	createNumericToken({
		token: "YY",
		family: "gregorian",
		field: "gy",
		digits: 2,
		pad: true,
		encode: (y) => ((y % 100) + 100) % 100,
	}),

	createNameToken({
		token: "MMMM",
		family: "gregorian",
		field: "gm",
		namesByLocale: GREGORIAN_MONTHS,
	}),
	createNameToken({
		token: "MMM",
		family: "gregorian",
		field: "gm",
		namesByLocale: GREGORIAN_MONTHS,
		abbreviate: true,
	}),

	createNumericToken({ token: "MM", family: "gregorian", field: "gm", digits: 2, pad: true }),
	createNumericToken({ token: "M", family: "gregorian", field: "gm", digits: 2, pad: false }),

	createNumericToken({ token: "DD", family: "gregorian", field: "gd", digits: 2, pad: true }),
	createNumericToken({ token: "D", family: "gregorian", field: "gd", digits: 2, pad: false }),

	createNameToken({
		token: "DDDD",
		family: "gregorian",
		field: "dow",
		namesByLocale: WEEKDAYS,
	}),
	createNameToken({
		token: "dddd",
		family: "gregorian",
		field: "dow",
		namesByLocale: WEEKDAYS,
	}),
];
