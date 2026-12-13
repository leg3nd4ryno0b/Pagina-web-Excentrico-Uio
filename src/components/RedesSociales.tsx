import { restaurante, enlaceWhatsApp } from "@/data/restaurante";
import { cn } from "@/lib/utils";

// Botones de redes que se expanden: un círculo con el icono que, al pasar el mouse
// (o con el teclado), se estira y muestra el nombre. En pantallas táctiles se ven abiertos.

const iconos = {
  facebook: (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3Z" />
    </svg>
  ),
  instagram: (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  ),
  tiktok: (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.6 3c.3 2.3 1.7 3.9 4 4.1v3.2a7.3 7.3 0 0 1-4-1.2v6.3c0 3.2-2.6 5.6-5.8 5.6A5.6 5.6 0 0 1 5.2 15.4c0-3.4 3-6 6.5-5.5v3.3a2.4 2.4 0 0 0-3.2 2.2 2.3 2.3 0 0 0 2.4 2.3c1.4 0 2.4-.9 2.4-2.6V3h3.3Z" />
    </svg>
  ),
  whatsapp: (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M4.2 19.8 5.3 16A8.2 8.2 0 1 1 8.4 19l-4.2.8Z" />
      <path d="M9.3 8.4c.2-.4.5-.4.8-.4h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .5-.1.6l-.5.6c.6 1.1 1.5 2 2.6 2.6l.6-.5c.2-.2.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.5c0 .3-.1.6-.4.8-.6.4-1.4.6-2.3.3a8.4 8.4 0 0 1-4.9-4.9c-.3-.9-.1-1.7.3-2.3Z" fill="currentColor" stroke="none" />
    </svg>
  ),
};

const redes = [
  { id: "instagram", nombre: "Instagram", href: restaurante.contacto.instagram },
  { id: "facebook", nombre: "Facebook", href: restaurante.contacto.facebook },
  { id: "tiktok", nombre: "TikTok", href: restaurante.contacto.tiktok },
  { id: "whatsapp", nombre: "WhatsApp", href: enlaceWhatsApp() },
] as const;

export default function RedesSociales({ className }: { className?: string }) {
  return (
    <ul className={cn("redes", className)} aria-label="Redes sociales de Excéntrico">
      {redes.map((r) => (
        <li key={r.id}>
          <a className="red" href={r.href} target="_blank" rel="noopener" aria-label={r.nombre}>
            <span className="red-icono" aria-hidden="true">{iconos[r.id]}</span>
            <span className="red-texto" aria-hidden="true">{r.nombre}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
