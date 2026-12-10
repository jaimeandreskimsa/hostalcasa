import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Chequeo liviano para Railway: responde 200 solo si la base contesta. */
export async function GET() {
  try {
    const r = getDb().prepare('SELECT COUNT(*) c FROM habitaciones').get() as { c: number };
    return NextResponse.json({ ok: true, habitaciones: r.c });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
