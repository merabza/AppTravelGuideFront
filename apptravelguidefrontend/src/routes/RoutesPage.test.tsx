//RoutesPage.test.tsx

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation, useParams } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { RecommendedPlaceModel, RecommendedPlacesPageModel } from "../redux/types/routeTypes";
import {
    createTestStore,
    mockFetch,
    problem,
    type FetchCall,
    type FetchReply,
    type TestStoreOptions,
} from "../testUtils/testStore";
import RoutesPage from "./RoutesPage";

const startPoints = [
    { fromPointId: 1, name: "თბილისი" },
    { fromPointId: 2, name: "ბათუმი" },
];

const intervals = [
    { minRoadTimeMinutes: 0, maxRoadTimeMinutes: 30 },
    { minRoadTimeMinutes: 30, maxRoadTimeMinutes: 60 },
    { minRoadTimeMinutes: 60, maxRoadTimeMinutes: null },
];

const directionsUrl = "https://www.google.com/maps/dir/?api=1&origin=41.7,44.8&destination=42.66,44.62";

function place(placeId: number, overrides: Partial<RecommendedPlaceModel> = {}): RecommendedPlaceModel {
    return {
        placeId,
        locationId: placeId * 10,
        caption: `ადგილი ${placeId}`,
        locationNumber: 1,
        locationsCount: 1,
        regionName: null,
        municipalityName: null,
        siteUrl: null,
        latitude: 42.66,
        longitude: 44.62,
        roadTimeMinutes: null,
        roadDistanceKm: null,
        visitsCount: 0,
        directionsUrl,
        ...overrides,
    };
}

function page(items: RecommendedPlaceModel[], hasMore = false): RecommendedPlacesPageModel {
    return { items, hasMore };
}

const gergeti = place(5, {
    caption: "გერგეტი",
    locationNumber: 2,
    locationsCount: 3,
    regionName: "მცხეთა-მთიანეთი",
    municipalityName: "ყაზბეგი",
    siteUrl: "https://georgiantravelguide.com/ka/gergeti",
    roadTimeMinutes: 160,
    roadDistanceKm: 152.5,
    visitsCount: 2,
});

function NavigationProbe({ name }: { name: string }) {
    const { locationId } = useParams();
    const state = useLocation().state as { caption?: string; routesUrl?: string } | null;
    return (
        <>
            <div>
                {name} of {locationId} for {state?.caption}
            </div>
            <div>back to {state?.routesUrl}</div>
        </>
    );
}

interface RenderOptions {
    store?: TestStoreOptions;
    url?: string;
    startPointsReply?: FetchReply;
    places?: (params: URLSearchParams) => FetchReply;
}

function renderPage(options: RenderOptions = {}) {
    const calls = mockFetch((call) => {
        const url = new URL(call.url);
        if (url.pathname.endsWith("/startpoints")) return options.startPointsReply ?? { status: 200, body: startPoints };
        if (url.pathname.endsWith("/roadtimeintervals")) return { status: 200, body: intervals };
        if (url.pathname.endsWith("/recommendedplaces"))
            return options.places ? options.places(url.searchParams) : { status: 200, body: page([]) };
        return { status: 404 };
    });
    render(
        <Provider store={createTestStore(options.store ?? { menuKeys: ["Routes"] })}>
            <MemoryRouter initialEntries={[options.url ?? "/routes"]}>
                <Routes>
                    <Route path="/routes" element={<RoutesPage />} />
                    <Route path="/visitNew/:locationId" element={<NavigationProbe name="visit form" />} />
                    <Route path="/locationVisits/:locationId" element={<NavigationProbe name="visits" />} />
                </Routes>
            </MemoryRouter>
        </Provider>
    );
    return calls;
}

function placeRequests(calls: FetchCall[]) {
    return calls
        .filter((c) => c.url.includes("/recommendedplaces"))
        .map((c) => Object.fromEntries(new URL(c.url).searchParams));
}

