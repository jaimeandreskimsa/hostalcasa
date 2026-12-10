/**
 * Limitador de intentos en memoria, por clave (IP, correo…).
 * Alcanza para un solo proceso, que es como corre este sitio. Frena fuerza
 * bruta contra el login y spam en los formularios públicos.
 */
type Registro = { intentos: number; reinicio: number };

declare global {
  // eslint-disable-next-line no-var
  var __arrayanLimites: Map<string, Registro> | undefined;
}

const mapa = (global.__arrayanLimites ||= new Map<string, Registro>());

export function permitir(clave: string, maximo: number, ventanaMs: number): { ok: boolean; esperaSeg: number } {
  const ahora = Date.now();
  if (mapa.size > 5000) {
    for (const [k, v] of mapa) if (v.reinicio < ahora) mapa.delete(k);
  }
  const r = mapa.get(clave);
  if (!r || r.reinicio < ahora) {
    mapa.set(clave, { intentos: 1, reinicio: ahora + ventanaMs });
    return { ok: true, esperaSeg: 0 };
  }
  r.intentos++;
  if (r.intentos > maximo) return { ok: false, esperaSeg: Math.ceil((r.reinicio - ahora) / 1000) };
  return { ok: true, esperaSeg: 0 };
}

export function limpiar(clave: string) {
  mapa.delete(clave);
}

/** IP del visitante detrás del proxy de Railway. */
export function ipDe(headers: Headers): string {
  return (
    headers.get('x-real-ip') ||
    (headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    'desconocida'
  );
}
