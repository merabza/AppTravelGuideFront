//Home.test.tsx

import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { describe, expect, it } from "vitest";
import { EAlertKind } from "../appcarcass/redux/slices/alertSlice";
import { createTestStore } from "../testUtils/testStore";
import Home from "./Home";

describe("Home", () => {
    it("greets the user", () => {
        render(
            <Provider store={createTestStore()}>
                <Home />
            </Provider>
        );

        expect(screen.getByRole("heading", { name: "გამარჯობა" })).toBeInTheDocument();
    });

    it("shows the loading problem instead of the greeting", () => {
        const store = createTestStore({
            alerts: { [EAlertKind.ApiLoad]: [{ errorCode: "ServerError", errorMessage: "სერვერი არ პასუხობს" }] },
        });
        render(
            <Provider store={store}>
                <Home />
            </Provider>
        );

        expect(screen.getByText("ჩატვირთვის პრობლემა")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "გამარჯობა" })).not.toBeInTheDocument();
    });
});
