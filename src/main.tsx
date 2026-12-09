import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./index.css";
import Inicio from "@/pages/Inicio";
import Carta from "@/pages/Carta";
// El chat con IA (src/components/Asistente.tsx) está quitado de la página; el código se conserva.

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        {/* La carta que abre el QR de cada mesa: /carta?mesa=12 */}
        <Route path="/carta" element={<Carta />} />
        <Route path="*" element={<Inicio />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
