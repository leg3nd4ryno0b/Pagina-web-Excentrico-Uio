import { useRef, useState, type FormEvent } from "react";
import { restaurante, enlaceWhatsApp } from "@/data/restaurante";
import { pantalla } from "@/lib/utils";

type Campo = "nombre" | "fecha" | "hora" | "personas";
type Errores = Partial<Record<Campo, string>>;

const hoyISO = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export default function Reserva() {
  const form = useRef<HTMLFormElement>(null);
  const [errores, setErrores] = useState<Errores>({});
  const minimo = hoyISO();

  function enviar(e: FormEvent) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form.current!)) as Record<string, string>;
    const n = Number(d.personas);
    const nuevos: Errores = {};
    if (d.nombre.trim().length < 2) nuevos.nombre = "Escribe tu nombre.";
    if (!d.fecha || d.fecha < minimo) nuevos.fecha = "Elige una fecha desde hoy.";
    if (!d.hora) nuevos.hora = "Elige una hora.";
    if (!(n >= 1 && n <= 40)) nuevos.personas = "Indica entre 1 y 40 personas.";
    setErrores(nuevos);
    const primero = Object.keys(nuevos)[0];
    if (primero) {
      form.current?.querySelector<HTMLElement>(`[name=${primero}]`)?.focus();
      return;
    }
    const [y, m, dd] = d.fecha.split("-");
    const lineas = [
      "Hola, quiero reservar una mesa en Excéntrico.",
      "Nombre: " + d.nombre.trim(),
      `Fecha: ${dd}/${m}/${y}`,
      "Hora: " + d.hora,
      "Personas: " + n,
      "Piso: " + d.piso,
    ];
    if (d.celebracion) lineas.push("Celebro un cumpleaños o aniversario.");
    if (d.nota?.trim()) lineas.push("Nota: " + d.nota.trim());
    window.open(enlaceWhatsApp(lineas.join("\n")), "_blank", "noopener");
  }

  const campo = (id: Campo) => ({
    name: id,
    id: "r-" + id,
    "aria-invalid": Boolean(errores[id]),
    "aria-describedby": errores[id] ? "e-" + id : undefined,
  });
  const error = (id: Campo) => <p className="field-error" id={"e-" + id} role="alert">{errores[id]}</p>;

  return (
    <section id="reservar" style={pantalla}>
      <div className="wrap booking-grid">
        <div>
          <p className="eyebrow">Reservas</p>
          <h2 className="section-title">Reserva tu mesa por WhatsApp</h2>
          <p className="lead" style={{ marginTop: 20 }}>
            Llena tus datos y se abrirá WhatsApp con el mensaje listo para enviar al {restaurante.contacto.telefono}.
            ¿Celebras algo? Márcalo y el equipo lo tendrá en cuenta.
          </p>
        </div>
        <form className="booking-form" ref={form} noValidate onSubmit={enviar}>
          <div className="field full">
            <label htmlFor="r-nombre">Tu nombre</label>
            <input {...campo("nombre")} autoComplete="name" required />
            {error("nombre")}
          </div>
          <div className="field">
            <label htmlFor="r-fecha">Fecha</label>
            <input {...campo("fecha")} type="date" min={minimo} required />
            {error("fecha")}
          </div>
          <div className="field">
            <label htmlFor="r-hora">Hora</label>
            <input {...campo("hora")} type="time" required />
            {error("hora")}
          </div>
          <div className="field">
            <label htmlFor="r-personas">Personas</label>
            <input {...campo("personas")} type="number" min={1} max={40} defaultValue={2} inputMode="numeric" required />
            {error("personas")}
          </div>
          <div className="field">
            <label htmlFor="r-piso">Piso</label>
            <select id="r-piso" name="piso">
              <option>Sin preferencia</option>
              <option>Piso 10 · barra y acróbatas</option>
              <option>Piso 11 · piano y esculturas</option>
            </select>
          </div>
          <div className="field full">
            <label className="check">
              <input type="checkbox" name="celebracion" /> Celebro un cumpleaños o aniversario
            </label>
          </div>
          <div className="field full">
            <label htmlFor="r-nota">Algo más que debamos saber (opcional)</label>
            <textarea id="r-nota" name="nota" />
          </div>
          <button className="btn btn-primary" type="submit">Enviar reserva por WhatsApp</button>
          <p className="form-note">La reserva queda confirmada cuando el equipo te responde por WhatsApp.</p>
        </form>
      </div>
    </section>
  );
}
