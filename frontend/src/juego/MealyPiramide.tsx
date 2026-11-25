/**
 * La Mealy de movimiento dibujada con la forma de la pirámide: el estado q_i
 * va donde está el cubo i (posiciones de /api/piramide). Se resaltan el estado
 * actual y el último salto; desde el estado actual se ven las cuatro
 * transiciones posibles, y las que dan salida X salen hacia afuera en rojo.
 */

import type { EstadoPartida, Maquina, Paso, Piramide } from "../api/cliente";
import { useId } from "react";
import { type Estilo, type Punto, urlMarcador } from "./aristas";
import { Marcadores, Rotulo } from "./Grafo";

const SEP_X = 52;     // distancia horizontal entre estados vecinos
const SEP_Y = 31;     // distancia entre filas
const RADIO = 11.5;
const MARGEN = 34;
// Cómo cambia (fila, columna) con cada tecla, igual que en backend/automatas/piramide.py.
const DESPLAZAMIENTOS: Record<string, [number, number]> = { w: [-1, 0], a: [-1, -1], s: [1, 0], d: [1, 1] };

/** q_i es el estado de Q*bert sobre el cubo i (sección 4.2 del informe). */
const cuboDe = (estado: string) => Number(estado.slice(1));

export function MealyPiramide({ piramide, mov, estado, ultimoSalto }: {
  piramide: Piramide; mov: Maquina; estado: EstadoPartida; ultimoSalto: Paso | null;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const url = (estilo: Estilo) => urlMarcador(id, estilo);
  const ancho = 400;
  const alto = MARGEN * 2 + (piramide.filas - 1) * SEP_Y;
  const pos = new Map<number, Punto & { fila: number; columna: number }>(piramide.cubos.map((c) => [
    c.numero, { x: ancho / 2 + (c.columna - c.fila / 2) * SEP_X, y: MARGEN + c.fila * SEP_Y, fila: c.fila, columna: c.columna },
  ]));
  const f = mov.f as Record<string, Record<string, string>>;
  const g = mov.g as Record<string, Record<string, string>>;
  const actual = estado.estado_movimiento;
  const ultimo = ultimoSalto?.movimiento ?? null;

  /** Flecha entre dos estados vecinos, corrida un poco a su derecha para que ida y vuelta no se pisen. */
  const flecha = (desde: Punto, hasta: Punto, estilo: Estilo, rotulo: string, lado: number, clave: string) => {
    const dx = hasta.x - desde.x, dy = hasta.y - desde.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    const ox = -uy * 3.5, oy = ux * 3.5;
    const sx = desde.x + ux * (RADIO + 1) + ox, sy = desde.y + uy * (RADIO + 1) + oy;
    const ex = hasta.x - ux * (RADIO + 2) + ox, ey = hasta.y - uy * (RADIO + 2) + oy;
    return (
      <g key={clave}>
        <path className={`arista arista-${estilo}`} markerEnd={url(estilo)} d={`M${sx},${sy} L${ex},${ey}`} />
        <Rotulo x={(sx + ex) / 2 + lado * 15} y={(sy + ey) / 2 + 3} texto={rotulo} estilo={estilo} />
      </g>
    );
  };

  /** Flecha corta hacia afuera de la pirámide: la transición con salida X. */
  const haciaAfuera = (desde: Punto, tecla: string, estilo: Estilo, clave: string) => {
    const [df, dc] = DESPLAZAMIENTOS[tecla];
    const vx = (dc - df / 2) * SEP_X, vy = df * SEP_Y, l = Math.hypot(vx, vy), ux = vx / l, uy = vy / l;
    const sx = desde.x + ux * (RADIO + 1), sy = desde.y + uy * (RADIO + 1);
    const ex = desde.x + ux * (RADIO + 15), ey = desde.y + uy * (RADIO + 15);
    return (
      <g key={clave}>
        <path className={`arista arista-${estilo} punteada`} markerEnd={url(estilo)} d={`M${sx},${sy} L${ex},${ey}`} />
        <Rotulo x={ex + ux * 12} y={ey + uy * 8 + 3} texto={`${tecla}/X`} estilo={estilo} />
      </g>
    );
  };

  const lado = (tecla: string) => (DESPLAZAMIENTOS[tecla][1] - DESPLAZAMIENTOS[tecla][0] / 2 > 0 ? 1 : -1);
  const p = (estadoMov: string) => pos.get(cuboDe(estadoMov))!;

  return (
    <svg className="grafo mealy" viewBox={`0 0 ${ancho} ${alto}`} role="img"
      aria-label={`Máquina de movimiento: Q*bert en ${actual}`}>
      <Marcadores id={id} />
      {/* La estructura de la pirámide, muy tenue. */}
      {[...pos.entries()].flatMap(([i, a]) => ["s", "d"].map((t) => {
        const destino = f[`q${i}`]?.[t];
        if (!destino || g[`q${i}`][t] === "X") return null;
        const b = p(destino);
        return <line key={`${i}${t}`} className="trama" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
      }))}
      {[...pos.entries()].map(([i, a]) => (
        <g key={i} className={`q${i}` === actual ? "estado estado-actual" : "estado"}>
          <circle cx={a.x} cy={a.y} r={RADIO} className="circulo" />
          <text x={a.x} y={a.y + 3.2} textAnchor="middle" className="nombre nombre-chico">q{i}</text>
        </g>
      ))}
      {/* Lo que puede hacer desde el estado actual. */}
      {mov.sigma_e.map((t) => g[actual]?.[t] === "X"
        ? haciaAfuera(p(actual), t, "caida", `op-${t}`)
        : flecha(p(actual), p(f[actual][t]), "opcion", `${t}/${g[actual][t]}`, lado(t), `op-${t}`))}
      {/* Lo último que hizo. */}
      {ultimo && (ultimo.s === "X"
        ? haciaAfuera(p(ultimo.q), ultimo.e, "caidaResaltada", "ultimo")
        : ultimo.q !== ultimo.q_nuevo &&
          flecha(p(ultimo.q), p(ultimo.q_nuevo), "resaltada", `${ultimo.e}/${ultimo.s}`, lado(ultimo.e), "ultimo"))}
    </svg>
  );
}
