import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

const el = document.getElementById("root")!;
// pages are prerendered for search engines (scripts/seo.mjs); the app draws over that
el.textContent = "";
const root = createRoot(el);
flushSync(() =>
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  )
);
el.removeAttribute("data-prerender");
