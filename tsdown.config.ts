import { defineConfig } from "tsdown";

export default defineConfig({
	entry: {
		index: "src/index.ts",
		compiler: "src/compiler.ts",
		errors: "src/errors.ts",
		formatter: "src/formatter.ts",
		names: "src/names.ts",
		parser: "src/parser.ts",
		tokenizer: "src/tokenizer.ts",
		"tokens/index": "src/tokens/index.ts",
		types: "src/types.ts",
		validator: "src/validator.ts",
	},
	format: ["esm", "cjs"],
	dts: true,
	clean: true,
	sourcemap: true,
	treeshake: true,
	platform: "neutral",
	target: "es2022",
	tsconfig: "tsconfig.build.json",
	outExtensions({ format }) {
		return {
			js: format === "cjs" ? ".cjs" : ".js",
			dts: format === "cjs" ? ".d.cts" : ".d.ts",
		};
	},
});
