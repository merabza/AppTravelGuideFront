//LocationVisits.test.tsx

import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation, useParams } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LocationVisitModel } from "../redux/types/visitTypes";
import {
    createTestStore,
    fetchBlob,
    mockFetch,
    stubFetchFormData,
    testBaseUrl,
    testToken,
    type FetchCall,
    type TestStoreOptions,
} from "../testUtils/testStore";
import LocationVisits from "./LocationVisits";

vi.mock("./shrinkImage", () => ({
    shrinkImage: vi.fn((file: File) =>
        new Response(`small ${file.name}`, { headers: { "Content-Type": "image/jpeg" } }).blob()
    ),
}));

const visits: LocationVisitModel[] = [
    {
        visitId: 7,
        visitDate: "2026-03-05T00:00:00",
        motorcycleKey: "Versys",
        comment: "მზიანი",
        images: [
            { visitImageId: 21, fileName: "visit7_a.jpg" },
            { visitImageId: 22, fileName: "Khada.jpg" },
        ],
    },
    { visitId: 3, visitDate: "2025-08-01T00:00:00", motorcycleKey: "Tenere", comment: null, images: [] },
];

function FormProbe() {
    const { locationId } = useParams();
    const state = useLocation().state as { caption?: string; routesUrl?: string } | null;
    return (
        <>
            <div>
                visit form of {locationId} for {state?.caption}
            </div>
            <div>back to {state?.routesUrl}</div>
        </>
    );
}

function RoutesProbe() {
    return <div>routes page with {useLocation().search}</div>;
}

async function renderVisits(options: { store?: TestStoreOptions; visitsBody?: LocationVisitModel[] } = {}) {
    const image = await fetchBlob("jpeg bytes");
    const calls = mockFetch((call) => {
        const url = new URL(call.url);
        if (url.pathname.endsWith("/visits/bylocation/11")) return { status: 200, body: options.visitsBody ?? visits };
        if (call.method === "GET" && url.pathname.endsWith("/visits/7/images/21")) return { status: 200, blob: image };
        if (call.method === "POST" && url.pathname.endsWith("/images"))
            return { status: 200, body: { visitImageId: 30, fileName: "visit3_x.jpg" } };
        return { status: 404 };
    });
    render(
        <Provider store={createTestStore(options.store ?? { menuKeys: ["Routes"] })}>
            <MemoryRouter
                initialEntries={[
                    {
                        pathname: "/locationVisits/11",
                        state: { caption: "გერგეტი", routesUrl: "/routes?interval=60&maxVisits=1" },
                    },
                ]}
            >
                <Routes>
                    <Route path="/locationVisits/:locationId" element={<LocationVisits />} />
                    <Route path="/visitNew/:locationId" element={<FormProbe />} />
                    <Route path="/routes" element={<RoutesProbe />} />
                </Routes>
            </MemoryRouter>
        </Provider>
    );
    return calls;
}

function visitLoads(calls: FetchCall[]) {
    return calls.filter((c) => c.url === `${testBaseUrl}/visits/bylocation/11`);
}

beforeEach(async () => {
    await stubFetchFormData();
    URL.createObjectURL = vi.fn(() => "blob:visit-image");
    URL.revokeObjectURL = vi.fn();
});

describe("LocationVisits", () => {
    it("lists the visits of the location with their day, motorcycle and comment", async () => {
        await renderVisits();

        expect(await screen.findByRole("heading", { name: "ვიზიტები: გერგეტი" })).toBeInTheDocument();
        expect(screen.getByText("2026-03-05 · Versys")).toBeInTheDocument();
        expect(screen.getByText("მზიანი")).toBeInTheDocument();
        expect(screen.getByText("2025-08-01 · Tenere")).toBeInTheDocument();
    });

    it("loads every photo with the token and shows it", async () => {
        const calls = await renderVisits();

        expect(await screen.findByRole("img", { name: "visit7_a.jpg" })).toHaveAttribute("src", "blob:visit-image");
        expect(await screen.findByText("ფოტო ვერ ჩაიტვირთა")).toBeInTheDocument();
        const imageLoad = calls.find((c) => c.url === `${testBaseUrl}/visits/7/images/21`);
        expect(imageLoad?.authorization).toBe(`Bearer ${testToken}`);
    });

    it("shows a photo large", async () => {
        const user = userEvent.setup();
        await renderVisits();

        await user.click(await screen.findByRole("button", { name: "visit7_a.jpg" }));

        const dialog = await screen.findByRole("dialog");
        expect(within(dialog).getByRole("img", { name: "visit7_a.jpg" })).toHaveAttribute("src", "blob:visit-image");
    });

    it("adds photos to a visit and loads the visits again", async () => {
        const calls = await renderVisits();
        await screen.findByText("2025-08-01 · Tenere");

        const inputs = screen.getAllByLabelText("ფოტოს დამატება");
        fireEvent.change(inputs[1], { target: { files: [new File(["photo"], "late.jpg", { type: "image/jpeg" })] } });

        await waitFor(() => expect(visitLoads(calls)).toHaveLength(2));
        const upload = calls.find((c) => c.method === "POST");
        expect(upload?.url).toBe(`${testBaseUrl}/visits/3/images`);
        expect(String(upload?.body)).toContain('filename="late.jpg"');
    });

    it("opens the form of a new visit with the name of the place and the way back", async () => {
        const user = userEvent.setup();
        await renderVisits();

        await user.click(await screen.findByRole("button", { name: "ახალი ვიზიტი" }));

        expect(await screen.findByText("visit form of 11 for გერგეტი")).toBeInTheDocument();
        expect(screen.getByText("back to /routes?interval=60&maxVisits=1")).toBeInTheDocument();
    });

    it("goes back to the route list with its filter", async () => {
        const user = userEvent.setup();
        await renderVisits();

        await user.click(await screen.findByRole("button", { name: "მარშრუტები" }));

        expect(await screen.findByText("routes page with ?interval=60&maxVisits=1")).toBeInTheDocument();
    });

    it("says when the location has no visit yet", async () => {
        await renderVisits({ visitsBody: [] });

        expect(await screen.findByText("ამ ლოკაციაზე ვიზიტი ჯერ არ არის.")).toBeInTheDocument();
    });

    it("renders nothing and loads nothing without the Routes menu item", async () => {
        const calls = await renderVisits({ store: { menuKeys: ["Rights"] } });

        await waitFor(() => expect(screen.queryByText("მოიცადე...")).not.toBeInTheDocument());
        expect(screen.queryByRole("button", { name: "ახალი ვიზიტი" })).not.toBeInTheDocument();
        expect(calls).toEqual([]);
    });
});
