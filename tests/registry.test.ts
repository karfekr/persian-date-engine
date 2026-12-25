import type { TokenDefinition } from "@karfekr/date-engine/types";
import { tokenRegistry } from "../src/tokens/defaultRegistry";
import { TokenRegistry } from "../src/tokens/registry";

function fakeToken(token: string): TokenDefinition {
	return {
		token,
		family: "gregorian",
		field: "gy",
		format: () => token,
		regexFragment: () => `(${token})`,
		parseValue: () => 0,
	};
}

describe("TokenRegistry", () => {
	it("registers and retrieves a token by key", () => {
		const registry = new TokenRegistry();
		registry.register(fakeToken("XX"));

		expect(registry.has("XX")).toBe(true);
		expect(registry.get("XX")?.token).toBe("XX");
	});

	it("throws when the same token key is registered twice", () => {
		const registry = new TokenRegistry();
		registry.register(fakeToken("XX"));

		expect(() => registry.register(fakeToken("XX"))).toThrow(/already registered/i);
	});

	it("unregisters tokens and notifies change listeners", () => {
		const registry = new TokenRegistry();
		const events: string[] = [];
		const unsubscribe = registry.onChange((token) => events.push(token));

		registry.register(fakeToken("XX"));
		expect(registry.unregister("XX")).toBe(true);
		expect(registry.unregister("XX")).toBe(false);
		expect(events).toEqual(["XX", "XX"]);

		unsubscribe();
		registry.register(fakeToken("YY"));
		expect(events).toEqual(["XX", "XX"]);
	});

	it("sorts keys longest-first, recomputing after new registrations", () => {
		const registry = new TokenRegistry();
		registry.register(fakeToken("A"));
		registry.register(fakeToken("AAA"));
		registry.register(fakeToken("AA"));

		expect(registry.sortedByLengthDesc()).toEqual(["AAA", "AA", "A"]);

		registry.register(fakeToken("AAAAA"));
		expect(registry.sortedByLengthDesc()[0]).toBe("AAAAA");
	});

	it("throws when registering an empty token key", () => {
		const registry = new TokenRegistry();
		expect(() => registry.register(fakeToken(""))).toThrow(/non-empty/i);
	});

	it("returns a defensive copy from sortedByLengthDesc", () => {
		const registry = new TokenRegistry();
		registry.register(fakeToken("A"));
		registry.register(fakeToken("BB"));

		const keys = registry.sortedByLengthDesc();
		keys.pop();

		expect(registry.sortedByLengthDesc()).toEqual(["BB", "A"]);
	});

	it("default registry has no duplicate keys across gregorian/jalali/week/time sets", () => {
		const keys = tokenRegistry.all().map((t) => t.token);
		expect(new Set(keys).size).toBe(keys.length);
	});

	it("default registry includes every built-in token from the spec", () => {
		const expected = [
			"YYYY",
			"YY",
			"M",
			"MM",
			"MMM",
			"MMMM",
			"D",
			"DD",
			"DDDD",
			"dddd",
			"jYYYY",
			"jYY",
			"jM",
			"jMM",
			"jMMM",
			"jMMMM",
			"jD",
			"jDD",
			"H",
			"HH",
			"h",
			"hh",
			"m",
			"mm",
			"s",
			"ss",
			"A",
			"a",
		];

		for (const token of expected) {
			expect(tokenRegistry.has(token), `expected token "${token}" to be registered`).toBe(true);
		}
	});
});
