// Datos del restaurante tipados. La fuente es restaurante.json (lo que no está confirmado dice [completar: ...]).
import datos from "./restaurante.json";

export type Plato = { nombre: string; descripcion: string; precio: number | null };
export type Categoria = { id: string; nombre: string; nota?: string; platos: Plato[] };

export const restaurante = datos as typeof datos & { menu: Categoria[] };

export const pendiente = (v: unknown) => v == null || v === "" || /\[completar/i.test(String(v));

export const enlaceWhatsApp = (texto?: string) =>
  "https://wa.me/" + restaurante.contacto.whatsapp + (texto ? "?text=" + encodeURIComponent(texto) : "");
