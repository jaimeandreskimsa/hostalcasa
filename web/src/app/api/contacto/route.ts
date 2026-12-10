import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { permitir, ipDe } from '@/lib/limite';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  let d: Record<string, string>;
  try {
    d = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Datos inválidos' }, { status: 400 });
  }
  if (!d.nombre?.trim() || !d.mensaje?.trim())
    return NextResponse.json({ ok: false, error: 'Completa tu nombre y el mensaje' }, { status: 400 });
  if (d.web) return NextResponse.json({ ok: true });  // trampa anti-spam
  if (!permitir(`contacto:${ipDe(req.headers)}`, 5, 60 * 60 * 1000).ok)
    return NextResponse.json({ ok: false, error: 'Recibimos varios mensajes seguidos. Intenta más tarde o escríbenos por WhatsApp.' }, { status: 429 });
  if (d.nombre.length > 80 || String(d.email || '').length > 120 || d.mensaje.length > 3000)
    return NextResponse.json({ ok: false, error: 'El mensaje es demasiado largo.' }, { status: 400 });

  getDb()
    .prepare('INSERT INTO mensajes (nombre, email, telefono, asunto, mensaje) VALUES (?,?,?,?,?)')
    .run(d.nombre.trim(), (d.email || '').trim(), (d.telefono || '').trim(), (d.asunto || 'Consulta web').trim(), d.mensaje.trim());

  return NextResponse.json({ ok: true });
}
