import { gregorianTokens } from "./gregorianTokens";
import { jalaliTokens } from "./jalaliTokens";
import { TokenRegistry } from "./registry";
import { timeTokens } from "./timeTokens";
import { weekTokens } from "./weekTokens";

function createDefaultTokenRegistry(): TokenRegistry {
	const registry = new TokenRegistry();

	for (const definition of [...gregorianTokens, ...jalaliTokens, ...weekTokens, ...timeTokens]) {
		registry.register(definition);
	}

	return registry;
}

export const tokenRegistry: TokenRegistry = createDefaultTokenRegistry();
