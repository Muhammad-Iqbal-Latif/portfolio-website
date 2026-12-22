import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { useStore } from "./lib/store";

// set capability flags before first paint so CSS never flashes the wrong layout
const { mode, reduced } = useStore.getState();
document.documentElement.dataset.mode = mode;
document.documentElement.dataset.motion = reduced ? "reduced" : "full";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
