import { NextResponse } from 'next/server';
import { disponibles, imagenesTodas } from '@/lib/reservas';
import { esValida, noches } from '@/lib/fechas';
import { expirarVencidas } from '@/lib/pagos';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const checkin = searchParams.get('checkin') || '';
  const checkout = searchParams.get('checkout') || '';
  const huespedes = Number(searchParams.get('huespedes') || 1);

  if (!esValida(checkin) || !esValida(checkout) || noches(checkin, checkout) < 1) {
    return NextResponse.json({ ok: false, error: 'Fechas inválidas' }, { status: 400 });
  }

  void expirarVencidas().catch(() => {});
  const imgs = imagenesTodas();
  const lista = disponibles(checkin, checkout, huespedes).map(({ habitacion, cotizacion, libres }) => ({
    id: habitacion.id,
    slug: habitacion.slug,
    nombre: habitacion.nombre,
    tipo: habitacion.tipo,
    capacidad: habitacion.capacidad,
    camas: habitacion.camas,
    precio_base: habitacion.precio_base,
    total: cotizacion.total,
    noches: cotizacion.noches,
    disponibles: libres,
    imagen: imgs[habitacion.id]?.[0]?.url || null,
  }));

  return NextResponse.json({ ok: true, checkin, checkout, huespedes, habitaciones: lista });
}
