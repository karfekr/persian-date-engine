import { spawnSync } from "node:child_process";

const FORBIDDEN_PATTERNS = [
	/^src\//,
	/^tests\//,
	/^scripts\//,
	/^\.github\//,
	/^\.git/,
	/^\.env/,
	/^coverage\//,
	/^pnpm-lock\.yaml$/,
	/^pnpm-workspace\.yaml$/,
	/^package-lock\.json$/,
	/^tsconfig/,
	/^\.oxlintrc/,
	/^\.oxfmtrc/,
	/^\.nano-staged/,
	/^commitlint\.config/,
	/^vitest\.config/,
	/^tsdown\.config/,
];

const REQUIRED_PATHS = [
	"package.json",
	"LICENSE",
	"README.md",
	"dist/index.js",
	"dist/index.cjs",
	"dist/index.d.ts",
	"dist/index.d.cts",
];

const result =
	process.platform === "win32"
		? spawnSync("npm.cmd pack --dry-run --json --ignore-scripts", {
				encoding: "utf8",
				shell: true,
			})
		: spawnSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
				encoding: "utf8",
			});

if (result.status !== 0) {
	console.error(result.stderr || "npm pack --dry-run failed.");
	process.exit(result.status ?? 1);
}

const parsed = JSON.parse(result.stdout);
const packInfo = Array.isArray(parsed) ? parsed[0] : parsed;
const files = (packInfo?.files ?? []).map((entry) => entry.path);

const missing = REQUIRED_PATHS.filter((req) => !files.includes(req));
const forbidden = files.filter((file) => FORBIDDEN_PATTERNS.some((re) => re.test(file)));

if (missing.length > 0 || forbidden.length > 0) {
	console.error("Package integrity check failed:");
	for (const path of missing) {
		console.error(`  - Missing required file: ${path}`);
	}
	for (const path of forbidden) {
		console.error(`  - Forbidden file included in tarball: ${path}`);
	}
	process.exit(1);
}

console.log(
	`Package OK: ${packInfo.entryCount} files, ${packInfo.size} B packed, ${packInfo.unpackedSize} B unpacked.`,
);
