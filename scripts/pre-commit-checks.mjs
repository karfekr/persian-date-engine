import { execFileSync } from "node:child_process";

const CONFLICT_MARKER_RE = /^(<{7}|={7}|>{7})(\s|$)/m;

const SECRET_PATTERNS = [
	{ name: "Private key block", regex: /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/ },
	{ name: "GitHub token", regex: /\bgh[pousr]_[A-Za-z0-9_]{36,}\b/ },
	{ name: "Fine-grained GitHub PAT", regex: /\bgithub_pat_[A-Za-z0-9_]{22,}\b/ },
	{ name: "npm token", regex: /\bnpm_[A-Za-z0-9]{36}\b/ },
	{ name: "AWS access key ID", regex: /\bAKIA[0-9A-Z]{16}\b/ },
	{ name: "Slack token", regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
	{ name: "OpenAI/API secret key", regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
];

const SELF_PATH = "scripts/pre-commit-checks.mjs";

function getStagedFiles() {
	const output = execFileSync(
		"git",
		["diff", "--cached", "--diff-filter=ACMR", "--name-only", "-z"],
		{ encoding: "utf8" },
	);
	return output.split("\0").filter(Boolean);
}

function getStagedContent(filePath) {
	return execFileSync("git", ["show", `:${filePath}`], {
		maxBuffer: 10 * 1024 * 1024,
	});
}

function isBinary(buffer) {
	return buffer.subarray(0, 8192).includes(0);
}

const stagedFiles = getStagedFiles();
const failures = [];

for (const filePath of stagedFiles) {
	if (filePath === SELF_PATH) continue;

	const buffer = getStagedContent(filePath);
	if (isBinary(buffer)) continue;

	const content = buffer.toString("utf8");

	if (CONFLICT_MARKER_RE.test(content)) {
		failures.push(`${filePath}: unresolved merge conflict marker detected.`);
	}

	for (const { name, regex } of SECRET_PATTERNS) {
		if (regex.test(content)) {
			failures.push(`${filePath}: potential secret detected (${name}).`);
		}
	}

	if (filePath.endsWith(".json")) {
		try {
			JSON.parse(content);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			failures.push(`${filePath}: invalid JSON (${message}).`);
		}
	}
}

if (failures.length > 0) {
	console.error("Pre-commit validation failed:");
	for (const failure of failures) {
		console.error(`  - ${failure}`);
	}
	process.exit(1);
}
