import path from 'node:path';
import fs from 'node:fs';

/**
 * Carpeta donde vive todo lo que debe sobrevivir a un redespliegue:
 * la base de datos y las imágenes que se suben desde el panel.
 *
 * En Railway se apunta al volumen persistente con DATA_DIR=/data.
 * En local, por defecto, es web/data.
 */
export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
export const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(DATA_DIR, 'uploads');

export function asegurarCarpetas() {
  for (const d of [DATA_DIR, UPLOADS_DIR]) {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  }
}
