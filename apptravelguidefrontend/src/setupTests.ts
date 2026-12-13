//setupTests.ts

import "@testing-library/jest-dom/vitest";
import { library } from "@fortawesome/fontawesome-svg-core";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// App.tsx registers the icons the app uses; pages rendered in tests do not go through App
library.add(fas);

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    localStorage.clear();
});
