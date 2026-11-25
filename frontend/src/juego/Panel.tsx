/**
 * Panel lateral: cada máquina dibujada como grafo, con su estado actual y su
 * propia última transición, y el registro de eventos. Cada tarjeta cambia solo cuando cambia su máquina: los tics de la
 * bola no tapan lo que hizo Q*bert.
 */

import type { ReactNode } from "react";
import type { EstadoPartida, Maquina, Paso, Piramide, Transicion } from "../api/cliente";
import { type Arista, aristasMoore, type Nodo } from "./aristas";
import { Grafo } from "./Grafo";
import { MealyPiramide } from "./MealyPiramide";
import type { Maquinas } from "./useMaquinas";
import type { EntradaRegistro, UltimasTransiciones } from "./useJuego";
import { Registro } from "./Registro";

type Tablas = { f: Record<string, Record<string, string>>; g: Record<string, string> };
const tablas = (m: Maquina) => m as unknown as Tablas;

const flecha = (t: Pick<Transicion, "q" | "e" | "q_nuevo">) => `${t.q} —${t.e}→ ${t.q_nuevo}`;

function Tarjeta({ titulo, detalle, tono, ancha, children }: {
  titulo: ReactNode; detalle: string; tono?: "resaltado" | "caida"; ancha?: boolean; children: ReactNode;
}) {
  return (
    <section className={ancha ? "tarjeta ancha" : "tarjeta"}>
      <header>
        <h3>{titulo}</h3>
        <span className={tono ? `detalle ${tono}` : "detalle"}>{detalle}</span>
      </header>
      {children}
    </section>
  );
}

const Cargando = () => <p className="cargando">cargando tabla…</p>;

/** Estados de una Moore en fila, en el orden de Q. */
function enFila(m: Maquina, actual: string, ancho: number, y: number, rotulo: (q: string) => string): Nodo[] {
  const paso = ancho / m.Q.length;
  return m.Q.map((q, i) => ({
    id: q, rotulo: rotulo(q), x: paso * (i + 0.5) + (m.Q.length <= 3 ? 0 : 6), y,
    actual: q === actual, final: m.finales.includes(q), inicial: q === m.q0 && m.Q.length > 3,
  }));
}

function MaquinaCubo({ cubo, estado, ultimoSalto }: { cubo: Maquina; estado: EstadoPartida; ultimoSalto: Paso | null }) {
  const paso = ultimoSalto?.cubo ?? null;
  const numero = paso?.cubo ?? estado.posicion;
  const { f, g } = tablas(cubo);
  const resaltar = paso ? { q: paso.q, e: "p", q_nuevo: paso.q_nuevo } : null;
  return (
    <Tarjeta titulo={`Cubo ${numero}`} detalle={paso ? `${paso.q} —p→ ${paso.q_nuevo}/${paso.color}` : `nivel ${estado.nivel}`}
      tono={paso ? "resaltado" : undefined}>
      <Grafo ancho={200} alto={88} radio={19} etiqueta={`Máquina del cubo ${numero}`}
        nodos={enFila(cubo, estado.estados_cubos[numero], 200, 54, (q) => `${q}/${g[q]}`)}
        aristas={aristasMoore(f, resaltar, () => false)} />
    </Tarjeta>
  );
}

function MaquinaBola({ bola, estado, ultima }: { bola: Maquina; estado: EstadoPartida; ultima: Transicion | null }) {
  const { f } = tablas(bola);
  const actual = estado.estado_bola;
  // Solo el estado actual y adónde puede ir con s y d (la máquina entera tiene 29 estados).
  const destinos = [...new Set([f[actual].s, f[actual].d])];
  const nodos: Nodo[] = [{ id: actual, rotulo: actual, x: 55, y: 44, actual: true }];
  if (destinos.length === 1) nodos.push({ id: destinos[0], rotulo: destinos[0], x: 150, y: 44 });
  else destinos.forEach((d, i) => nodos.push({ id: d, rotulo: d, x: 150, y: i === 0 ? 20 : 68 }));
  const aristas: Arista[] = destinos.length === 1
    ? [{ desde: actual, hasta: destinos[0], rotulo: "s,d" }]
    : [{ desde: actual, hasta: destinos[0], rotulo: "s" }, { desde: actual, hasta: destinos[1], rotulo: "d" }];
  if (actual === "bF") aristas.push({ desde: actual, hasta: actual, rotulo: "X", abajo: true });
  return (
    <Tarjeta titulo="Bola" detalle={ultima ? flecha(ultima) : "espera el 1er salto"}
      tono={ultima?.e === "X" ? "caida" : undefined}>
      <Grafo ancho={200} alto={88} radio={16} etiqueta={`Bola en ${actual}`} nodos={nodos}
        aristas={aristas.map((a) => ({ ...a, caida: a.rotulo === "X" }))} />
    </Tarjeta>
  );
}

function MaquinaVidas({ vidas, estado, ultima }: { vidas: Maquina; estado: EstadoPartida; ultima: Transicion | null }) {
  const { f, g } = tablas(vidas);
  return (
    <Tarjeta ancha titulo="Vidas · Moore" detalle={ultima ? flecha(ultima) : estado.estado_vidas}
      tono={ultima?.e === "X" ? "caida" : undefined}>
      <Grafo ancho={400} alto={80} radio={17} etiqueta={`Vidas en ${estado.estado_vidas}`}
        nodos={enFila(vidas, estado.estado_vidas, 388, 54, (q) => `${q}/${g[q]}`)}
        aristas={aristasMoore(f, ultima, (e) => e === "X")} />
    </Tarjeta>
  );
}

export function Panel({ piramide, maquinas, estado, ultimoSalto, ultimas, registro }: {
  piramide: Piramide; maquinas: Maquinas; estado: EstadoPartida; ultimoSalto: Paso | null;
  ultimas: UltimasTransiciones; registro: EntradaRegistro[];
}) {
  const mov = ultimoSalto?.movimiento;
  const objetivo = estado.colores_nivel.find((c) => c.objetivo)?.estado ?? null;
  return (
    <aside className="panel" aria-label="Máquinas">
      <div className="tarjetas">
        <Tarjeta ancha titulo="Movimiento · Mealy"
          detalle={mov ? `f(${mov.q},${mov.e}) = ${mov.q_nuevo}  g = ${mov.s}` : `en ${estado.estado_movimiento}, sin saltos`}
          tono={mov ? (mov.s === "X" ? "caida" : "resaltado") : undefined}>
          {maquinas.mov
            ? <MealyPiramide piramide={piramide} mov={maquinas.mov} estado={estado} ultimoSalto={ultimoSalto} />
            : <Cargando />}
        </Tarjeta>
        {maquinas.cubo ? <MaquinaCubo cubo={maquinas.cubo} estado={estado} ultimoSalto={ultimoSalto} />
          : <Tarjeta titulo="Cubo" detalle=""><Cargando /></Tarjeta>}
        {maquinas.bola ? <MaquinaBola bola={maquinas.bola} estado={estado} ultima={ultimas.bola} />
          : <Tarjeta titulo="Bola" detalle=""><Cargando /></Tarjeta>}
        {maquinas.vidas ? <MaquinaVidas vidas={maquinas.vidas} estado={estado} ultima={ultimas.vidas} />
          : <Tarjeta ancha titulo="Vidas · Moore" detalle=""><Cargando /></Tarjeta>}
      </div>
      <Registro registro={registro} objetivo={objetivo} />
    </aside>
  );
}
