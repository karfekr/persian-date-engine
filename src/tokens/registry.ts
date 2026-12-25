import type { TokenDefinition } from "../types";

export class TokenRegistry {
	private tokens = new Map<string, TokenDefinition>();
	private sortedKeysCache: string[] | null = null;
	private listeners = new Set<(token: string) => void>();

	register(definition: TokenDefinition): void {
		if (!definition.token) {
			throw new Error("Token key must be a non-empty string.");
		}

		if (this.tokens.has(definition.token)) {
			throw new Error(`Token "${definition.token}" is already registered.`);
		}

		this.tokens.set(definition.token, definition);
		this.sortedKeysCache = null;
		this.notifyChange(definition.token);
	}

	unregister(token: string): boolean {
		const deleted = this.tokens.delete(token);
		if (deleted) {
			this.sortedKeysCache = null;
			this.notifyChange(token);
		}
		return deleted;
	}

	onChange(listener: (token: string) => void): () => void {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}

	get(token: string): TokenDefinition | undefined {
		return this.tokens.get(token);
	}

	has(token: string): boolean {
		return this.tokens.has(token);
	}

	all(): TokenDefinition[] {
		return Array.from(this.tokens.values());
	}

	sortedByLengthDesc(): string[] {
		if (!this.sortedKeysCache) {
			this.sortedKeysCache = Array.from(this.tokens.keys()).sort((a, b) => b.length - a.length);
		}

		return [...this.sortedKeysCache];
	}

	private notifyChange(token: string): void {
		for (const listener of this.listeners) {
			listener(token);
		}
	}
}
