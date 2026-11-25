/**
 * Mínimo jugable: la pirámide, Q*bert, la bola, el teclado y un panel con el estado.
 * Toda la lógica la resuelve el backend; acá solo se dibuja lo que devuelve.
 */

import { useEffect, useState } from "react";
import type { Tecla } from "./api/cliente";
import { Hud } from "./juego/Hud";
import { Panel } from "./juego/Panel";
import { Piramide } from "./juego/Piramide";
import { useJuego } from "./juego/useJuego";
import { useMaquinas } from "./juego/useMaquinas";

const TECLAS: Record<string, Tecla> = { w: "w", a: "a", s: "s", d: "d" };

export default function App() {
  const [iniciado, setIniciado] = useState(false);
  const [mostrarGameOver, setMostrarGameOver] = useState(false);
  const {
    piramide, estado, ultimo, ultimoSalto, coloresCongelados, vistaQbert, explosion, gameoverGif, error,
    puntaje, mejorPuntaje, errorPuntaje, saltar, siguienteNivel, nuevaPartida,
    registro, ultimas, pausaUsuario, alternarPausa,
  } = useJuego();
  const maquinas = useMaquinas(estado?.nivel ?? null);

  useEffect(() => {
    if (!estado?.game_over) return;

    const temporizador = window.setTimeout(() => setMostrarGameOver(true), 5000);
    return () => window.clearTimeout(temporizador);
  }, [estado?.game_over]);

  useEffect(() => {
    function alApretar(ev: KeyboardEvent) {
      if (ev.repeat) return;
      if (!iniciado) {
        setIniciado(true);
        return;
      }

      if (estado?.game_over) {
        if (ev.key.toLowerCase() === "r") {
          setMostrarGameOver(false);
          nuevaPartida();
        }
        return;
      }

      const tecla = ev.key.toLowerCase();
      if (tecla in TECLAS) saltar(TECLAS[tecla]);
      else if (tecla === "enter") siguienteNivel();
      else if (tecla === "r") nuevaPartida();
      else if (tecla === "p") alternarPausa();
    }
    window.addEventListener("keydown", alApretar);
    return () => window.removeEventListener("keydown", alApretar);
  }, [iniciado, estado?.game_over, saltar, siguienteNivel, nuevaPartida, alternarPausa]);

  if (error) {
    return (
      <main className="centrado">
        <p>No se pudo conectar con el backend: {error}</p>
        <p className="tenue">¿Está corriendo <code>uvicorn api.main:app --reload</code> en backend/?</p>
      </main>
    );
  }
  if (!piramide || !estado) {
    return <main className="centrado"><p className="tenue">Conectando…</p></main>;
  }

  if (!iniciado) {
    return (
      <main className="pantalla-inicio">
        <img src="/assets/Qber_logo.png" alt="Q*bert" />
        <p>Presione cualquier tecla para empezar</p>
      </main>
    );
  }

  if (mostrarGameOver) {
    return (
      <main className="pantalla-game-over" role="status" aria-live="assertive">
        <h1>GAME OVER</h1>
        <p>Presione R para reiniciar</p>
      </main>
    );
  }

  let mensaje: string | null = null;
  if (estado.nivel_completo) {
    mensaje = estado.ultimo_nivel
      ? "¡Ganaste todos los niveles! · R para reiniciar"
      : "¡Nivel completo! · ENTER para seguir";
  }

  return (
    <main className="juego">
      <section className="tablero">
        <h1 className="solo-lectores">Q*bert con autómatas</h1>
        <Hud estado={estado} puntaje={puntaje} mejorPuntaje={mejorPuntaje} errorPuntaje={errorPuntaje} />
        <Piramide datos={piramide} estado={estado} ultimo={ultimo} ultimoSalto={ultimoSalto}
          coloresCongelados={coloresCongelados} vistaQbert={vistaQbert}
          explosion={explosion} gameoverGif={gameoverGif} />
        {mensaje && <p className="mensaje" aria-live="polite">{mensaje}</p>}
        {pausaUsuario && (
          <div className="pausa" role="status">
            <strong>Pausa</strong>
            <span>El reloj de la bola está detenido · P para seguir</span>
          </div>
        )}
      </section>
      <Panel piramide={piramide} maquinas={maquinas} estado={estado} ultimoSalto={ultimoSalto}
        ultimas={ultimas} registro={registro} />
    </main>
  );
}
