import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { z } from "zod";
import { DatabaseGate } from "./components/DatabaseGate";
import "./styles.css";

// Zod darf kein new Function() probieren: unter der strikten CSP (ohne unsafe-eval)
// würde der Probelauf als securitypolicyviolation gemeldet.
z.config({ jitless: true });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DatabaseGate />
  </StrictMode>
);
