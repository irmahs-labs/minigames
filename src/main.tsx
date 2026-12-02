import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app";

// The fonts are served from this site, never from Google: a request to
// Google Fonts would hand every visitor's address to Google.
import "@fontsource/fredoka/400.css";
import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/nunito-sans/400.css";
import "@fontsource/nunito-sans/700.css";
import "@fontsource/nunito-sans/900.css";
import "./styles.css";

const root = document.querySelector("#root");

if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
