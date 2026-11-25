/**
 * Registro de eventos, el más nuevo arriba. Cada salto es una fila con su
 * tecla; los tics seguidos de la bola van juntos en una fila que crece.
 * El último salto queda marcado para encontrarlo aunque la bola siga bajando.
 */

import type { Transicion } from "../api/cliente";
import type { EntradaRegistro } from "./useJuego";

const FILAS_VISIBLES = 8;
const PASOS_VISIBLES = 6;

const t = (x: Transicion, conSalida = true) => `${x.q} —${x.e}→ ${x.q_nuevo}${conSalida ? `/${x.s}` : ""}`;

function FilaSalto({ fila, ultimo, objetivo }: {
  fila: Extract<EntradaRegistro, { tipo: "salto" }>; ultimo: boolean; objetivo: string | null;
}) {
  const { movimiento: m, cubo, choque, vidas, retiro_bola } = fila.paso;
  return (
    <li className={ultimo ? "fila salto ultimo" : "fila salto"}>
      <span className="tecla" aria-label={`Tecla ${fila.tecla}`}>{fila.tecla.toUpperCase()}</span>
      <div className="lineas">
        <span>mov {m.q} —{m.e}/<b className={m.s === "X" ? "x" : undefined}>{m.s}</b>→ {m.q_nuevo}</span>
        {m.s === "X" && <span className="x">se cayó de la pirámide</span>}
        {cubo && (
          <span>
            cubo{cubo.cubo} {cubo.q} —p→ {cubo.q_nuevo}/{cubo.color}
            {cubo.q_nuevo === objetivo && cubo.q !== objetivo && <b className="ok"> ★ objetivo</b>}
          </span>
        )}
        {choque && <span className="x">choque: saltó sobre la bola</span>}
        {vidas.e === "X" && <span className="x">vidas {t(vidas)}</span>}
        {retiro_bola && <span className="x">bola {t(retiro_bola, false)}</span>}
      </div>
      <span className="meta">{ultimo ? "último" : `#${fila.n}`}</span>
    </li>
  );
}

function FilaBola({ fila }: { fila: Extract<EntradaRegistro, { tipo: "bola" }> }) {
  const desde = Math.max(0, fila.pasos.length - PASOS_VISIBLES);
  const pasos = fila.pasos.slice(desde);
  return (
    <li className="fila bola">
      <span className="tecla bolita" aria-label="Tics de la bola">×{fila.pasos.length}</span>
      <div className="lineas">
        <span>
          {desde > 0 ? "… " : `${pasos[0].q} `}
          {pasos.map((p, i) => <span key={i}><i>→{p.e}</i> {p.q_nuevo} </span>)}
        </span>
        {fila.choque && <span className="x">choque: cayó sobre Q*bert</span>}
        {fila.choque?.vidas && <span className="x">vidas {t(fila.choque.vidas)}</span>}
        {fila.choque?.retiro_bola && <span className="x">bola {t(fila.choque.retiro_bola, false)}</span>}
      </div>
      <span className="meta">#{fila.n}{fila.hasta > fila.n ? `–${fila.hasta}` : ""}</span>
    </li>
  );
}

export function Registro({ registro, objetivo }: { registro: EntradaRegistro[]; objetivo: string | null }) {
  const ultimoSalto = registro.find((r) => r.tipo === "salto");
  return (
    <section className="registro" aria-label="Registro de eventos">
      <header><h3>Registro</h3><span className="detalle">los tics seguidos van en una fila</span></header>
      {registro.length === 0
        ? <p className="cargando">Sin eventos todavía. Saltá con W A S D.</p>
        : (
          <ol>
            {registro.slice(0, FILAS_VISIBLES).map((r) => r.tipo === "salto"
              ? <FilaSalto key={`s${r.n}`} fila={r} ultimo={r === ultimoSalto} objetivo={objetivo} />
              : <FilaBola key={`b${r.n}`} fila={r} />)}
          </ol>
        )}
    </section>
  );
}
