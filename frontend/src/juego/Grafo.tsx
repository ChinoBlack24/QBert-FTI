/**
 * Dibujo de una MEF como grafo en SVG, con la notación del informe:
 * estados en círculos, final con doble círculo, inicial con flecha entrante,
 * aristas rotuladas con la entrada (Moore) o entrada/salida (Mealy).
 * El estado actual va relleno en amarillo y la última transición resaltada.
 * Las posiciones las decide quien lo usa: no hay diagramado automático.
 */

import { useId } from "react";
import { type Arista, type Estilo, estiloDe, type Nodo, urlMarcador } from "./aristas";

/** Puntas de flecha de cada estilo; `id` tiene que ser único en la página (useId). */
export function Marcadores({ id }: { id: string }) {
  return (
    <defs>
      {(["normal", "resaltada", "caida", "caidaResaltada", "opcion"] as const).map((tipo) => (
        <marker key={tipo} id={`${id}-${tipo}`} viewBox="0 0 8 8" refX="7" refY="4"
          markerWidth="5.5" markerHeight="5.5" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className={`punta punta-${tipo}`} />
        </marker>
      ))}
    </defs>
  );
}

/** Texto con contorno del color del fondo, para que se lea sobre las líneas. */
export function Rotulo({ x, y, texto, estilo }: { x: number; y: number; texto: string; estilo: Estilo }) {
  return <text x={x} y={y} className={`rotulo rotulo-${estilo}`} textAnchor="middle">{texto}</text>;
}

export function Grafo({ ancho, alto, radio = 17, nodos, aristas, etiqueta }: {
  ancho: number; alto: number; radio?: number; nodos: Nodo[]; aristas: Arista[]; etiqueta: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const url = (estilo: Estilo) => urlMarcador(id, estilo);
  const porId = new Map(nodos.map((n) => [n.id, n]));

  return (
    <svg className="grafo" viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-label={etiqueta}>
      <Marcadores id={id} />
      {aristas.map((a) => {
        const p = porId.get(a.desde), q = porId.get(a.hasta);
        if (!p || !q) return null;
        const estilo = estiloDe(a);
        const clave = `${a.desde}-${a.hasta}`;
        if (p === q) {
          const s = a.abajo ? 1 : -1, y = p.y + s * radio;
          return (
            <g key={clave}>
              <path className={`arista arista-${estilo}`} markerEnd={url(estilo)}
                d={`M${p.x - 7},${y} C${p.x - 20},${y + s * 28} ${p.x + 20},${y + s * 28} ${p.x + 7},${y}`} />
              <Rotulo x={p.x} y={y + s * 28 + (s > 0 ? 10 : -2)} texto={a.rotulo} estilo={estilo} />
            </g>
          );
        }
        const dx = q.x - p.x, dy = q.y - p.y, largo = Math.hypot(dx, dy), ux = dx / largo, uy = dy / largo;
        const sx = p.x + ux * (radio + 1), sy = p.y + uy * (radio + 1);
        const ex = q.x - ux * (radio + 2), ey = q.y - uy * (radio + 2);
        const curva = a.curva ?? 0;
        const mx = (sx + ex) / 2 - uy * curva, my = (sy + ey) / 2 + ux * curva;
        return (
          <g key={clave}>
            <path className={`arista arista-${estilo}`} markerEnd={url(estilo)} d={`M${sx},${sy} Q${mx},${my} ${ex},${ey}`} />
            <Rotulo x={mx} y={my > (sy + ey) / 2 ? my + 12 : my - 4} texto={a.rotulo} estilo={estilo} />
          </g>
        );
      })}
      {nodos.map((n) => (
        <g key={n.id} className={n.actual ? "estado estado-actual" : "estado"}>
          {n.inicial && <path className="arista arista-normal" markerEnd={url("normal")}
            d={`M${n.x - radio - 15},${n.y} L${n.x - radio - 2},${n.y}`} />}
          <circle cx={n.x} cy={n.y} r={radio} className={n.final ? "circulo final" : "circulo"} />
          {n.final && <circle cx={n.x} cy={n.y} r={radio - 4} className="anillo" />}
          <text x={n.x} y={n.y + 3.6} textAnchor="middle" className="nombre">{n.rotulo}</text>
        </g>
      ))}
    </svg>
  );
}
