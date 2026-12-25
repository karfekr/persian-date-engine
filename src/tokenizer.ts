import type { PatternSegment, TokenizeOptions } from "./types";
import { tokenRegistry } from "./tokens/defaultRegistry";
import type { TokenRegistry } from "./tokens/registry";
import { escapeRegex } from "./utils";

function buildTokenAlternation(registry: TokenRegistry): string {
	return registry.sortedByLengthDesc().map(escapeRegex).join("|");
}

function scanPattern(
	text: string,
	regex: RegExp,
	registry: TokenRegistry,
	allowBrackets: boolean,
): PatternSegment[] {
	const segments: PatternSegment[] = [];
	let lastIndex = 0;

	for (const match of text.matchAll(regex)) {
		const matched = match[0];
		const index = match.index;

		if (index > lastIndex) {
			segments.push({ type: "literal", value: text.slice(lastIndex, index) });
		}

		if (allowBrackets && matched.startsWith("[")) {
			const value = matched.slice(1, -1);
			if (value) segments.push({ type: "literal", value, escaped: true });
		} else {
			const token = registry.get(matched);
			if (!token) {
				throw new Error(`Unknown token: ${matched}`);
			}

			segments.push({ type: "token", token });
		}

		lastIndex = index + matched.length;
	}

	if (lastIndex < text.length) {
		segments.push({ type: "literal", value: text.slice(lastIndex) });
	}

	return segments;
}

function tokenizeTokensOnly(
	text: string,
	registry: TokenRegistry,
	tokenAlternation: string,
): PatternSegment[] {
	if (!tokenAlternation) {
		return text ? [{ type: "literal", value: text }] : [];
	}

	return scanPattern(text, new RegExp(tokenAlternation, "g"), registry, false);
}

function tokenizeBracketed(
	pattern: string,
	registry: TokenRegistry,
	tokenAlternation: string,
): PatternSegment[] {
	const bracketRegex = /\[[^\]]*\]/g;
	const segments: PatternSegment[] = [];
	let lastIndex = 0;

	for (const match of pattern.matchAll(bracketRegex)) {
		const text = match[0];
		const index = match.index;

		if (index > lastIndex) {
			segments.push({ type: "literal", value: pattern.slice(lastIndex, index), escaped: true });
		}

		const inner = text.slice(1, -1);
		if (inner) {
			segments.push(...tokenizeTokensOnly(inner, registry, tokenAlternation));
		}

		lastIndex = index + text.length;
	}

	if (lastIndex < pattern.length) {
		segments.push({ type: "literal", value: pattern.slice(lastIndex), escaped: true });
	}

	return segments;
}

export function tokenizeWithRegistry(
	pattern: string,
	registry: TokenRegistry,
	options: TokenizeOptions = {},
): PatternSegment[] {
	const mode = options.mode ?? "standard";
	const tokenAlternation = buildTokenAlternation(registry);

	if (mode === "bracketed") {
		return tokenizeBracketed(pattern, registry, tokenAlternation);
	}

	const regexSource = tokenAlternation ? `\\[[^\\]]*\\]|${tokenAlternation}` : "\\[[^\\]]*\\]";
	return scanPattern(pattern, new RegExp(regexSource, "g"), registry, true);
}

/** Splits a pattern into literal and token segments using registered tokens. */
export function tokenize(pattern: string, options: TokenizeOptions = {}): PatternSegment[] {
	return tokenizeWithRegistry(pattern, tokenRegistry, options);
}
