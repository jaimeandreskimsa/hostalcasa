import fs from 'node:fs';
import path from 'node:path';
import { getDb, log } from './db';
import { DATA_DIR } from './rutas';

const DIR = path.join(DATA_DIR, 'respaldos');
const CONSERVAR = 14; // dos semanas de copias diarias

function sello(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function listarRespaldos(): { nombre: string; bytes: number; fecha: string }[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => /^arrayan-\d{4}-\d{2}-\d{2}\.db$/.test(f))
    .sort()
    .reverse()
    .map((f) => ({ nombre: f, bytes: fs.statSync(path.join(DIR, f)).size, fecha: f.slice(8, 18) }));
}

/**
 * Copia consistente de la base (API de backup de SQLite: sirve aunque haya
 * escrituras en curso). Una por día; se conservan las últimas 14.
 */
export async function respaldar(forzar = false): Promise<string | null> {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    const destino = path.join(DIR, `arrayan-${sello()}.db`);
    if (fs.existsSync(destino) && !forzar) return destino;
    const tmp = `${destino}.tmp`;
    await getDb().backup(tmp);
    fs.renameSync(tmp, destino);

    for (const viejo of listarRespaldos().slice(CONSERVAR)) {
      fs.unlinkSync(path.join(DIR, viejo.nombre));
    }
    return destino;
  } catch (e) {
    log('sistema', 'Falló el respaldo automático', e instanceof Error ? e.message : 'error');
    return null;
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __arrayanRespaldo: NodeJS.Timeout | undefined;
}

/** Respaldo al arrancar y luego cada 6 horas (solo copia si falta el del día). */
export function programarRespaldos() {
  if (global.__arrayanRespaldo) return;
  void respaldar();
  global.__arrayanRespaldo = setInterval(() => void respaldar(), 6 * 60 * 60 * 1000);
  global.__arrayanRespaldo.unref?.();
}
