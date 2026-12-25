import { format, parse } from "@karfekr/date-engine";

describe("daily note compatibility", () => {
	const context = { jy: 1404, jm: 1, jd: 1, gy: 2025, gm: 3, gd: 21 };

	it("keeps folder literals and handles both calendars", () => {
		const folder = "Journal/[jYYYY]/[MMMM]";
		expect(format(folder, context, { mode: "bracketed" })).toBe("Journal/1404/March");
		expect(parse(folder, "Journal/1404/March", { mode: "bracketed" })).toEqual({
			jy: 1404,
			gm: 3,
		});
	});

	it("escapes filename literals", () => {
		const pattern = "[Day] jYYYY-jMM-jDD YYYY-MM-DD";
		const name = "Day 1404-01-01 2025-03-21";
		expect(format(pattern, context)).toBe(name);
		expect(parse(pattern, name)).toEqual(context);
	});
});
