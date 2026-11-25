/**
 * HUD sobre la pirámide, al estilo de un arcade: puntaje, vidas, nivel,
 * avance de los 28 cubos y el color al que hay que cambiarlos.
 */

import type { EstadoPartida } from "../api/cliente";
import { COLORES } from "./colores";

const seisCifras = (n: number) => String(n).padStart(6, "0");

/** Un cubo chico en isométrica, para el indicador de color objetivo. */
function CuboObjetivo({ color }: { color: string }) {
  return (
    <svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true">
      <polygon points="17,3 31,10 17,17 3,10" fill={color} />
      <polygon points="3,10 17,17 17,31 3,24" className="cara-izq" />
      <polygon points="31,10 17,17 17,31 31,24" className="cara-der" />
    </svg>
  );
}

export function Hud({ estado, puntaje, mejorPuntaje, errorPuntaje }: {
  estado: EstadoPartida; puntaje: number; mejorPuntaje: number; errorPuntaje: string | null;
}) {
  const objetivo = estado.colores_nivel.find((c) => c.objetivo);
  const total = estado.estados_cubos.length;
  return (
    <div className="hud">
      <div>
        <span className="hud-rotulo">1UP</span>
        <span className="hud-valor" aria-live="polite" aria-label={`Puntaje ${puntaje}`}>{seisCifras(puntaje)}</span>
        <div className="vidas-iconos" aria-label={`${estado.vidas} vidas`}>
          {[0, 1, 2].map((i) => <span key={i} className={i < estado.vidas ? "vida" : "vida perdida"} />)}
        </div>
      </div>
      <div className="hud-centro">
        <span className="hud-rotulo">Nivel {estado.nivel}</span>
        <div className="avance" aria-label={`${estado.cubos_en_objetivo} de ${total} cubos en el objetivo`}>
          {estado.estados_cubos.map((q, i) => <i key={i} className={q === objetivo?.estado ? "listo" : undefined} />)}
        </div>
      </div>
      <div className="hud-derecha">
        <span className="hud-rotulo">Cambiar a</span>
        {objetivo && (
          <div className="objetivo" aria-label={`Color objetivo ${objetivo.color}`}>
            <span className="parpadeo">▶</span>
            <CuboObjetivo color={COLORES[objetivo.color]} />
            <span className="parpadeo">◀</span>
          </div>
        )}
        <span className="hud-rotulo chico">Récord {seisCifras(mejorPuntaje)}</span>
        {errorPuntaje && <span className="error-puntaje" role="alert">{errorPuntaje}</span>}
      </div>
    </div>
  );
}
