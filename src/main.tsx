/**
 * Code Empire - Application entry
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { loadContent } from "@/lib/content";
import "./styles/index.css";

loadContent()
  .catch((error) => console.error(error))
  .then(() => import("./App"))
  .then(({ default: App }) => {
    createRoot(document.getElementById("root")!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
