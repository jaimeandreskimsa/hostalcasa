import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOADS_DIR } from '@/lib/rutas';

export const dynamic = 'force-dynamic';

const TIPOS: Record<string, string> = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
};

/**
 * Sirve las imágenes y videos subidos desde el panel, que viven en el volumen
 * persistente (fuera de public/, porque public/ se congela al compilar).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ ruta: string[] }> }) {
  const { ruta } = await params;
  const relativa = (ruta || []).join('/');

  // Nunca salir de la carpeta de subidas
  if (!relativa || relativa.includes('..') || relativa.startsWith('/')) {
    return new Response('No encontrado', { status: 404 });
  }
  const base = path.resolve(UPLOADS_DIR);
  const archivo = path.resolve(base, relativa);
  if (!archivo.startsWith(base + path.sep)) {
    return new Response('No encontrado', { status: 404 });
  }

  const tipo = TIPOS[path.extname(archivo).toLowerCase()];
  if (!tipo) return new Response('No encontrado', { status: 404 });

  try {
    const datos = await fs.readFile(archivo);
    return new Response(new Uint8Array(datos), {
      headers: {
        'Content-Type': tipo,
        // El nombre lleva marca de tiempo y azar, así que el contenido nunca cambia
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Length': String(datos.length),
      },
    });
  } catch {
    return new Response('No encontrado', { status: 404 });
  }
}
