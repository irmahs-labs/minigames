import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { APP_NAME } from "./src/lib/brand.ts";
import { linkPreviews } from "./src/lib/link-preview.ts";
import { PREVIEWS } from "./src/previews.ts";

export default defineConfig({
  plugins: [
    react(),
    // The tab title comes from the same constant as the in-app name, written
    // into the HTML itself so it is right before any script runs.
    {
      name: "app-name",
      transformIndexHtml: {
        handler: (html) => html.replaceAll("%APP_NAME%", APP_NAME),
        order: "pre",
      },
    },
    // Each game's and quiz's own HTML, with its own link preview
    linkPreviews(PREVIEWS),
  ],
  server: {
    // `npm run dev:api` serves /api and /ws on 3002; the browser only ever
    // sees 5173, so the session cookie and every request stay same-origin,
    // as in production.
    proxy: {
      "/api": "http://localhost:3002",
      "/ws": { target: "ws://localhost:3002", ws: true },
    },
  },
  test: {
    environment: "jsdom",
  },
});
