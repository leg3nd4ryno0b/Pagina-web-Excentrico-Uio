import { Link } from "react-router-dom";
import { restaurante } from "@/data/restaurante";

export default function PieDePagina({ enCarta = false }: { enCarta?: boolean }) {
  const { contacto, ubicacion } = restaurante;
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-row">
          <p>
            {enCarta
              ? `Excéntrico UIO · ${ubicacion.calle}, ${ubicacion.sector}, ${ubicacion.ciudad}`
              : "Excéntrico UIO · Rooftop, restaurante y piano bar · Quito"}
          </p>
          <div className="footer-links">
            {enCarta && <Link className="link-draw" to="/#reservar">Reservar otra visita</Link>}
            <a className="link-draw" href={contacto.instagram} target="_blank" rel="noopener">Instagram</a>
            {!enCarta && (
              <>
                <a className="link-draw" href={contacto.tiktok} target="_blank" rel="noopener">TikTok</a>
                <Link className="link-draw" to="/carta">La carta</Link>
              </>
            )}
          </div>
        </div>
        <p className="credits">
          Fotografías del local: <span className="pending">[completar: autor y permiso de uso]</span>
        </p>
      </div>
    </footer>
  );
}
