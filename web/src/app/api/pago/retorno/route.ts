import { NextResponse } from 'next/server';
import { verificarPago } from '@/lib/pagos';

export const dynamic = 'force-dynamic';

function base(req: Request): string {
  if (process.env.SITIO_URL) return process.env.SITIO_URL.replace(/\/$/, '');
  const h = req.headers;
  return `${h.get('x-forwarded-proto') || 'https'}://${h.get('x-forwarded-host') || h.get('host')}`;
}

async function volver(req: Request, token: string) {
  const r = token ? await verificarPago(token) : undefined;
  // 303: Flow devuelve al huésped con POST y la página de la reserva se pide con GET
  return NextResponse.redirect(r ? `${base(req)}/reserva/${r.codigo}` : `${base(req)}/reservar`, 303);
}

/** Flow devuelve aquí al huésped al terminar (o abandonar) el pago. */
export async function POST(req: Request) {
  let token = '';
  try {
    token = String((await req.formData()).get('token') || '');
  } catch {}
  return volver(req, token);
}

export async function GET(req: Request) {
  return volver(req, new URL(req.url).searchParams.get('token') || '');
}
