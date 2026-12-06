import { useEffect, useState } from "react";
import { restaurante } from "@/data/restaurante";
import Spotlight from "@/components/ui/spotlight";

// Horarios: la palabra HORARIOS en vertical (como en la pieza de Instagram del local) y la lista de días.
// Marca la noche de hoy y dice si el local está abierto ahora, con la hora de Quito.
// Fuente del horario: restaurante.json → horario.fuente.

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const SEMANA = [2, 3, 4, 5, 6, 0, 1]; // de martes a lunes, para empezar por el primer día abierto

const aMinutos = (h: string) => {
  const [hh, mm] = h.split(":").map(Number);
  return hh * 60 + mm;
};

function ahoraEnQuito() {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Guayaquil", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const v = (t: string) => partes.find((p) => p.type === t)?.value ?? "";
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(v("weekday"));
  return { dia, minutos: Number(v("hour")) * 60 + Number(v("minute")) };
}

function estado(abiertos: Set<number>, abre: number, cierra: number) {
  const { dia, minutos } = ahoraEnQuito();
  // Antes del cierre de madrugada, la noche en curso es la del día anterior
  const madrugada = minutos < cierra;
  const noche = madrugada ? (dia + 6) % 7 : dia;
  const abierto = madrugada ? abiertos.has(noche) : abiertos.has(dia) && minutos >= abre;
  let proximo = "";
  if (!abierto) {
    if (abiertos.has(dia) && minutos < abre) proximo = "hoy";
    else for (let i = 1; i <= 7; i++) if (abiertos.has((dia + i) % 7)) { proximo = i === 1 ? "mañana" : "el " + DIAS[(dia + i) % 7]; break; }
  }
  return { noche, abierto, proximo };
}

export default function Horarios() {
  const { horario } = restaurante;
  const abiertos = new Set(horario.dias_abiertos.map((d) => DIAS.indexOf(d)));
  const abre = aMinutos(horario.abre);
  const cierra = aMinutos(horario.cierra);

  const [ahora, setAhora] = useState(() => estado(abiertos, abre, cierra));
  useEffect(() => {
    const t = window.setInterval(() => setAhora(estado(abiertos, abre, cierra)), 60_000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <section className="horarios" id="horarios">
      <div className="wrap horarios-grid">
        <p className="horarios-palabra" aria-hidden="true">Horarios</p>
        <div>
          <h2 className="sr-only">Horarios</h2>
          <p className={"horarios-estado" + (ahora.abierto ? " abierto" : "")} aria-live="polite">
            <span className="horarios-punto" aria-hidden="true" />
            {ahora.abierto ? `Abierto ahora · hasta las ${horario.cierra}` : `Cerrado ahora · abrimos ${ahora.proximo} a las ${horario.abre}`}
          </p>
          {/* Luz dorada que sigue al cursor sobre la lista de días */}
          <Spotlight className="horarios-luz" tamano={260}>
          <ul className="horarios-lista">
            {SEMANA.map((d) => {
              const abierto = abiertos.has(d);
              return (
                <li key={d} className={(abierto ? "" : "cerrado") + (d === ahora.noche ? " hoy" : "")}>
                  <span className="horarios-dia">
                    {DIAS[d]}
                    {d === ahora.noche && <small>Hoy</small>}
                  </span>
                  <span className="horarios-hora">{abierto ? `${horario.abre} a ${horario.cierra}` : "Cerrado"}</span>
                </li>
              );
            })}
          </ul>
          </Spotlight>
        </div>
      </div>
    </section>
  );
}
