//VisitForm.test.tsx

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation, useParams } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    createTestStore,
    mockFetch,
    problem,
    stubFetchFormData,
    testBaseUrl,
    type FetchCall,
    type FetchReply,
    type TestStoreOptions,
} from "../testUtils/testStore";
import VisitForm from "./VisitForm";
import { todayIso } from "./visitFormatters";

// the shrunk photo is a blob of the fetch implementation, so that the upload carries a real multipart body
vi.mock("./shrinkImage", () => ({
    shrinkImage: vi.fn((file: File) =>
        new Response(`small ${file.name}`, { headers: { "Content-Type": "image/jpeg" } }).blob()
    ),
}));

const motorcycles = [
    { motorcycleId: 1, motorcycleKey: "Versys", description: "Kawasaki Versys 650 2018" },
    { motorcycleId: 2, motorcycleKey: "Tenere", description: null },
];

function VisitsProbe() {
    const { locationId } = useParams();
    const state = useLocation().state as { caption?: string; routesUrl?: string } | null;
    return (
        <>
            <div>
                visits of {locationId} for {state?.caption}
            </div>
            <div>back to {state?.routesUrl}</div>
        </>
    );
}

interface RenderOptions {
    store?: TestStoreOptions;
    createReply?: FetchReply;
    imageReply?: (call: FetchCall) => FetchReply;
    routesUrl?: string;
}

function renderForm(options: RenderOptions = {}) {
    const calls = mockFetch((call) => {
        const url = new URL(call.url);
        if (url.pathname.endsWith("/motorcycles")) return { status: 200, body: motorcycles };
        if (call.method === "POST" && url.pathname.endsWith("/visits"))
            return options.createReply ?? { status: 200, body: 42 };
        if (call.method === "POST" && url.pathname.endsWith("/images"))
            return options.imageReply ? options.imageReply(call) : { status: 200, body: { visitImageId: 1, fileName: "x.jpg" } };
        return { status: 404 };
    });
    render(
        <Provider store={createTestStore(options.store ?? { menuKeys: ["Routes"] })}>
            <MemoryRouter
                initialEntries={[
                    "/routes",
                    { pathname: "/visitNew/11", state: { caption: "გერგეტი", routesUrl: options.routesUrl } },
                ]}
                initialIndex={1}
            >
                <Routes>
                    <Route path="/routes" element={<div>routes page</div>} />
                    <Route path="/visitNew/:locationId" element={<VisitForm />} />
                    <Route path="/locationVisits/:locationId" element={<VisitsProbe />} />
                </Routes>
            </MemoryRouter>
        </Provider>
    );
    return calls;
}

function photo(name: string) {
    return new File([`photo ${name}`], name, { type: "image/jpeg" });
}

function visitPosts(calls: FetchCall[]) {
    return calls.filter((c) => c.method === "POST" && c.url === `${testBaseUrl}/visits`);
}

function imagePosts(calls: FetchCall[]) {
    return calls.filter((c) => c.method === "POST" && c.url === `${testBaseUrl}/visits/42/images`);
}

beforeEach(async () => {
    await stubFetchFormData();
    URL.createObjectURL = vi.fn(() => "blob:preview");
    URL.revokeObjectURL = vi.fn();
});

