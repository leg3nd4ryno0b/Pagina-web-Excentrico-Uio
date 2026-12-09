import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { restaurante, enlaceWhatsApp } from "@/data/restaurante";

// Chat del sitio. Las respuestas vienen del workflow "Chatbot Excéntrico (web)" en n8n (Claude Haiku 5.5),
// que guarda la clave de la IA en sus credenciales: aquí solo va la URL pública del webhook (VITE_CHAT_URL).
// Si no hay URL o n8n falla, responde sin IA con los datos de restaurante.json.
const URL_CHAT = import.meta.env.VITE_CHAT_URL as string | undefined;

type Boton = { tipo: string; texto: string; url: string };
type Mensaje = { de: "bot" | "yo"; texto: string; botones?: Boton[] };

const MAPA = restaurante.ubicacion.mapa;
const B = {
  carta: { tipo: "carta", texto: "Ver la carta", url: "/carta" },
  whatsapp: { tipo: "whatsapp", texto: "Escribir por WhatsApp", url: enlaceWhatsApp() },
  mapa: { tipo: "mapa", texto: "Cómo llegar", url: MAPA },
  instagram: { tipo: "instagram", texto: "Ver Instagram", url: restaurante.contacto.instagram },
} satisfies Record<string, Boton>;

const SUGERENCIAS = ["¿Qué me recomiendas?", "Horario", "¿Dónde quedan?", "Quiero reservar", "Shows"];

const normalizar = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Respuestas sin IA (si n8n no responde): solo lo confirmado.
function respuestaLocal(texto: string): Mensaje {
  const t = normalizar(texto);
  const h = restaurante.horario.texto;
  if (/horario|abren|abierto|cierran|hora|lunes|domingo/.test(t))
    return { de: "bot", texto: `Abrimos de ${h.charAt(0).toLowerCase() + h.slice(1)}. Domingo y lunes estamos cerrados.`, botones: [B.whatsapp] };
  if (/donde|direccion|ubicacion|llegar|mapa|queda/.test(t))
    return { de: "bot", texto: `Estamos en ${restaurante.ubicacion.calle}, ${restaurante.ubicacion.edificio}, ${restaurante.ubicacion.ciudad}.`, botones: [B.mapa] };
  if (/carta|menu|comida|plato|coctel|precio|cuesta|recomienda/.test(t))
    return { de: "bot", texto: "Toda la carta, con precios, está en la web.", botones: [B.carta] };
  if (/reserv|mesa|cumple/.test(t))
    return { de: "bot", texto: "Las reservas se confirman por WhatsApp. Escríbenos con personas, fecha y hora.", botones: [B.whatsapp] };
  if (/show|musica|banda|piano|dj|evento/.test(t))
    return { de: "bot", texto: "La agenda de shows se publica en Instagram.", botones: [B.instagram, B.whatsapp] };
  return { de: "bot", texto: "No tengo ese dato confirmado y prefiero no inventarlo. Escríbenos por WhatsApp y te ayudamos.", botones: [B.whatsapp] };
}

function idSesion() {
  const k = "excentrico-chat-sesion";
  let id = sessionStorage.getItem(k);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(k, id);
  }
  return id;
}

async function preguntarIA(mensaje: string): Promise<Mensaje> {
  if (!URL_CHAT) return respuestaLocal(mensaje);
  try {
    const r = await fetch(URL_CHAT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensaje: mensaje.slice(0, 500), sesion: idSesion() }),
      signal: AbortSignal.timeout(25000),
    });
    if (!r.ok) throw new Error(String(r.status));
    const j = (await r.json()) as { respuesta?: string; botones?: Boton[] };
    if (!j.respuesta) throw new Error("vacía");
    // Solo se aceptan enlaces conocidos (la carta interna, WhatsApp, Maps, Instagram).
    const botones = (j.botones ?? []).filter(
      (b) => b.url === "/carta" || /^https:\/\/(wa\.me|www\.google\.com\/maps|www\.instagram\.com)\//.test(b.url),
    );
    return { de: "bot", texto: j.respuesta, botones };
  } catch {
    return respuestaLocal(mensaje);
  }
}

export default function Asistente() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    { de: "bot", texto: "¡Hola! Soy el asistente de Excéntrico 🍸 Pregúntame por la carta y sus precios, el horario, cómo llegar, los shows o cómo reservar." },
  ]);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const lanzador = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, pensando]);

  useEffect(() => {
    if (abierto) entrada.current?.focus();
  }, [abierto]);

  const cerrar = () => {
    setAbierto(false);
    requestAnimationFrame(() => lanzador.current?.focus());
  };

  const enviar = async (q: string) => {
    const limpio = q.trim();
    if (!limpio || pensando) return;
    setTexto("");
    setMensajes((m) => [...m, { de: "yo", texto: limpio }]);
    setPensando(true);
    const respuesta = await preguntarIA(limpio);
    setMensajes((m) => [...m, respuesta]);
    setPensando(false);
  };

  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    enviar(texto);
  };

  return (
    <>
      {!abierto && (
        <button ref={lanzador} className="chat-launcher" type="button" aria-haspopup="dialog" onClick={() => setAbierto(true)}>
          <span className="chat-launcher-avatar">
            <img src="/img/cabeza-escultura.png" alt="" />
            <i className="chat-launcher-dot" aria-hidden="true" />
          </span>
          <span className="chat-launcher-texto">
            <strong>¿Te ayudo?</strong>
            <small>Carta · reservas · horarios</small>
          </span>
        </button>
      )}
      {abierto && (
        <div className="chat-panel open" role="dialog" aria-label="Asistente de Excéntrico" onKeyDown={(e) => e.key === "Escape" && cerrar()}>
          <div className="chat-head">
            <img className="chat-avatar" src="/img/cabeza-escultura.png" alt="" />
            <div>
              <strong>Asistente de Excéntrico</strong>
              <span>Responde con la información del local</span>
            </div>
            <button className="chat-close" type="button" aria-label="Cerrar el asistente" onClick={cerrar}>×</button>
          </div>

          <div className="chat-log" ref={log} aria-live="polite">
            {mensajes.map((m, i) => (
              <div key={i} className={"msg " + (m.de === "bot" ? "bot" : "user")}>
                {m.texto}
                {!!m.botones?.length && (
                  <span className="chat-acciones">
                    {m.botones.map((b) =>
                      b.url === "/carta" ? (
                        <Link key={b.tipo} to="/carta" onClick={cerrar}>{b.texto}</Link>
                      ) : (
                        <a key={b.tipo} href={b.url} target="_blank" rel="noopener">{b.texto}</a>
                      ),
                    )}
                  </span>
                )}
              </div>
            ))}
            {pensando && (
              <div className="msg bot chat-escribiendo" aria-label="El asistente está escribiendo">
                <span /><span /><span />
              </div>
            )}
          </div>

          {mensajes.length < 3 && (
            <div className="chat-chips">
              {SUGERENCIAS.map((s) => (
                <button key={s} type="button" onClick={() => enviar(s)}>{s}</button>
              ))}
            </div>
          )}

          <form className="chat-form" onSubmit={alEnviar}>
            <label className="sr-only" htmlFor="chat-input">Escribe tu pregunta</label>
            <input
              id="chat-input"
              ref={entrada}
              autoComplete="off"
              maxLength={500}
              placeholder="Escribe tu pregunta"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
            <button type="submit" aria-label="Enviar pregunta" disabled={pensando}>➤</button>
          </form>
          <p className="chat-aviso">Las reservas se confirman por WhatsApp.</p>
        </div>
      )}
    </>
  );
}
