import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import { I18nProvider } from "react-aria-components";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import "./index.css";

// Preserva links antigos (#calculadora, #diluicao, #precos).
function normalizeLegacyHash() {
  const raw = window.location.hash;
  if (!raw) return;
  const route = raw.replace(/^#\/?/, "");
  if (route === "calculadora") {
    window.history.replaceState(null, "", "#/");
  } else if (route === "diluicao" || route === "precos") {
    window.history.replaceState(null, "", `#/${route}`);
  }
}

normalizeLegacyHash();

registerSW({ immediate: true });

const root = document.getElementById("root");

if (!root) throw new Error("Elemento #root não encontrado.");

createRoot(root).render(
  <StrictMode>
    <I18nProvider locale="pt-BR">
      <HashRouter>
        <App />
      </HashRouter>
    </I18nProvider>
  </StrictMode>,
);
