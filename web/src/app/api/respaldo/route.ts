import fs from 'node:fs';
import { sesionActual } from '@/lib/auth';
import { respaldar } from '@/lib/respaldos';
import { log } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Descarga una copia fresca de la base de datos. Solo para administradores. */
export async function GET() {
  const sesion = await sesionActual();
  if (!sesion) return new Response('No autorizado', { status: 401 });
  if (sesion.rol !== 'admin') return new Response('Solo un administrador puede descargar respaldos', { status: 403 });

  const archivo = await respaldar(true);
  if (!archivo) return new Response('No se pudo generar el respaldo', { status: 500 });

  log(sesion.email, 'Descargó un respaldo de la base');
  const datos = fs.readFileSync(archivo);
  return new Response(new Uint8Array(datos), {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${archivo.split('/').pop()}"`,
      'Content-Length': String(datos.length),
      'Cache-Control': 'no-store',
    },
  });
}
