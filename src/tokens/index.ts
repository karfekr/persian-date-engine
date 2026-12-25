import type { CustomTokenDefinition, Locale, TokenDefinition } from "../types";
import { tokenRegistry } from "./defaultRegistry";

const customTokenKeys = new Set<string>();

function resolveMatchSource(
	match: CustomTokenDefinition["match"],
	token: string,
	locale: Locale,
): string {
	const resolved = typeof match === "function" ? match(locale) : match;
	const source = resolved instanceof RegExp ? resolved.source : resolved;

	if (!source) {
		throw new Error(`Custom token "${token}" match pattern must be non-empty.`);
	}

	// Validate regex syntax and reject inner capturing groups so parser group indexing stays exact.
	const testRegex = new RegExp(`(?:${source})|`);
	const groupCheck = testRegex.exec("");
	if (groupCheck && groupCheck.length > 1) {
		throw new Error(
			`Custom token "${token}" match pattern must not contain capturing groups; use non-capturing groups (?:...) instead.`,
		);
	}

	return source;
}

/**
 * Registers a custom token for use across `format`, `parse`, `validate`, `compile`, and `tokenize`.
 * Automatically invalidates any cached compiled patterns containing the token string.
 */
export function registerToken(definition: CustomTokenDefinition): void {
	if (!definition.token) {
		throw new Error("Token key must be a non-empty string.");
	}

	if (tokenRegistry.has(definition.token)) {
		throw new Error(`Token "${definition.token}" is already registered.`);
	}

	// Validate match regex eagerly for both supported locales.
	const enSource = resolveMatchSource(definition.match, definition.token, "en");
	const faSource = resolveMatchSource(definition.match, definition.token, "fa");

	const compiled: TokenDefinition = {
		token: definition.token,
		family: definition.family ?? "between",
		field: definition.field,
		isNumeric: definition.numeric,
		format: (ctx, locale = "en") => definition.format(ctx, locale),
		regexFragment: (locale) => `(${locale === "fa" ? faSource : enSource})`,
		parseValue: (raw, locale = "en") => definition.parse(raw, locale),
		validate: definition.validate,
	};

	tokenRegistry.register(compiled);
	customTokenKeys.add(definition.token);
}

/**
 * Removes a previously registered custom token and invalidates affected cached patterns.
 * Returns `true` if the token was removed, or `false` if it was not registered.
 * Throws if attempting to unregister a built-in token.
 */
export function unregisterToken(token: string): boolean {
	if (tokenRegistry.has(token) && !customTokenKeys.has(token)) {
		throw new Error(`Cannot unregister built-in token "${token}".`);
	}

	if (!customTokenKeys.has(token)) {
		return false;
	}

	customTokenKeys.delete(token);
	return tokenRegistry.unregister(token);
}
