//visitsApi.test.ts

import { describe, expect, it } from "vitest";
import { EAlertKind } from "../../appcarcass/redux/slices/alertSlice";
import {
    createTestStore,
    fetchBlob,
    mockFetch,
    problem,
    stubFetchFormData,
    testBaseUrl,
    type TestStore,
} from "../../testUtils/testStore";
import { visitsApi } from "./visitsApi";

function alertMessages(store: TestStore, kind: EAlertKind): string[] {
    return (store.getState().alertState.alert[kind] ?? []).map((e) => e.errorMessage);
}

async function settle() {
    for (let i = 0; i < 5; i++) await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("visitsApi", () => {
    it("loads the motorcycles from GET /motorcycles", async () => {
        const motorcycles = [{ motorcycleId: 1, motorcycleKey: "Versys", description: null }];
        const calls = mockFetch(() => ({ status: 200, body: motorcycles }));
        const store = createTestStore();

        const result = await store.dispatch(visitsApi.endpoints.getMotorcycles.initiate());

        expect(result.data).toEqual(motorcycles);
        expect(calls.map((c) => c.url)).toEqual([`${testBaseUrl}/motorcycles`]);
    });

    it("loads the visits of a location from GET /visits/bylocation/{locationId}", async () => {
        const calls = mockFetch(() => ({ status: 200, body: [] }));
        const store = createTestStore();

        await store.dispatch(visitsApi.endpoints.getLocationVisits.initiate(11));

        expect(calls.map((c) => c.url)).toEqual([`${testBaseUrl}/visits/bylocation/11`]);
    });

    it("posts a new visit as JSON and returns its id", async () => {
        const calls = mockFetch(() => ({ status: 200, body: 42 }));
        const store = createTestStore();
        const visit = { locationId: 11, motorcycleId: 2, visitDate: "2026-03-05", comment: "მზიანი" };

        const result = await store.dispatch(visitsApi.endpoints.createVisit.initiate(visit));

        expect(result.data).toBe(42);
        expect(calls.map((c) => [c.method, c.url, c.body])).toEqual([["POST", `${testBaseUrl}/visits`, visit]]);
    });

    it("loads the visits of the location again after a new visit", async () => {
        const calls = mockFetch((call) => ({ status: 200, body: call.method === "POST" ? 42 : [] }));
        const store = createTestStore();
        const subscription = store.dispatch(visitsApi.endpoints.getLocationVisits.initiate(11));
        await subscription;

        await store.dispatch(
            visitsApi.endpoints.createVisit.initiate({
                locationId: 11,
                motorcycleId: 2,
                visitDate: "2026-03-05",
                comment: null,
            })
        );
        await settle();

        expect(calls.filter((c) => c.url === `${testBaseUrl}/visits/bylocation/11`)).toHaveLength(2);
        subscription.unsubscribe();
    });

    it("shows why a visit could not be saved", async () => {
        mockFetch(() => ({
            status: 404,
            body: problem(404, "MotorcycleNotFound", "მოტოციკლი იდენტიფიკატორით 2 ვერ მოიძებნა"),
        }));
        const store = createTestStore();

        await store.dispatch(
            visitsApi.endpoints.createVisit.initiate({
                locationId: 11,
                motorcycleId: 2,
                visitDate: "2026-03-05",
                comment: null,
            })
        );

        expect(alertMessages(store, EAlertKind.ApiMutation).join(" ")).toContain("მოტოციკლი იდენტიფიკატორით 2");
    });

    it("uploads a photo as a form with the file field", async () => {
        await stubFetchFormData();
        const calls = mockFetch(() => ({ status: 200, body: { visitImageId: 21, fileName: "visit42_x.jpg" } }));
        const store = createTestStore();

        const result = await store.dispatch(
            visitsApi.endpoints.addVisitImage.initiate({
                visitId: 42,
                locationId: 11,
                image: await fetchBlob("jpeg bytes"),
                fileName: "IMG_0001.jpg",
            })
        );

        expect(result.data).toEqual({ visitImageId: 21, fileName: "visit42_x.jpg" });
        expect(calls[0].method).toBe("POST");
        expect(calls[0].url).toBe(`${testBaseUrl}/visits/42/images`);
        expect(calls[0].contentType).toMatch(/^multipart\/form-data/);
        expect(String(calls[0].body)).toContain('name="file"; filename="IMG_0001.jpg"');
    });

    it("loads a photo as a blob", async () => {
        const image = await fetchBlob("jpeg bytes");
        const calls = mockFetch(() => ({ status: 200, blob: image }));
        const store = createTestStore();

        const result = await store.dispatch(
            visitsApi.endpoints.getVisitImage.initiate({ visitId: 42, visitImageId: 21 })
        );

        expect(calls.map((c) => c.url)).toEqual([`${testBaseUrl}/visits/42/images/21`]);
        expect(result.data?.type).toBe("image/jpeg");
        expect(await result.data?.text()).toBe("jpeg bytes");
    });
});
