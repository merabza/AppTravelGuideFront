//visitNavigation.test.ts

import { afterEach, describe, expect, it, vi } from "vitest";
import { goBackOr, readVisitNavigationState } from "./visitNavigation";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("readVisitNavigationState", () => {
    it("reads the caption and the address of the route list", () => {
        expect(readVisitNavigationState({ caption: "გერგეტი", routesUrl: "/routes?interval=60" })).toEqual({
            caption: "გერგეტი",
            routesUrl: "/routes?interval=60",
        });
    });

    it("gives an empty state to a page opened by its address", () => {
        expect(readVisitNavigationState(null)).toEqual({});
    });
});

describe("goBackOr", () => {
    it("goes back when the app has a previous page", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue({ idx: 2 });
        const navigate = vi.fn();

        goBackOr(navigate, "/routes");

        expect(navigate).toHaveBeenCalledWith(-1);
    });

    it("opens the fallback on the first page of the app", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue({ idx: 0 });
        const navigate = vi.fn();

        goBackOr(navigate, "/routes?interval=60");

        expect(navigate).toHaveBeenCalledWith("/routes?interval=60");
    });

    it("opens the fallback without a history state", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue(null);
        const navigate = vi.fn();

        goBackOr(navigate, "/routes");

        expect(navigate).toHaveBeenCalledWith("/routes");
    });
});
