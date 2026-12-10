import { NextResponse } from 'next/server';
import { crearReserva, habitacionPorSlug, reservaPorCodigo } from '@/lib/reservas';
import { esValida } from '@/lib/fechas';
import { getAjustes } from '@/lib/db';
import { avisarNuevaReserva } from '@/lib/avisos';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const a = getAjustes();
  if (a.reservas_activas !== '1') {
    return NextResponse.json({ ok: false, error: 'Las reservas en línea están temporalmente cerradas.' }, { status: 503 });
  }

  let datos: Record<string, string>;
  try {
    datos = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Datos inválidos' }, { status: 400 });
  }

  const hab = habitacionPorSlug(String(datos.habitacion || ''));
  if (!hab || !hab.activa) return NextResponse.json({ ok: false, error: 'Habitación no disponible' }, { status: 400 });
  if (!esValida(datos.checkin) || !esValida(datos.checkout))
    return NextResponse.json({ ok: false, error: 'Fechas inválidas' }, { status: 400 });
  if (!datos.nombre?.trim()) return NextResponse.json({ ok: false, error: 'Falta tu nombre' }, { status: 400 });
  if (!datos.email?.trim() && !datos.telefono?.trim())
    return NextResponse.json({ ok: false, error: 'Deja un correo o teléfono de contacto' }, { status: 400 });

  const res = crearReserva({
    habitacion_id: hab.id,
    nombre: datos.nombre.trim(),
    apellido: (datos.apellido || '').trim(),
    email: (datos.email || '').trim(),
    telefono: (datos.telefono || '').trim(),
    documento: (datos.documento || '').trim(),
    pais: (datos.pais || 'Chile').trim(),
    checkin: datos.checkin,
    checkout: datos.checkout,
    adultos: Math.max(1, Number(datos.adultos) || 1),
    ninos: Math.max(0, Number(datos.ninos) || 0),
    notas: (datos.notas || '').trim(),
    origen: 'web',
  });

  if (!res.ok) return NextResponse.json(res, { status: 409 });

  // Se leen los datos ya guardados para que el aviso lleve el total real.
  // No debe retrasar ni romper la respuesta al huésped.
  const guardada = reservaPorCodigo(res.codigo);
  if (guardada) {
    void avisarNuevaReserva({
      codigo: guardada.codigo,
      nombre: guardada.nombre,
      apellido: guardada.apellido,
      email: guardada.email,
      telefono: guardada.telefono,
      habitacion: guardada.habitacion_nombre || hab.nombre,
      checkin: guardada.checkin,
      checkout: guardada.checkout,
      noches: guardada.noches,
      adultos: guardada.adultos,
      ninos: guardada.ninos,
      total: guardada.total,
      notas: guardada.notas,
      origen: guardada.origen,
    });
  }

  return NextResponse.json(res);
}
