import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./index.css";
import Inicio from "@/pages/Inicio";
import Carta from "@/pages/Carta";
import Asistente from "@/components/Asistente";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        {/* La carta que abre el QR de cada mesa: /carta?mesa=12 */}
        <Route path="/carta" element={<Carta />} />
        <Route path="*" element={<Inicio />} />
      </Routes>
      <Asistente />
    </BrowserRouter>
  </StrictMode>,
);
