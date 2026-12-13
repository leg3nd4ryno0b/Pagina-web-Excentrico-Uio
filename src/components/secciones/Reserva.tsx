import Foto from "@/components/Foto";
import { useRef, useState, type FormEvent } from "react";
import { restaurante, enlaceWhatsApp } from "@/data/restaurante";

type Campo = "nombre" | "fecha" | "hora" | "personas";
type Errores = Partial<Record<Campo, string>>;

const hoyISO = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

// Días y horas en que se puede reservar, según restaurante.json → horario.
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const { horario } = restaurante;
const diasAbiertos = new Set(horario.dias_abiertos.map((d) => DIAS.indexOf(d)));
const aMinutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const ABRE = aMinutos(horario.abre);
// Las horas después de medianoche cuentan como parte de la misma noche (+24 h).
const absoluto = (min: number) => (min < ABRE ? min + 1440 : min);
const LIMITE = absoluto(aMinutos(horario.limite_reserva));
const HORAS: string[] = [];
for (let m = ABRE; m <= LIMITE; m += 30) {
  const r = m % 1440;
  HORAS.push(String(Math.floor(r / 60)).padStart(2, "0") + ":" + String(r % 60).padStart(2, "0"));
}
const diaDe = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
};
const ahoraMin = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

export default function Reserva() {
  const form = useRef<HTMLFormElement>(null);
  const [errores, setErrores] = useState<Errores>({});
  const [fecha, setFecha] = useState("");
  const [enviado, setEnviado] = useState<null | { enlace: string; filas: [string, string][]; bloqueado: boolean }>(null);
  const resumen = useRef<HTMLDivElement>(null);
  const [personas, setPersonas] = useState(2);
  const minimo = hoyISO();
  // Si la fecha es hoy, solo las horas que aún no pasaron
  const horas = fecha === minimo ? HORAS.filter((h) => absoluto(aMinutos(h)) > ahoraMin()) : HORAS;

  function enviar(e: FormEvent) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form.current!)) as Record<string, string>;
    const n = Number(d.personas);
    const nuevos: Errores = {};
    if (d.nombre.trim().length < 2) nuevos.nombre = "Escribe tu nombre.";
    if (!d.fecha || d.fecha < minimo) nuevos.fecha = "Elige una fecha desde hoy.";
    else if (!diasAbiertos.has(diaDe(d.fecha))) nuevos.fecha = "Abrimos de martes a sábado.";
    if (!d.hora || !horas.includes(d.hora)) nuevos.hora = "Elige una hora de la lista.";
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
      "Hora: " + d.hora + (absoluto(aMinutos(d.hora)) >= 1440 ? " (madrugada)" : ""),
      "Personas: " + n,
      "Piso: " + d.piso,
    ];
    if (d.celebracion) lineas.push("Celebro un cumpleaños o aniversario.");
    if (d.nota?.trim()) lineas.push("Nota: " + d.nota.trim());
    const enlace = enlaceWhatsApp(lineas.join("\n"));
    const filas: [string, string][] = [
      ["Fecha", `${dd}/${m}/${y}`],
      ["Hora", d.hora],
      ["Personas", String(n)],
      ["Piso", d.piso],
    ];
    // En el teléfono se abre la app en la misma pestaña; en la computadora, en una nueva.
    // Si el navegador bloquea la ventana nueva, el resumen lo dice y deja el botón a mano.
    // (Sin "noopener" en window.open para poder saber si se abrió; se corta opener a mano.)
    let bloqueado = false;
    if (window.matchMedia("(pointer: coarse)").matches) window.location.href = enlace;
    else {
      const ventana = window.open(enlace, "_blank");
      if (ventana) ventana.opener = null;
      else bloqueado = true;
    }
    setEnviado({ enlace, filas, bloqueado });
    requestAnimationFrame(() => resumen.current?.focus());
  }

  const campo = (id: Campo) => ({
    name: id,
    id: "r-" + id,
    "aria-invalid": Boolean(errores[id]),
    "aria-describedby": errores[id] ? "e-" + id : undefined,
  });
  const error = (id: Campo) => <p className="field-error" id={"e-" + id} role="alert">{errores[id]}</p>;

  return (
    <section id="reservar">
      <div className="wrap booking-grid">
        <div className="reserva-cabeza">
          <h2 className="section-title">Reserva tu mesa por WhatsApp</h2>
          <p className="lead reserva-lead">
            Llena tus datos y se abrirá WhatsApp con el mensaje listo para enviar al {restaurante.contacto.telefono}.
            ¿Celebras algo? Márcalo y el equipo lo tendrá en cuenta.
          </p>
          {/* La puerta del local: la foto de la fachada, de frente, junto al formulario */}
          <Foto
            arco
            className="reserva-foto"
            src="/img/fachada.webp"
            ancho={574}
            alto={1020}
            sizes="(max-width: 860px) 30vw, 22vw"
            alt="Entrada de Excéntrico Rooftop de noche: puertas de vidrio con franjas de luz bajo el logo iluminado"
          />
        </div>
        {enviado && (
          <div className="reserva-resumen" ref={resumen} tabIndex={-1} role="status">
            <p className="reserva-resumen-titulo">
              {enviado.bloqueado ? "Tu navegador no abrió WhatsApp" : "Tu mensaje está listo en WhatsApp"}
            </p>
            <dl>
              {enviado.filas.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            <p className="form-note">Envíalo y la reserva queda confirmada cuando el equipo te responda.</p>
            <div className="reserva-resumen-acciones">
              <a className="btn btn-primary" href={enviado.enlace} target="_blank" rel="noopener">Abrir WhatsApp</a>
              <a className="btn btn-ghost" href={restaurante.contacto.telefono_enlace}>Llamar</a>
              <button type="button" className="link-draw reserva-cambiar" onClick={() => setEnviado(null)}>Cambiar datos</button>
            </div>
          </div>
        )}
        <form className="booking-form" ref={form} noValidate onSubmit={enviar} hidden={Boolean(enviado)}>
          <div className="field full">
            <label htmlFor="r-nombre">Tu nombre</label>
            <input {...campo("nombre")} autoComplete="name" required />
            {error("nombre")}
          </div>
          <div className="field">
            <label htmlFor="r-fecha">Fecha <span className="field-ayuda">· martes a sábado</span></label>
            <input
              {...campo("fecha")}
              type="date"
              min={minimo}
              required
              onChange={(e) => {
                const v = e.target.value;
                setFecha(v);
                // Avisar en el momento si el día está cerrado, sin esperar a enviar
                setErrores((prev) => ({ ...prev, fecha: v && !diasAbiertos.has(diaDe(v)) ? "Ese día no abrimos: elige de martes a sábado." : undefined }));
              }}
            />
            {error("fecha")}
          </div>
          <div className="field">
            <label htmlFor="r-hora">Hora</label>
            <select {...campo("hora")} required defaultValue="">
              <option value="" disabled>Elige</option>
              {horas.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
            {error("hora")}
          </div>
          <div className="field">
            <label htmlFor="r-personas">Personas</label>
            <input {...campo("personas")} type="number" min={1} max={40} defaultValue={2} inputMode="numeric" required onChange={(e) => setPersonas(Number(e.target.value))} />
            {error("personas")}
            {personas > 12 && (
              <p className="field-ayuda">
                ¿Un grupo grande?{" "}
                <a href={enlaceWhatsApp(`Hola, quiero cotizar un evento en Excéntrico para ${personas} personas.`)} target="_blank" rel="noopener">Cotiza un evento privado</a>.
              </p>
            )}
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
          <details className="field full nota-opcional">
            <summary>Añadir una nota (opcional)</summary>
            <label htmlFor="r-nota" className="sr-only">Algo más que debamos saber</label>
            <textarea id="r-nota" name="nota" placeholder="Algo más que debamos saber" />
          </details>
          <button className="btn btn-primary" type="submit">Reservar por WhatsApp</button>
          <p className="form-note">La reserva queda confirmada cuando el equipo te responde por WhatsApp.</p>
        </form>
      </div>
    </section>
  );
}
