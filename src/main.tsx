import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ElementsProvider } from "@atomicjolt/atomic-elements";
import { App } from "./App";
import { theme } from "./theme";
import "./app.css";

const SCHEME_KEY = "demo-color-scheme";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ElementsProvider
      theme={theme}
      applyDefaultStyles
      defaultColorScheme={localStorage.getItem(SCHEME_KEY) ?? "light"}
      onColorSchemeChange={(next) => localStorage.setItem(SCHEME_KEY, next)}
    >
      <App />
    </ElementsProvider>
  </StrictMode>,
);
