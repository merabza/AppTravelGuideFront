//testStore.ts

import { combineReducers, configureStore } from "@reduxjs/toolkit";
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

// The part of the application store that the pages and their apis use in tests.
// The project apis (the next stage of TravelGuide#2) go here as well as into src/redux/store.ts.
const rootReducer = combineReducers({
    [dataTypesApi.reducerPath]: dataTypesApi.reducer,
    [masterdataApi.reducerPath]: masterdataApi.reducer,
    alertState: alertReducer,
    appParametersState: appParametersReducer,
    dataTypesState: dataTypesReducer,
    masterDataState: masterDataReducer,
    navMenuState: navMenuReducer,
    userState: userReducer,
});

export type TestRootState = ReturnType<typeof rootReducer>;

export const testBaseUrl = "http://localhost:5070/api/v1";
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
                masterdataApi.middleware
            ),
    });
}

export type TestStore = ReturnType<typeof createTestStore>;

export interface FetchCall {
    method: string;
    url: string;
    body: unknown;
    authorization: string | null;
}

export interface FetchReply {
    status: number;
    body?: unknown;
    // a text/html answer instead of a JSON body
    text?: string;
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
                body: text ? JSON.parse(text) : undefined,
                authorization: request.headers.get("authorization"),
            };
            calls.push(call);
            const { status, body, text: html } = await reply(call);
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

// ProblemDetails body the backend returns for a Result failure (CustomResults.Problem)
export function problem(status: number, title: string, detail: string) {
    return { type: "https://tools.ietf.org/html/rfc7231", title, status, detail };
}
