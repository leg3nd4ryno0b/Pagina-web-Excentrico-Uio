import TarjetaInclinable from "@/components/ui/tarjeta-inclinable";
import { restaurante, enlaceWhatsApp } from "@/data/restaurante";
import { habituales, recientes, privados, proximos } from "@/data/eventos";

// Eventos: noches habituales, eventos privados y fechas recientes. Fuente: Instagram del local (ver src/data/eventos.ts).
// No hay agenda futura inventada: si no hay próximos eventos confirmados, se invita a ver la agenda en Instagram.
export default function Shows() {
  return (
    <section className="shows eventos" id="shows">
      <div className="wrap eventos-grid">
        <div>
          <p className="eyebrow">Eventos</p>
          <h2 className="section-title">Noches en vivo sobre Quito</h2>
          <p className="lead eventos-lead">
            El piano rojo es el alma de nuestras noches: fuimos los primeros en traer el piano bar a Quito.
          </p>
          <div className="shows-row">
            {/* Tarjetas que se inclinan en 3D hacia el cursor, con brillo (en el celular quedan planas) */}
            {habituales.map((h) => (
              <TarjetaInclinable key={h.titulo}>
                <strong>{h.titulo}</strong>
                <span>{h.texto}</span>
              </TarjetaInclinable>
            ))}
          </div>
          <p className="eventos-tambien">También: tres elencos en rotación, DJ y acrobacia aérea sobre la barra del piso 10.</p>
        </div>

        <aside className="eventos-lado">
          {/* Foto grande de una noche en vivo, con las fechas recientes encima (en el teléfono es el fondo de la sección) */}
          <figure className="eventos-foto">
            <img src="/img/barra-banda.webp" width={1360} height={1020} loading="lazy"
              alt="Noche en vivo en Excéntrico: barra con botellas iluminadas en rojo y una banda tocando al fondo" />
            <figcaption className="eventos-recientes">
              <h3 className="lista-titulo">Así lo vivimos</h3>
              <ul className="eventos-lista">
                {recientes.map((r) => (
                  <li key={r.titulo}>
                    <span className="eventos-cuando">{r.cuando}</span>
                    <a href={r.fuente} target="_blank" rel="noopener">{r.titulo}</a>
                  </li>
                ))}
              </ul>
            </figcaption>
          </figure>
          {proximos.length > 0 && (
            <div className="eventos-bloque">
              <h3 className="lista-titulo">Próximamente</h3>
              <ul className="eventos-lista">
                {proximos.map((p) => (
                  <li key={p.fecha + p.titulo}>
                    <span className="eventos-cuando">{p.fecha}</span>
                    <strong>{p.titulo}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="eventos-privados">
            <h3>Eventos privados y corporativos</h3>
            <p>{privados.texto} <em>{privados.temporada}</em></p>
            <div className="eventos-acciones">
              <a className="btn btn-primary btn-sm" target="_blank" rel="noopener"
                href={enlaceWhatsApp("Hola, quiero cotizar un evento en Excéntrico.")}>
                Cotizar un evento
              </a>
              <a className="btn btn-ghost btn-sm" href={restaurante.contacto.instagram} target="_blank" rel="noopener">
                Agenda en Instagram
              </a>
            </div>
          </div>

        </aside>
      </div>
    </section>
  );
}
