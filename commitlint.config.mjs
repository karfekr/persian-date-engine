/** @type {import("@commitlint/types").UserConfig} */
const config = {
	extends: ["@commitlint/config-conventional"],
	rules: {
		"type-enum": [
			2,
			"always",
			[
				"feat",
				"fix",
				"docs",
				"style",
				"refactor",
				"perf",
				"test",
				"build",
				"ci",
				"chore",
				"revert",
			],
		],
		"header-max-length": [2, "always", 100],
		"subject-empty": [2, "never"],
		"subject-full-stop": [2, "never", "."],
		"body-max-line-length": [2, "always", 100],
		"footer-max-line-length": [2, "always", 100],
	},
};

export default config;