describe("VisitForm", () => {
    it("starts with the place, today and the first motorcycle", async () => {
        renderForm();

        expect(await screen.findByRole("heading", { name: "ახალი ვიზიტი: გერგეტი" })).toBeInTheDocument();
        expect(screen.getByLabelText("თარიღი")).toHaveValue(todayIso());
        expect(screen.getByLabelText("მოტოციკლი")).toHaveValue("1");
        expect(screen.getByRole("option", { name: "Versys (Kawasaki Versys 650 2018)" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Tenere" })).toBeInTheDocument();
    });

    it("saves a visit without photos and opens the visits of the location", async () => {
        const user = userEvent.setup();
        const calls = renderForm();
        await user.type(await screen.findByLabelText("კომენტარი"), "  მზიანი  ");

        await user.click(screen.getByRole("button", { name: "შენახვა" }));

        expect(await screen.findByText("visits of 11 for გერგეტი")).toBeInTheDocument();
        expect(visitPosts(calls).map((c) => c.body)).toEqual([
            { locationId: 11, motorcycleId: 1, visitDate: todayIso(), comment: "მზიანი" },
        ]);
        expect(imagePosts(calls)).toEqual([]);
    });

    it("passes the address of the route list on to the visits", async () => {
        const user = userEvent.setup();
        renderForm({ routesUrl: "/routes?interval=60" });

        await user.click(await screen.findByRole("button", { name: "შენახვა" }));

        expect(await screen.findByText("back to /routes?interval=60")).toBeInTheDocument();
    });

    it("saves the chosen motorcycle and day without a comment", async () => {
        const user = userEvent.setup();
        const calls = renderForm();
        await user.selectOptions(await screen.findByLabelText("მოტოციკლი"), "2");
        fireEvent.change(screen.getByLabelText("თარიღი"), { target: { value: "2026-03-05" } });

        await user.click(screen.getByRole("button", { name: "შენახვა" }));

        await screen.findByText("visits of 11 for გერგეტი");
        expect(visitPosts(calls).map((c) => c.body)).toEqual([
            { locationId: 11, motorcycleId: 2, visitDate: "2026-03-05", comment: null },
        ]);
    });

    it("uploads the shrunk photos to the new visit, one by one", async () => {
        const user = userEvent.setup();
        const calls = renderForm();
        await user.upload(await screen.findByLabelText("ფოტოები"), [photo("a.jpg"), photo("b.jpg")]);
        expect(screen.getByRole("img", { name: "a.jpg" })).toHaveAttribute("src", "blob:preview");

        await user.click(screen.getByRole("button", { name: "შენახვა" }));

        expect(await screen.findByText("visits of 11 for გერგეტი")).toBeInTheDocument();
        const uploads = imagePosts(calls).map((c) => String(c.body));
        expect(uploads).toHaveLength(2);
        expect(uploads[0]).toContain('filename="a.jpg"');
        expect(uploads[0]).toContain("small a.jpg");
        expect(uploads[1]).toContain('filename="b.jpg"');
    });

    it("leaves out a photo that is removed before saving", async () => {
        const user = userEvent.setup();
        const calls = renderForm();
        await user.upload(await screen.findByLabelText("ფოტოები"), [photo("a.jpg"), photo("b.jpg")]);

        await user.click(screen.getByRole("button", { name: "a.jpg — ამოღება" }));
        await user.click(screen.getByRole("button", { name: "შენახვა" }));

        await screen.findByText("visits of 11 for გერგეტი");
        const uploads = imagePosts(calls).map((c) => String(c.body));
        expect(uploads).toHaveLength(1);
        expect(uploads[0]).toContain('filename="b.jpg"');
    });

    it("names the photos that could not be uploaded and still opens the visits", async () => {
        const user = userEvent.setup();
        renderForm({
            imageReply: (call) =>
                String(call.body).includes('filename="a.jpg"')
                    ? { status: 400, body: problem(400, "ImageFileTooLarge", "სურათის ფაილი 10 MB-ზე დიდი არ შეიძლება იყოს") }
                    : { status: 200, body: { visitImageId: 2, fileName: "x.jpg" } },
        });
        await user.upload(await screen.findByLabelText("ფოტოები"), [photo("a.jpg"), photo("b.jpg")]);

        await user.click(screen.getByRole("button", { name: "შენახვა" }));

        expect(await screen.findByText(/ეს ფოტოები ვერ აიტვირთა: a\.jpg\./)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "ვიზიტების ნახვა" }));
        expect(await screen.findByText("visits of 11 for გერგეტი")).toBeInTheDocument();
    });

    it("does not save a visit in the future", async () => {
        const user = userEvent.setup();
        const calls = renderForm();
        fireEvent.change(await screen.findByLabelText("თარიღი"), { target: { value: "2999-01-01" } });

        await user.click(screen.getByRole("button", { name: "შენახვა" }));

        expect(await screen.findByText("თარიღი მომავალში არ შეიძლება იყოს")).toBeInTheDocument();
        expect(visitPosts(calls)).toEqual([]);
    });

    it("does not save a too long comment", async () => {
        const user = userEvent.setup();
        const calls = renderForm();
        fireEvent.change(await screen.findByLabelText("კომენტარი"), { target: { value: "a".repeat(1001) } });

        await user.click(screen.getByRole("button", { name: "შენახვა" }));

        expect(await screen.findByText("კომენტარი 1000 სიმბოლოზე გრძელი არ შეიძლება იყოს")).toBeInTheDocument();
        expect(visitPosts(calls)).toEqual([]);
    });

    it("shows why the visit could not be saved and stays on the form", async () => {
        const user = userEvent.setup();
        const calls = renderForm({
            createReply: { status: 404, body: problem(404, "LocationNotFound", "ლოკაცია იდენტიფიკატორით 11 ვერ მოიძებნა") },
        });
        await user.upload(await screen.findByLabelText("ფოტოები"), [photo("a.jpg")]);

        await user.click(screen.getByRole("button", { name: "შენახვა" }));

        expect(await screen.findByText(/ლოკაცია იდენტიფიკატორით 11 ვერ მოიძებნა/)).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "ახალი ვიზიტი: გერგეტი" })).toBeInTheDocument();
        expect(imagePosts(calls)).toEqual([]);
    });

    it("goes back without saving", async () => {
        const user = userEvent.setup();
        const calls = renderForm();

        await user.click(await screen.findByRole("button", { name: "გაუქმება" }));

        expect(await screen.findByText("routes page")).toBeInTheDocument();
        expect(visitPosts(calls)).toEqual([]);
    });

    it("renders nothing and loads nothing without the Routes menu item", async () => {
        const calls = renderForm({ store: { menuKeys: ["Rights"] } });

        await waitFor(() => expect(screen.queryByText("მოიცადე...")).not.toBeInTheDocument());
        expect(screen.queryByRole("button", { name: "შენახვა" })).not.toBeInTheDocument();
        expect(calls).toEqual([]);
    });
});
