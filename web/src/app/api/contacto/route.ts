import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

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

  getDb()
    .prepare('INSERT INTO mensajes (nombre, email, telefono, asunto, mensaje) VALUES (?,?,?,?,?)')
    .run(d.nombre.trim(), (d.email || '').trim(), (d.telefono || '').trim(), (d.asunto || 'Consulta web').trim(), d.mensaje.trim());

  return NextResponse.json({ ok: true });
}
