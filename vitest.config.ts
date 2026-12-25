import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: [
			{
				find: /^@karfekr\/date-engine$/,
				replacement: new URL("./src/index.ts", import.meta.url).href,
			},
			{
				find: /^@karfekr\/date-engine\/tokens$/,
				replacement: new URL("./src/tokens/index.ts", import.meta.url).href,
			},
			{
				find: /^@karfekr\/date-engine\/(.+)$/,
				replacement: new URL("./src/", import.meta.url).href + "$1.ts",
			},
		],
	},
	test: {
		globals: true,
		include: ["tests/**/*.test.ts"],
		coverage: {
			provider: "v8",
			include: ["src/**/*.ts"],
			exclude: ["src/types.ts", "src/index.ts"],
			reporter: ["text", "lcov"],
			thresholds: {
				lines: 95,
				functions: 95,
				statements: 95,
				branches: 90,
			},
		},
	},
});
