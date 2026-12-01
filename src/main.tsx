import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import "./styles.css";

const container = document.getElementById("root");
if (!container) throw new Error("No se encontró el contenedor de Storm.");
createRoot(container).render(<RouterProvider router={getRouter()} />);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
    console.warn("No se pudo activar la apertura sin conexión.", error);
  });
}
