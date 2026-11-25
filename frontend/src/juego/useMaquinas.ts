/**
 * Las tablas f y g de las máquinas, tal como las da el backend
 * (GET /maquinas/{nombre}). El panel las usa para dibujar los grafos:
 * no se copia ninguna tabla en el frontend.
 */

import { useEffect, useState } from "react";
import * as api from "../api/cliente";
import type { Maquina, NombreMaquina } from "../api/cliente";

export type Maquinas = {
  mov: Maquina | null;
  vidas: Maquina | null;
  bola: Maquina | null;
  cubo: Maquina | null;   // la del nivel actual
};

function useMaquina(nombre: NombreMaquina | null): Maquina | null {
  const [maquina, setMaquina] = useState<{ nombre: string; datos: Maquina } | null>(null);
  useEffect(() => {
    if (!nombre) return;
    let vigente = true;
    api.obtenerMaquina(nombre)
      .then((datos) => { if (vigente) setMaquina({ nombre, datos }); })
      .catch(() => {});   // sin la tabla, el panel muestra "cargando"; el juego sigue
    return () => { vigente = false; };
  }, [nombre]);
  return maquina?.nombre === nombre ? maquina.datos : null;
}

export function useMaquinas(nivel: number | null): Maquinas {
  return {
    mov: useMaquina("mov"),
    vidas: useMaquina("vidas"),
    bola: useMaquina("bola"),
    cubo: useMaquina(nivel === null ? null : (`cubo${nivel}` as NombreMaquina)),
  };
}
