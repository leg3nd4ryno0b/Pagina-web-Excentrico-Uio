import { useEffect } from "react";
import { Link } from "react-router-dom";
import Cabecera from "@/components/Cabecera";
import PieDePagina from "@/components/PieDePagina";
import IndiceLateral from "@/components/IndiceLateral";
import Portada from "@/components/secciones/Portada";
import Visita from "@/components/secciones/Visita";
import Horarios from "@/components/secciones/Horarios";
import Nosotros from "@/components/secciones/Nosotros";
import CartaAdelanto from "@/components/secciones/CartaAdelanto";
import Mixologia from "@/components/secciones/Mixologia";
import Shows from "@/components/secciones/Shows";
import Reserva from "@/components/secciones/Reserva";
import Cierre from "@/components/secciones/Cierre";
import { restaurante } from "@/data/restaurante";
import { useMovimientoPagina } from "@/lib/movimiento";
import { useDesplazamientoSereno } from "@/lib/desplazamientoSereno";

export default function Inicio() {
  useMovimientoPagina();
  useDesplazamientoSereno();
  // Desplazamiento "sereno" en computadora: cada gesto de rueda o trackpad lleva a la sección siguiente
  // (reactivado y más rápido el 2026-12-15; en pantallas táctiles sigue el encaje nativo).
  // Se usa el encaje nativo del navegador (html.encaje en sitio.css), igual en computadora y teléfono.
  useEffect(() => {
    document.title = "Excéntrico UIO · Rooftop, restaurante y piano bar en La Pradera, Quito";
    // Encaje por pantallas: solo en el inicio (la carta es una lista larga y se recorre libre).
    document.documentElement.classList.add("encaje");
    return () => document.documentElement.classList.remove("encaje");
  }, []);

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Cabecera />
      <IndiceLateral />
      <main id="contenido">
        <Portada />
        {/* Después del arco, primero la historia; luego cómo llegar y los horarios */}
        <CartaAdelanto />
        <Mixologia />
        <Shows />
        <Nosotros />
        <Visita />
        <Horarios />
        <Reserva />
        <Cierre />
      </main>
      <PieDePagina />
      <nav className="action-bar" aria-label="Acciones rápidas">
        <a href="#reservar">Reservar</a>
        <Link to="/carta">Carta</Link>
        <a href="#visita">Llegar</a>
        <a href={restaurante.contacto.telefono_enlace}>Llamar</a>
      </nav>
    </>
  );
}