describe("RoutesPage", () => {
    it("asks the unvisited places from the first start point in the first interval", async () => {
        const calls = renderPage();

        expect(await screen.findByText("ამ ინტერვალში შესაფერისი ადგილი არ არის.")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "მარშრუტები" })).toBeInTheDocument();
        expect(screen.getByLabelText("საწყისი წერტილი")).toHaveValue("1");
        expect(screen.getByRole("option", { name: "0:30–1:00" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "1:00-დან" })).toBeInTheDocument();
        expect(placeRequests(calls)).toEqual([
            { fromPointId: "1", minRoadTimeMinutes: "0", maxVisitsCount: "0", skip: "0", take: "20" },
        ]);
    });

    it("shows a place with its location number, area, route, visits and links", async () => {
        renderPage({ places: () => ({ status: 200, body: page([gergeti]) }) });

        expect(await screen.findByText("გერგეტი")).toBeInTheDocument();
        expect(screen.getByText(/ლოკაცია 2\/3/)).toBeInTheDocument();
        expect(screen.getByText("მცხეთა-მთიანეთი, ყაზბეგი")).toBeInTheDocument();
        expect(screen.getByText("2სთ 40წთ, 152.5 კმ · ვიზიტები: 2")).toBeInTheDocument();
        const site = screen.getByText("საიტზე").closest("a");
        expect(site).toHaveAttribute("href", "https://georgiantravelguide.com/ka/gergeti");
        expect(site).toHaveAttribute("target", "_blank");
        expect(site?.getAttribute("rel")).toContain("noopener");
        expect(screen.getByText("მარშრუტი").closest("a")).toHaveAttribute("href", directionsUrl);
    });

    it("says when the route of a place is not computed, and offers no visits of an unvisited place", async () => {
        renderPage({ places: () => ({ status: 200, body: page([place(1)]) }) });

        expect(await screen.findByText("მარშრუტი დათვლილი არ არის · ვიზიტები: 0")).toBeInTheDocument();
        expect(screen.queryByText(/^ვიზიტები \(/)).not.toBeInTheDocument();
        expect(screen.queryByText("საიტზე")).not.toBeInTheDocument();
    });

    it("leaves out a site address that is not http", async () => {
        renderPage({ places: () => ({ status: 200, body: page([place(1, { siteUrl: "javascript:alert(1)" })]) }) });

        expect(await screen.findByText("ადგილი 1")).toBeInTheDocument();
        expect(screen.queryByText("საიტზე")).not.toBeInTheDocument();
    });

    it("opens the visit form of the location with the name of the place and the way back", async () => {
        const user = userEvent.setup();
        renderPage({ url: "/routes?interval=60", places: () => ({ status: 200, body: page([gergeti]) }) });

        await user.click(await screen.findByRole("button", { name: "ვიზიტი" }));

        expect(await screen.findByText("visit form of 50 for გერგეტი")).toBeInTheDocument();
        expect(screen.getByText("back to /routes?interval=60")).toBeInTheDocument();
    });

    it("opens the visits of a visited location", async () => {
        const user = userEvent.setup();
        renderPage({ places: () => ({ status: 200, body: page([gergeti]) }) });

        await user.click(await screen.findByRole("button", { name: "ვიზიტები (2)" }));

        expect(await screen.findByText("visits of 50 for გერგეტი")).toBeInTheDocument();
    });

    it("asks the places again for another interval, start point and visit count", async () => {
        const user = userEvent.setup();
        const calls = renderPage();
        await screen.findByText("ამ ინტერვალში შესაფერისი ადგილი არ არის.");

        await user.selectOptions(screen.getByLabelText("გზის დრო"), "30");
        await user.selectOptions(screen.getByLabelText("საწყისი წერტილი"), "2");
        await user.clear(screen.getByLabelText("ვიზიტები მაქს."));
        await user.type(screen.getByLabelText("ვიზიტები მაქს."), "1");

        await waitFor(() => {
            const requests = placeRequests(calls);
            expect(requests[requests.length - 1]).toEqual({
                fromPointId: "2",
                minRoadTimeMinutes: "30",
                maxVisitsCount: "1",
                skip: "0",
                take: "20",
            });
        });
    });

    it("starts from the filter in the address", async () => {
        const calls = renderPage({ url: "/routes?fromPoint=2&interval=60&maxVisits=3" });

        await screen.findByText("ამ ინტერვალში შესაფერისი ადგილი არ არის.");

        expect(screen.getByLabelText("საწყისი წერტილი")).toHaveValue("2");
        expect(screen.getByLabelText("გზის დრო")).toHaveValue("60");
        expect(screen.getByLabelText("ვიზიტები მაქს.")).toHaveValue(3);
        expect(placeRequests(calls)).toEqual([
            { fromPointId: "2", minRoadTimeMinutes: "60", maxVisitsCount: "3", skip: "0", take: "20" },
        ]);
    });

    it("ignores an address filter that is not in the lists", async () => {
        const calls = renderPage({ url: "/routes?fromPoint=99&interval=45" });

        await screen.findByText("ამ ინტერვალში შესაფერისი ადგილი არ არის.");

        expect(placeRequests(calls)[0]).toMatchObject({ fromPointId: "1", minRoadTimeMinutes: "0" });
    });

    it("loads the next portion below the first one", async () => {
        const user = userEvent.setup();
        const calls = renderPage({
            places: (params) =>
                params.get("skip") === "0"
                    ? { status: 200, body: page([place(1), place(2)], true) }
                    : { status: 200, body: page([place(21)]) },
        });

        await user.click(await screen.findByRole("button", { name: "მეტის ჩატვირთვა" }));

        expect(await screen.findByText("ადგილი 21")).toBeInTheDocument();
        expect(screen.getByText("ადგილი 1")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "მეტის ჩატვირთვა" })).not.toBeInTheDocument();
        expect(placeRequests(calls).map((r) => r.skip)).toEqual(["0", "20"]);
    });

    it("says when no start point has a location", async () => {
        const calls = renderPage({ startPointsReply: { status: 200, body: [] } });

        expect(await screen.findByText(/მდებარეობიანი საწყისი წერტილი ჯერ არ არის/)).toBeInTheDocument();
        expect(placeRequests(calls)).toEqual([]);
    });

    it("shows why the places could not be loaded", async () => {
        renderPage({
            places: () => ({
                status: 404,
                body: problem(404, "StartPointNotFound", "საწყისი წერტილი იდენტიფიკატორით 1 ვერ მოიძებნა"),
            }),
        });

        expect(await screen.findByText(/იდენტიფიკატორით 1 ვერ მოიძებნა/)).toBeInTheDocument();
    });

    it("renders nothing and loads nothing without the Routes menu item", async () => {
        const calls = renderPage({ store: { menuKeys: ["Rights"] } });

        await waitFor(() => expect(screen.queryByText("მოიცადე...")).not.toBeInTheDocument());
        expect(screen.queryByRole("heading", { name: "მარშრუტები" })).not.toBeInTheDocument();
        expect(calls).toEqual([]);
    });
});
