/** Tipos y funciones puras para dibujar MEF como grafos (ver Grafo.tsx). */

export type Nodo = {
  id: string;
  rotulo: string;
  x: number;
  y: number;
  actual?: boolean;
  final?: boolean;
  inicial?: boolean;
};

export type Arista = {
  desde: string;
  hasta: string;
  rotulo: string;
  resaltada?: boolean;
  caida?: boolean;      // lleva a perder una vida (X)
  curva?: number;       // desvío del punto medio, en unidades del SVG
  abajo?: boolean;      // lazo dibujado debajo del estado
};

export type Punto = { x: number; y: number };

export type Estilo = "normal" | "resaltada" | "caida" | "caidaResaltada" | "opcion";

export function estiloDe(a: { resaltada?: boolean; caida?: boolean }): Estilo {
  if (a.caida) return a.resaltada ? "caidaResaltada" : "caida";
  return a.resaltada ? "resaltada" : "normal";
}

/** El url() de la punta de flecha de un estilo, dentro de un SVG con <Marcadores id={id} />. */
export const urlMarcador = (id: string, estilo: Estilo) => `url(#${id}-${estilo})`;

/**
 * Aristas a partir de la tabla f de una Moore: junta en una sola arista
 * las entradas que van al mismo estado ("p,X") y curva las que tienen vuelta.
 */
export function aristasMoore(
  f: Record<string, Record<string, string>>,
  resaltar: { q: string; e: string; q_nuevo: string } | null,
  caida: (entrada: string) => boolean,
): Arista[] {
  const grupos = new Map<string, Arista>();
  for (const [q, fila] of Object.entries(f)) {
    for (const [e, destino] of Object.entries(fila)) {
      const clave = `${q}-${destino}`;
      const resaltada = resaltar !== null && resaltar.q === q && resaltar.e === e && resaltar.q_nuevo === destino;
      const previa = grupos.get(clave);
      if (previa) {
        previa.rotulo += `,${e}`;
        previa.resaltada ||= resaltada;
        previa.caida &&= caida(e);
      } else {
        const vuelta = q !== destino && f[destino] && Object.values(f[destino]).includes(q);
        grupos.set(clave, { desde: q, hasta: destino, rotulo: e, resaltada, caida: caida(e), curva: vuelta ? -20 : 0 });
      }
    }
  }
  return [...grupos.values()];
}
