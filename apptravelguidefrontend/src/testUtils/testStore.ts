//testStore.ts

import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { Blob as NodeBlob, File as NodeFile } from "node:buffer";
import { vi } from "vitest";
import { dataTypesApi } from "../appcarcass/redux/api/dataTypesApi";
import { masterdataApi } from "../appcarcass/redux/api/masterdataApi";
import alertReducer from "../appcarcass/redux/slices/alertSlice";
import appParametersReducer from "../appcarcass/redux/slices/appParametersSlice";
import dataTypesReducer from "../appcarcass/redux/slices/dataTypesSlice";
import masterDataReducer from "../appcarcass/redux/slices/masterdataSlice";
import navMenuReducer from "../appcarcass/redux/slices/navMenuSlice";
import userReducer from "../appcarcass/redux/slices/userSlice";
import type { IMenuItmModel } from "../appcarcass/redux/types/userRightsTypes";
import type { ILookup } from "../appcarcass/redux/types/masterdataTypes";
import { routesApi } from "../redux/api/routesApi";
import { visitsApi } from "../redux/api/visitsApi";

// The part of the application store that the pages and their apis use in tests.
// The project apis go here as well as into src/redux/store.ts.
const rootReducer = combineReducers({
    [dataTypesApi.reducerPath]: dataTypesApi.reducer,
    [masterdataApi.reducerPath]: masterdataApi.reducer,
    [routesApi.reducerPath]: routesApi.reducer,
    [visitsApi.reducerPath]: visitsApi.reducer,
    alertState: alertReducer,
    appParametersState: appParametersReducer,
    dataTypesState: dataTypesReducer,
    masterDataState: masterDataReducer,
    navMenuState: navMenuReducer,
    userState: userReducer,
});

export type TestRootState = ReturnType<typeof rootReducer>;

export const testBaseUrl = "http://localhost:5081/api/v1";
export const testToken = "test-token";

export interface TestStoreOptions {
    // null = the menu has not been loaded yet (flatMenu is null)
    menuKeys?: string[] | null;
    menuLoading?: boolean;
    lookups?: { [tableName: string]: ILookup[] };
    // whole master-data tables (mdataRepo)
    tables?: { [tableName: string]: unknown[] };
    alerts?: TestRootState["alertState"]["alert"];
    // the name of the logged-in user; the requests need only the token
    userName?: string;
}

function menuItem(menKey: string): IMenuItmModel {
    return {
        menId: 1,
        menKey,
        menName: menKey,
        menValue: null,
        menGroupId: 1,
        sortId: 0,
        menLinkKey: menKey,
        menIconName: null,
        create: true,
        update: true,
        delete: true,
        confirm: false,
    };
}

export function createTestStore(options: TestStoreOptions = {}) {
    const initial = rootReducer(undefined, { type: "@@test/init" });
    return configureStore({
        reducer: rootReducer,
        preloadedState: {
            ...initial,
            alertState: { alert: options.alerts ?? {} },
            appParametersState: { appName: "test", baseUrl: testBaseUrl },
            userState: {
                ...initial.userState,
                user: { token: testToken, userName: options.userName } as TestRootState["userState"]["user"],
            },
            navMenuState: {
                ...initial.navMenuState,
                isMenuLoading: options.menuLoading ?? false,
                flatMenu: options.menuKeys === null ? null : (options.menuKeys ?? []).map(menuItem),
            },
            masterDataState: {
                ...initial.masterDataState,
                mdLookupRepo: options.lookups ?? {},
                mdataRepo: (options.tables ?? {}) as TestRootState["masterDataState"]["mdataRepo"],
            },
        },
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware({ serializableCheck: false }).concat(
                dataTypesApi.middleware,
                masterdataApi.middleware,
                routesApi.middleware,
                visitsApi.middleware
            ),
    });
}

export type TestStore = ReturnType<typeof createTestStore>;

export interface FetchCall {
    method: string;
    url: string;
    // the parsed JSON body, or the raw text of another body (a multipart upload)
    body: unknown;
    authorization: string | null;
    contentType: string | null;
}

export interface FetchReply {
    status: number;
    body?: unknown;
    // a text/html answer instead of a JSON body
    text?: string;
    // a binary answer (an image) instead of a JSON body
    blob?: Blob;
}

function parseBody(text: string): unknown {
    if (!text) return undefined;
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

// Replaces the global fetch; every request is recorded and answered by the given function
// (a promise that never settles keeps the request pending).
export function mockFetch(reply: (call: FetchCall) => FetchReply | Promise<FetchReply>): FetchCall[] {
    const calls: FetchCall[] = [];
    vi.stubGlobal(
        "fetch",
        vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const request = input instanceof Request ? input : new Request(input, init);
            const text = await request.text();
            const call: FetchCall = {
                method: request.method,
                url: request.url,
                body: parseBody(text),
                authorization: request.headers.get("authorization"),
                contentType: request.headers.get("content-type"),
            };
            calls.push(call);
            const { status, body, text: html, blob } = await reply(call);
            if (blob !== undefined)
                return new Response(blob, {
                    status,
                    headers: { "Content-Type": blob.type || "application/octet-stream" },
                });
            if (html !== undefined)
                return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
            return new Response(body === undefined ? null : JSON.stringify(body), {
                status,
                headers: { "Content-Type": "application/json" },
            });
        })
    );
    return calls;
}

// jsdom's Blob and FormData are not the ones of Node's fetch (undici): a request or a response built from them carries
// "[object Blob]" instead of the bytes, and undici's FormData refuses jsdom's Blob. Since Node 26 Response.blob() gives
// jsdom's Blob too, so the blob is made with the Blob of node:buffer, which works with both
export function fetchBlob(content: string, type = "image/jpeg"): Promise<Blob> {
    return Promise.resolve(new NodeBlob([content], { type }) as unknown as Blob);
}

// The FormData of the fetch implementation, so that an upload goes out as a real multipart body in tests. Since Node 26
// its append wraps a blob given with a file name into the global File, jsdom's here, which loses the bytes; a File of
// node:buffer appended without the name keeps them
export async function stubFetchFormData(): Promise<void> {
    const form = await new Response(new URLSearchParams("a=1")).formData();
    const FetchFormData = form.constructor as typeof FormData;
    class NodeFileFormData extends FetchFormData {
        override append(name: string, value: string | Blob, fileName?: string): void {
            if (typeof value === "string") {
                super.append(name, value);
                return;
            }
            const file = new NodeFile([value as unknown as NodeBlob], fileName ?? "blob", { type: value.type });
            super.append(name, file as unknown as Blob);
        }
    }
    vi.stubGlobal("FormData", NodeFileFormData);
}

// ProblemDetails body the backend returns for a Result failure (CustomResults.Problem)
export function problem(status: number, title: string, detail: string) {
    return { type: "https://tools.ietf.org/html/rfc7231", title, status, detail };
}
