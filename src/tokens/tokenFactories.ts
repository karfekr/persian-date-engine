import type { CalendarFamily, Locale, TokenDefinition, TokenField } from "../types";
import { escapeRegex } from "../utils";

export function createNumericToken(opts: {
	token: string;
	family: CalendarFamily;
	field: TokenField;
	digits: number;
	pad: boolean;
	min?: number;
	max?: number;
	parseMin?: number;
	parseMax?: number;
	encode?: (value: number) => number;
}): TokenDefinition {
	const parseMin = opts.parseMin ?? opts.min;
	const parseMax = opts.parseMax ?? opts.max;

	return {
		token: opts.token,
		family: opts.family,
		field: opts.field,
		isNumeric: true,
		format: (ctx) => {
			const raw = ctx[opts.field];
			if (raw === undefined || !Number.isFinite(raw)) return null;

			const truncated = Math.trunc(raw);
			if (opts.min !== undefined && truncated < opts.min) return null;
			if (opts.max !== undefined && truncated > opts.max) return null;

			const value = opts.encode ? opts.encode(truncated) : truncated;
			if (!Number.isFinite(value)) return null;
			const str = String(Math.trunc(value));

			return opts.pad ? str.padStart(opts.digits, "0") : str;
		},
		regexFragment: () => (opts.pad ? `(\\d{${opts.digits}})` : `(\\d{1,${opts.digits}})`),
		parseValue: (raw) => {
			if (raw.trim() === "") return null;
			const num = Number(raw);
			if (!Number.isFinite(num)) return null;
			if (parseMin !== undefined && num < parseMin) return null;
			if (parseMax !== undefined && num > parseMax) return null;
			return num;
		},
	};
}

export function createNameToken(opts: {
	token: string;
	family: CalendarFamily;
	field: TokenField;
	namesByLocale: Readonly<Record<Locale, Readonly<Record<number, string>>>>;
	abbreviate?: boolean;
}): TokenDefinition {
	const reverseMapCache = new Map<Locale, Map<string, number>>();

	const toLabel = (name: string, locale: Locale) =>
		opts.abbreviate && locale === "en" ? name.slice(0, 3) : name;

	const getReverseMap = (locale: Locale): Map<string, number> => {
		const cached = reverseMapCache.get(locale);
		if (cached) return cached;

		const names = opts.namesByLocale[locale];
		const map = new Map<string, number>();

		for (const key of Object.keys(names)) {
			const index = Number(key);
			map.set(toLabel(names[index], locale), index);
		}

		reverseMapCache.set(locale, map);
		return map;
	};

	return {
		token: opts.token,
		family: opts.family,
		field: opts.field,
		isNumeric: false,

		format: (ctx, locale = "en") => {
			const raw = ctx[opts.field];
			const names = opts.namesByLocale[locale];
			if (!names || raw === undefined || !Object.hasOwn(names, raw)) return null;

			const name = names[raw];
			return name ? toLabel(name, locale) : null;
		},

		regexFragment: (locale) => {
			const labels = Array.from(getReverseMap(locale).keys()).sort((a, b) => b.length - a.length);

			return `(${labels.map(escapeRegex).join("|")})`;
		},

		parseValue: (raw, locale = "en") => {
			const map = getReverseMap(locale);
			return map.get(raw) ?? null;
		},
	};
}
