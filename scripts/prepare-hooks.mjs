import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

if (
	process.env.CI ||
	process.env.HUSKY === "0" ||
	process.env.SIMPLE_GIT_HOOKS_SKIP === "1" ||
	!existsSync(".git")
) {
	process.exit(0);
}

const cliPath = resolve("node_modules/simple-git-hooks/cli.js");
if (!existsSync(cliPath)) {
	process.exit(0);
}

const result = spawnSync(process.execPath, [cliPath], { stdio: "inherit" });
process.exit(result.status ?? 0);
