import type { Locale, TokenDefinition } from "../types";
import { createNameToken, createNumericToken } from "./tokenFactories";

const MERIDIEM_NAMES_UPPER: Readonly<Record<Locale, Readonly<Record<number, string>>>> = {
	en: { 0: "AM", 1: "PM" },
	fa: { 0: "ق.ظ", 1: "ب.ظ" },
};

const MERIDIEM_NAMES_LOWER: Readonly<Record<Locale, Readonly<Record<number, string>>>> = {
	en: { 0: "am", 1: "pm" },
	fa: { 0: "ق.ظ", 1: "ب.ظ" },
};

export function isMeridiemToken(token: string): boolean {
	return token === "A" || token === "a";
}

export function is12HourToken(token: string): boolean {
	return token === "h" || token === "hh";
}

function createMeridiemToken(
	token: "A" | "a",
	namesByLocale: Readonly<Record<Locale, Readonly<Record<number, string>>>>,
): TokenDefinition {
	const nameToken = createNameToken({
		token,
		family: "between",
		field: "hour",
		namesByLocale,
	});

	return {
		...nameToken,
		format: (ctx, locale = "en") => {
			const raw = ctx.hour;
			if (raw === undefined || !Number.isFinite(raw)) return null;

			const hour = Math.trunc(raw);
			if (hour < 0 || hour > 23) return null;

			return nameToken.format({ hour: hour < 12 ? 0 : 1 }, locale);
		},
	};
}

export const timeTokens: TokenDefinition[] = [
	createNumericToken({
		token: "HH",
		family: "between",
		field: "hour",
		digits: 2,
		pad: true,
		min: 0,
		max: 23,
	}),
	createNumericToken({
		token: "H",
		family: "between",
		field: "hour",
		digits: 2,
		pad: false,
		min: 0,
		max: 23,
	}),
	createNumericToken({
		token: "hh",
		family: "between",
		field: "hour",
		digits: 2,
		pad: true,
		min: 0,
		max: 23,
		parseMin: 1,
		parseMax: 12,
		encode: (hour) => hour % 12 || 12,
	}),
	createNumericToken({
		token: "h",
		family: "between",
		field: "hour",
		digits: 2,
		pad: false,
		min: 0,
		max: 23,
		parseMin: 1,
		parseMax: 12,
		encode: (hour) => hour % 12 || 12,
	}),
	createNumericToken({
		token: "mm",
		family: "between",
		field: "minute",
		digits: 2,
		pad: true,
		min: 0,
		max: 59,
	}),
	createNumericToken({
		token: "m",
		family: "between",
		field: "minute",
		digits: 2,
		pad: false,
		min: 0,
		max: 59,
	}),
	createNumericToken({
		token: "ss",
		family: "between",
		field: "second",
		digits: 2,
		pad: true,
		min: 0,
		max: 59,
	}),
	createNumericToken({
		token: "s",
		family: "between",
		field: "second",
		digits: 2,
		pad: false,
		min: 0,
		max: 59,
	}),
	createMeridiemToken("A", MERIDIEM_NAMES_UPPER),
	createMeridiemToken("a", MERIDIEM_NAMES_LOWER),
];
