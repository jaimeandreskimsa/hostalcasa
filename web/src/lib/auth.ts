import { cookies } from 'next/headers';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getDb } from './db';
import { DATA_DIR, asegurarCarpetas } from './rutas';

const COOKIE = 'arrayan_session';

/**
 * Clave con la que se firman las sesiones del panel.
 * Se toma de SESSION_SECRET; si no está, se genera una al azar y se guarda en
 * el volumen de datos, para que las sesiones sigan valiendo tras un reinicio.
 * Nunca hay un secreto escrito en el código.
 */
function obtenerSecreto(): string {
  const delEntorno = process.env.SESSION_SECRET;
  if (delEntorno && delEntorno.length >= 16) return delEntorno;

  asegurarCarpetas();
  const archivo = path.join(DATA_DIR, 'session.key');
  try {
    if (fs.existsSync(archivo)) {
      const guardada = fs.readFileSync(archivo, 'utf8').trim();
      if (guardada.length >= 16) return guardada;
    }
    const nueva = crypto.randomBytes(48).toString('base64url');
    fs.writeFileSync(archivo, nueva, { mode: 0o600 });
    return nueva;
  } catch {
    // Sistema de archivos de solo lectura: las sesiones duran hasta el reinicio
    return crypto.randomBytes(48).toString('base64url');
  }
}

const SECRET = obtenerSecreto();

export type Sesion = { id: number; email: string; nombre: string; rol: string };

export function hashPassword(pass: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pass, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(pass: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(pass, salt, 64);
  const real = Buffer.from(hash, 'hex');
  return real.length === test.length && crypto.timingSafeEqual(real, test);
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
}

export function crearToken(u: Sesion): string {
  const body = Buffer.from(JSON.stringify({ ...u, exp: Date.now() + 1000 * 60 * 60 * 24 * 14 })).toString('base64url');
  return `${body}.${sign(body)}`;
}

export function leerToken(token?: string | null): Sesion | null {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  if (sign(body) !== sig) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!data.exp || data.exp < Date.now()) return null;
    return { id: data.id, email: data.email, nombre: data.nombre, rol: data.rol };
  } catch {
    return null;
  }
}

export async function sesionActual(): Promise<Sesion | null> {
  const c = await cookies();
  const s = leerToken(c.get(COOKIE)?.value);
  if (!s) return null;
  // La firma sola no basta: si el usuario fue eliminado o cambió de rol,
  // el token viejo no debe seguir abriendo el panel.
  const fila = getDb().prepare('SELECT id, email, nombre, rol FROM usuarios WHERE id = ?').get(s.id) as Sesion | undefined;
  return fila || null;
}

export async function requireSesion(): Promise<Sesion> {
  const s = await sesionActual();
  if (!s) throw new Error('No autorizado');
  return s;
}

export async function iniciarSesion(email: string, password: string): Promise<Sesion | null> {
  const row = getDb()
    .prepare('SELECT * FROM usuarios WHERE lower(email) = lower(?)')
    .get(email.trim()) as { id: number; email: string; nombre: string; rol: string; password_hash: string } | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) return null;
  const u: Sesion = { id: row.id, email: row.email, nombre: row.nombre, rol: row.rol };
  const c = await cookies();
  c.set(COOKIE, crearToken(u), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 14,
    secure: process.env.NODE_ENV === 'production',
  });
  return u;
}

export async function cerrarSesion() {
  const c = await cookies();
  c.delete(COOKIE);
}

export const COOKIE_NAME = COOKIE;
