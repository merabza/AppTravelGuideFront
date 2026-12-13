//routesApi.test.ts

import { describe, expect, it } from "vitest";
import { EAlertKind } from "../../appcarcass/redux/slices/alertSlice";
import { createTestStore, mockFetch, problem, testBaseUrl, testToken, type TestStore } from "../../testUtils/testStore";
import type { RecommendedPlacesPageModel } from "../types/routeTypes";
import { routesApi } from "./routesApi";

function alertMessages(store: TestStore, kind: EAlertKind): string[] {
    return (store.getState().alertState.alert[kind] ?? []).map((e) => e.errorMessage);
}

const emptyPage: RecommendedPlacesPageModel = { items: [], hasMore: false };

describe("routesApi", () => {
    it("loads the start points from GET /startpoints with the bearer token", async () => {
        const startPoints = [{ fromPointId: 1, name: "თბილისი" }];
        const calls = mockFetch(() => ({ status: 200, body: startPoints }));
        const store = createTestStore();

        const result = await store.dispatch(routesApi.endpoints.getStartPoints.initiate());

        expect(result.data).toEqual(startPoints);
        expect(calls.map((c) => [c.method, c.url, c.authorization])).toEqual([
            ["GET", `${testBaseUrl}/startpoints`, `Bearer ${testToken}`],
        ]);
    });

    it("loads the intervals from GET /roadtimeintervals", async () => {
        const intervals = [{ minRoadTimeMinutes: 0, maxRoadTimeMinutes: null }];
        const calls = mockFetch(() => ({ status: 200, body: intervals }));
        const store = createTestStore();

        const result = await store.dispatch(routesApi.endpoints.getRoadTimeIntervals.initiate());

        expect(result.data).toEqual(intervals);
        expect(calls.map((c) => c.url)).toEqual([`${testBaseUrl}/roadtimeintervals`]);
    });

    it("asks a portion of the places with the filter in the query string", async () => {
        const calls = mockFetch(() => ({ status: 200, body: emptyPage }));
        const store = createTestStore();

        await store.dispatch(
            routesApi.endpoints.getRecommendedPlaces.initiate({
                fromPointId: 1,
                minRoadTimeMinutes: 30,
                maxVisitsCount: 0,
                skip: 20,
                take: 20,
            })
        );

        const url = new URL(calls[0].url);
        expect(url.pathname).toBe("/api/v1/recommendedplaces");
        expect(Object.fromEntries(url.searchParams)).toEqual({
            fromPointId: "1",
            minRoadTimeMinutes: "30",
            maxVisitsCount: "0",
            skip: "20",
            take: "20",
        });
    });

    it("shows why the places could not be loaded", async () => {
        mockFetch(() => ({
            status: 404,
            body: problem(404, "StartPointNotFound", "საწყისი წერტილი იდენტიფიკატორით 9 ვერ მოიძებნა ან მდებარეობა არ აქვს"),
        }));
        const store = createTestStore();

        await store.dispatch(
            routesApi.endpoints.getRecommendedPlaces.initiate({
                fromPointId: 9,
                minRoadTimeMinutes: 0,
                maxVisitsCount: 0,
                skip: 0,
                take: 20,
            })
        );

        expect(alertMessages(store, EAlertKind.ApiLoad).join(" ")).toContain("9 ვერ მოიძებნა");
    });
});
