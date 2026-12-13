//TopNavMenu.test.tsx

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { createTestStore } from "./testUtils/testStore";
import TopNavMenu from "./TopNavMenu";

describe("TopNavMenu", () => {
    it("toggles the side menu with the menu button", async () => {
        const store = createTestStore();
        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={["/"]}>
                    <TopNavMenu />
                </MemoryRouter>
            </Provider>
        );

        const before = store.getState().navMenuState.active;
        await userEvent.click(screen.getByRole("button", { name: "მენიუ" }));

        expect(store.getState().navMenuState.active).toBe(!before);
    });
});
