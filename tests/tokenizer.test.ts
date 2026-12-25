import type { PatternSegment } from "@karfekr/date-engine/types";
import { tokenize } from "@karfekr/date-engine/tokenizer";
import { TokenRegistry } from "../src/tokens/registry";
import { tokenizeWithRegistry } from "../src/tokenizer";

function segmentSummary(segments: PatternSegment[]) {
	return segments.map((s) =>
		s.type === "literal" ? { literal: s.value } : { token: s.token.token },
	);
}

describe("tokenizer - longest-token-first matching", () => {
	it("never splits MMMM into MM + MM", () => {
		expect(segmentSummary(tokenize("MMMM"))).toEqual([{ token: "MMMM" }]);
	});

	it("never splits jMMMM into jMM + MM or jM + MMM", () => {
		expect(segmentSummary(tokenize("jMMMM"))).toEqual([{ token: "jMMMM" }]);
	});

	it("picks jYYYY over YYYY when the 'j' prefix is present", () => {
		expect(segmentSummary(tokenize("jYYYY"))).toEqual([{ token: "jYYYY" }]);
	});

	it("still matches YYYY (not jYYYY) when there is no leading j", () => {
		expect(segmentSummary(tokenize("YYYY"))).toEqual([{ token: "YYYY" }]);
	});

	it("resolves MMM vs MMMM correctly depending on how many M's are present", () => {
		expect(segmentSummary(tokenize("MMM"))).toEqual([{ token: "MMM" }]);
		expect(segmentSummary(tokenize("MMMM"))).toEqual([{ token: "MMMM" }]);
	});

	it("tokenizes adjacent fixed-width tokens deterministically without a separator", () => {
		expect(segmentSummary(tokenize("YYYYMMDD"))).toEqual([
			{ token: "YYYY" },
			{ token: "MM" },
			{ token: "DD" },
		]);
	});
});

describe("tokenizer - escaped literals via [brackets]", () => {
	it("does not scan token-shaped text inside brackets for tokens", () => {
		expect(segmentSummary(tokenize("[jYYYY]-jYYYY"))).toEqual([
			{ literal: "jYYYY" },
			{ literal: "-" },
			{ token: "jYYYY" },
		]);
	});

	it("supports multiple separate bracket groups in one pattern", () => {
		expect(segmentSummary(tokenize("jQ[of]jYYYY"))).toEqual([
			{ token: "jQ" },
			{ literal: "of" },
			{ token: "jYYYY" },
		]);
	});

	it("treats an unterminated bracket as a literal '[' rather than throwing", () => {
		expect(() => tokenize("jYYYY-[oop")).not.toThrow();
		expect(segmentSummary(tokenize("jYYYY-[oop"))).toEqual([
			{ token: "jYYYY" },
			{ literal: "-[oop" },
		]);
	});

	it("supports an empty bracket pair as an empty literal", () => {
		expect(segmentSummary(tokenize("jYYYY[]jMM"))).toEqual([{ token: "jYYYY" }, { token: "jMM" }]);
	});
});

describe("tokenizer - unknown text", () => {
	it("accumulates unrecognized letters as literal text instead of throwing", () => {
		expect(segmentSummary(tokenize("jYYYY-ZZZZ"))).toEqual([
			{ token: "jYYYY" },
			{ literal: "-ZZZZ" },
		]);
	});

	it("returns an empty segment list for an empty pattern", () => {
		expect(tokenize("")).toEqual([]);
	});
});

describe("tokenizer - bracketed mode (v5 dynamic folder paths)", () => {
	it("treats plain text outside brackets as literal without scanning for tokens", () => {
		expect(segmentSummary(tokenize("Daily", { mode: "bracketed" }))).toEqual([
			{ literal: "Daily" },
		]);
		expect(segmentSummary(tokenize("Monthly", { mode: "bracketed" }))).toEqual([
			{ literal: "Monthly" },
		]);
	});

	it("interprets tokens inside brackets while leaving surrounding text literal", () => {
		expect(segmentSummary(tokenize("[D]aily", { mode: "bracketed" }))).toEqual([
			{ token: "D" },
			{ literal: "aily" },
		]);
		expect(segmentSummary(tokenize("Journal/[jYYYY]/Daily", { mode: "bracketed" }))).toEqual([
			{ literal: "Journal/" },
			{ token: "jYYYY" },
			{ literal: "/Daily" },
		]);
	});

	it("supports multiple tokens and separators inside a single bracket group", () => {
		expect(segmentSummary(tokenize("Journal/[jMM - jMMMM]/Daily", { mode: "bracketed" }))).toEqual([
			{ literal: "Journal/" },
			{ token: "jMM" },
			{ literal: " - " },
			{ token: "jMMMM" },
			{ literal: "/Daily" },
		]);
	});

	it("ignores empty brackets and treats unterminated brackets as literal text", () => {
		expect(segmentSummary(tokenize("Daily[]Notes", { mode: "bracketed" }))).toEqual([
			{ literal: "Daily" },
			{ literal: "Notes" },
		]);
		expect(segmentSummary(tokenize("Journal/[jYYYY/Daily", { mode: "bracketed" }))).toEqual([
			{ literal: "Journal/[jYYYY/Daily" },
		]);
	});
});

describe("tokenizer - empty registry", () => {
	it("treats text as literal in standard mode when registry has no tokens", () => {
		const empty = new TokenRegistry();
		expect(segmentSummary(tokenizeWithRegistry("abc", empty, { mode: "standard" }))).toEqual([
			{ literal: "abc" },
		]);
		expect(segmentSummary(tokenizeWithRegistry("[abc]def", empty, { mode: "standard" }))).toEqual([
			{ literal: "abc" },
			{ literal: "def" },
		]);
	});

	it("treats text as literal in bracketed mode when registry has no tokens", () => {
		const empty = new TokenRegistry();
		expect(
			segmentSummary(tokenizeWithRegistry("Journal/[jYYYY]/Daily", empty, { mode: "bracketed" })),
		).toEqual([{ literal: "Journal/" }, { literal: "jYYYY" }, { literal: "/Daily" }]);
	});
});
