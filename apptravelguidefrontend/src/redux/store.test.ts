//store.test.ts

import { afterEach, describe, expect, it, vi } from "vitest";

// Redux Toolkit reads the devtools extension once, when it is loaded. vi.hoisted runs before the imports of this
// file, so the extension below is the one the store sees.
const devToolsCompose = vi.hoisted(() => {
    type Enhancer = (next: unknown) => unknown;
    const compose = (...enhancers: Enhancer[]) =>
        enhancers.length === 0
            ? (next: unknown) => next
            : enhancers.reduce((outer, inner) => (next: unknown) => outer(inner(next)));
    const extension = vi.fn(() => compose);
    (window as unknown as Record<string, unknown>).__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ = extension;
    return extension;
});

// store.ts configures the store when the module is evaluated, so every test takes a fresh copy of it
async function freshStore() {
    vi.resetModules();
    const { store } = await import("./store");
    return store;
}

afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    devToolsCompose.mockClear();
});

describe("store", () => {
    it("holds the state of every api and slice of appcarcass and of the project apis", async () => {
        const store = await freshStore();

        expect(Object.keys(store.getState()).sort()).toEqual(
            [
                "alertState",
                // the reducer path of authenticationApi
                "api",
                "appParametersState",
                "dataTypesApi",
                "dataTypesState",
                "masterDataState",
                "masterdataApi",
                "navMenuState",
                "rightsApi",
                "rightsState",
                "routesApi",
                "userRightsApi",
                "userState",
                "visitsApi",
            ].sort()
        );
    });

    // Redux Toolkit checks every action and the whole state in development unless the check is switched off;
    // the mutations of appcarcass pass navigate in their arguments
    it("does not check the actions and the state for values that cannot be serialized", async () => {
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const store = await freshStore();

        store.dispatch({ type: "test/withFunction", payload: { onDone: () => undefined } });

        expect(consoleError).not.toHaveBeenCalled();
    });

    it("does not use the Redux devtools outside development", async () => {
        await freshStore();

        expect(devToolsCompose).not.toHaveBeenCalled();
    });

    it("uses the Redux devtools in development", async () => {
        vi.stubEnv("NODE_ENV", "development");

        await freshStore();

        expect(devToolsCompose).toHaveBeenCalled();
    });
});
