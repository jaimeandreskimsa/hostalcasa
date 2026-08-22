import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { slugify } from './formato';
import { UPLOADS_DIR } from './rutas';

// Las subidas van al volumen persistente y se sirven desde /uploads/[...] ,
// porque public/ solo sirve archivos que existían al momento de compilar.
const DIR = UPLOADS_DIR;

export type Subida = { url: string; thumb: string; ancho: number; alto: number };

/** Convierte cualquier imagen subida a WebP optimizado + miniatura. */
export async function guardarImagen(file: File, prefijo = 'foto'): Promise<Subida | null> {
  if (!file || file.size === 0) return null;
  if (!file.type.startsWith('image/')) return null;

  await fs.mkdir(DIR, { recursive: true });
  const buf = Buffer.from(await file.arrayBuffer());
  const base = `${slugify(prefijo) || 'foto'}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const img = sharp(buf, { failOn: 'none' }).rotate();
  const meta = await img.metadata();

  await img
    .clone()
    .resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78, effort: 5 })
    .toFile(path.join(DIR, `${base}.webp`));

  await img
    .clone()
    .resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 70, effort: 5 })
    .toFile(path.join(DIR, `${base}-sm.webp`));

  const escala = Math.min(1, 1800 / Math.max(meta.width || 1800, meta.height || 1800));
  return {
    url: `/uploads/${base}.webp`,
    thumb: `/uploads/${base}-sm.webp`,
    ancho: Math.round((meta.width || 0) * escala),
    alto: Math.round((meta.height || 0) * escala),
  };
}

/** Guarda un video tal cual (ya debe venir comprimido) y genera nombre limpio. */
export async function guardarVideo(file: File, prefijo = 'video'): Promise<{ url: string } | null> {
  if (!file || file.size === 0 || !file.type.startsWith('video/')) return null;
  await fs.mkdir(DIR, { recursive: true });
  const ext = (file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '');
  const base = `${slugify(prefijo) || 'video'}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  await fs.writeFile(path.join(DIR, `${base}.${ext}`), Buffer.from(await file.arrayBuffer()));
  return { url: `/uploads/${base}.${ext}` };
}

/** Borra un archivo subido. Solo actúa sobre rutas /uploads/ y nunca sale de esa carpeta. */
export async function borrarArchivo(url?: string | null) {
  if (!url || !url.startsWith('/uploads/')) return;
  const nombre = url.slice('/uploads/'.length);
  if (!nombre || nombre.includes('..')) return;
  const destino = path.resolve(DIR, nombre);
  if (!destino.startsWith(path.resolve(DIR) + path.sep)) return;
  try {
    await fs.unlink(destino);
  } catch {}
}
