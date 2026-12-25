import type { TokenDefinition } from "../types";
import { createNumericToken } from "./tokenFactories";

export const weekTokens: TokenDefinition[] = [
	createNumericToken({
		token: "ww",
		family: "between",
		field: "week",
		digits: 2,
		pad: true,
	}),
	createNumericToken({
		token: "w",
		family: "between",
		field: "week",
		digits: 2,
		pad: false,
	}),
];
