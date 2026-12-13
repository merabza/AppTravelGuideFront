//visitFormatters.test.ts

import { describe, expect, it } from "vitest";
import { formatVisitDate, todayIso } from "./visitFormatters";

describe("todayIso", () => {
    it("writes the local date as yyyy-MM-dd", () => {
        expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    });
});

describe("formatVisitDate", () => {
    it("keeps the day of the stored date", () => {
        expect(formatVisitDate("2026-03-05T00:00:00")).toBe("2026-03-05");
    });
});
