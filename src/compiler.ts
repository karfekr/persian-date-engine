import type { CompiledPattern, CompileOptions, Locale, PatternMode, TokenField } from "./types";
import { tokenizeWithRegistry } from "./tokenizer";
import { tokenRegistry } from "./tokens/defaultRegistry";
import { escapeRegex } from "./utils";

const MAX_CACHE_SIZE = 500;

const compiledCache = new Map<string, CompiledPattern>();

function cacheKey(pattern: string, mode: PatternMode, locale: Locale): string {
	return `${locale}::${mode}::${pattern}`;
}

function invalidateCacheForToken(token: string): void {
	for (const [key, compiled] of compiledCache) {
		if (compiled.pattern.includes(token)) {
			compiledCache.delete(key);
		}
	}
}

tokenRegistry.onChange(invalidateCacheForToken);

/**
 * Tokenizes and compiles a pattern into a cached `CompiledPattern`.
 * Cache entries are bounded by LRU eviction (max 500) and automatically invalidated when custom tokens change.
 */
export function compile(pattern: string, options: CompileOptions = {}): CompiledPattern {
	const mode = options.mode ?? "standard";
	const locale = options.locale ?? "en";
	const key = cacheKey(pattern, mode, locale);

	const cached = compiledCache.get(key);
	if (cached) {
		compiledCache.delete(key);
		compiledCache.set(key, cached);
		return cached;
	}

	const segments = tokenizeWithRegistry(pattern, tokenRegistry, { mode });
	const fields: TokenField[] = [];
	let regexSource = "";

	for (const segment of segments) {
		if (segment.type === "literal") {
			regexSource += escapeRegex(segment.value);
		} else {
			regexSource += segment.token.regexFragment(locale);
			fields.push(segment.token.field);
		}
	}

	const compiled: CompiledPattern = {
		pattern,
		mode,
		locale,
		segments,
		regex: new RegExp(`^${regexSource}$`),
		fields,
	};

	if (compiledCache.size >= MAX_CACHE_SIZE) {
		const oldestKey = compiledCache.keys().next().value;
		if (oldestKey !== undefined) {
			compiledCache.delete(oldestKey);
		}
	}

	compiledCache.set(key, compiled);
	return compiled;
}

/** Clears all cached compiled patterns. */
export function clearCache(): void {
	compiledCache.clear();
}

/** Returns the current number of cached compiled patterns. */
export function getCacheSize(): number {
	return compiledCache.size;
}
