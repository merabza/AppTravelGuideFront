//routeFormatters.test.ts

import { describe, expect, it } from "vitest";
import { formatClock, formatDistance, formatInterval, formatRoadTime, safeExternalUrl } from "./routeFormatters";

describe("formatRoadTime", () => {
    it("shows only the minutes under an hour", () => {
        expect(formatRoadTime(40)).toBe("40წთ");
    });

    it("shows only the hours on the hour", () => {
        expect(formatRoadTime(120)).toBe("2სთ");
    });

    it("shows the hours and the minutes", () => {
        expect(formatRoadTime(160)).toBe("2სთ 40წთ");
    });
});

describe("formatDistance", () => {
    it("keeps one decimal of the kilometers", () => {
        expect(formatDistance(152.46)).toBe("152.5 კმ");
        expect(formatDistance(3)).toBe("3.0 კმ");
    });
});

describe("formatClock", () => {
    it("writes hours and two-digit minutes", () => {
        expect(formatClock(0)).toBe("0:00");
        expect(formatClock(90)).toBe("1:30");
        expect(formatClock(125)).toBe("2:05");
    });
});

describe("formatInterval", () => {
    it("writes an interval from one time to the next", () => {
        expect(formatInterval({ minRoadTimeMinutes: 30, maxRoadTimeMinutes: 60 })).toBe("0:30–1:00");
    });

    it("writes the open last interval from its start", () => {
        expect(formatInterval({ minRoadTimeMinutes: 120, maxRoadTimeMinutes: null })).toBe("2:00-დან");
    });
});

describe("safeExternalUrl", () => {
    it("keeps http and https addresses", () => {
        expect(safeExternalUrl("https://georgiantravelguide.com/ka/gergeti")).toBe(
            "https://georgiantravelguide.com/ka/gergeti"
        );
        expect(safeExternalUrl("http://example.ge")).toBe("http://example.ge");
    });

    it("drops any other scheme and a missing address", () => {
        expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
        expect(safeExternalUrl("ftp://example.ge")).toBeNull();
        expect(safeExternalUrl(null)).toBeNull();
    });
});
