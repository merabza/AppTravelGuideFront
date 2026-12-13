/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// SPA-ის API-ის მისამართი ფარდობითია (/api/v1): dev-ში Vite მას AppTravelGuide-ის ჰოსტზე (5070) აგზავნის,
// production-ში SPA და API ერთ origin-ზეა (ჰოსტის wwwroot)
const toHost = { target: "http://localhost:5070", changeOrigin: false };

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  envDir: "./",
  // პორტი 5176: GanmartebaGe-ის 5173, errata-ს 5174 და grammar-ის 5175 თავისუფალი რჩება
  server: {
    port: 5176,
    strictPort: true,
    proxy: {
      "/api": { ...toHost, ws: true },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/setupTests.ts"],
  },
});
