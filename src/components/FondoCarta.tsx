// Fondo elegido por la clienta para la sección de la carta (opción A):
// manchas de luz vino y dorado que se mueven despacio, como la luz del local (sin azul ni verde desde 2026-12-07).
export default function FondoCarta() {
  return (
    <div className="fondo-aurora" aria-hidden="true">
      <span className="mancha m1" />
      <span className="mancha m2" />
      <span className="mancha m3" />
      <span className="mancha m4" />
      <span className="grano" />
    </div>
  );
}
