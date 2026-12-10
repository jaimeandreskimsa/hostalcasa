import { NextResponse } from 'next/server';
import { crearReserva, habitacionPorSlug, reservaPorCodigo, temporadaDe } from '@/lib/reservas';
import { esValida, hoy, noches, sumarDias } from '@/lib/fechas';
import { permitir, ipDe } from '@/lib/limite';
import { getAjustes, getDb } from '@/lib/db';
import { avisarNuevaReserva, confirmarAlHuesped } from '@/lib/avisos';
import { abonoConfig, iniciarAbono } from '@/lib/pagos';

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

  const error = (msg: string, status = 400) => NextResponse.json({ ok: false, error: msg }, { status });

  // Trampa anti-bots: el campo "web" está oculto, una persona nunca lo llena
  if (datos.web) return NextResponse.json({ ok: true, codigo: 'CA-000000', id: 0 });

  // Máximo 6 solicitudes por hora desde una misma conexión
  const limite = permitir(`reservar:${ipDe(req.headers)}`, 10, 60 * 60 * 1000);
  if (!limite.ok) return error('Recibimos varias solicitudes seguidas. Escríbenos por WhatsApp y te ayudamos.', 429);

  const hab = habitacionPorSlug(String(datos.habitacion || ''));
  if (!hab || !hab.activa) return error('Habitación no disponible');
  if (!esValida(datos.checkin) || !esValida(datos.checkout)) return error('Fechas inválidas');

  const n = noches(datos.checkin, datos.checkout);
  if (n < 1) return error('La salida debe ser posterior a la llegada.');
  if (datos.checkin < hoy()) return error('La fecha de llegada ya pasó.');
  const maxDias = Number(a.max_anticipacion_dias) || 365;
  if (datos.checkin > sumarDias(hoy(), maxDias)) return error(`Solo tomamos reservas con hasta ${maxDias} días de anticipación.`);
  if (n > 60) return error('Para estadías de más de 60 noches escríbenos directamente.');
  const minNoches = Number(a.min_noches) || 1;
  if (n < minNoches) return error(`La estadía mínima es de ${minNoches} noches.`);
  const temporada = temporadaDe(datos.checkin);
  if (temporada && temporada.min_noches > n)
    return error(`En ${temporada.nombre.toLowerCase()} la estadía mínima es de ${temporada.min_noches} noches.`);

  const adultos = Math.max(1, Number(datos.adultos) || 1);
  const ninos = Math.max(0, Number(datos.ninos) || 0);
  if (adultos + ninos > hab.capacidad)
    return error(`Esta habitación admite hasta ${hab.capacidad} ${hab.capacidad === 1 ? 'persona' : 'personas'}.`);

  const nombre = String(datos.nombre || '').trim();
  const email = String(datos.email || '').trim();
  const telefono = String(datos.telefono || '').trim();
  if (!nombre) return error('Falta tu nombre');
  const abono = abonoConfig();
  if (abono.activo && !email) return error('Necesitamos tu correo para el comprobante del abono.');
  if (!email && !telefono) return error('Deja un correo o teléfono de contacto');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error('El correo no parece válido.');
  if (nombre.length > 80 || email.length > 120 || telefono.length > 40 || String(datos.notas || '').length > 1500)
    return error('Alguno de los datos es demasiado largo.');

  const res = crearReserva({
    habitacion_id: hab.id,
    nombre,
    apellido: String(datos.apellido || '').trim().slice(0, 80),
    email,
    telefono,
    documento: String(datos.documento || '').trim().slice(0, 40),
    pais: String(datos.pais || 'Chile').trim().slice(0, 60),
    checkin: datos.checkin,
    checkout: datos.checkout,
    adultos,
    ninos,
    notas: String(datos.notas || '').trim(),
    origen: 'web',
  });

  if (!res.ok) return NextResponse.json(res, { status: 409 });

  // Con abono en línea: se retiene la habitación y se manda al huésped a pagar.
  // Los correos salen recién cuando Flow confirma el pago.
  if (abono.activo) {
    const pago = await iniciarAbono(res.id);
    if (!pago.ok) {
      getDb().prepare("DELETE FROM reservas WHERE id = ? AND pago_estado = 'pendiente'").run(res.id);
      return error(pago.error, 502);
    }
    return NextResponse.json({ ok: true, codigo: res.codigo, id: res.id, pagoUrl: pago.url });
  }

  // Sin abono (Flow no configurado): la solicitud queda pendiente y se avisa de inmediato
  const guardada = reservaPorCodigo(res.codigo);
  if (guardada) {
    const aviso = {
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
    };
    void avisarNuevaReserva(aviso);
    void confirmarAlHuesped(aviso);
  }

  return NextResponse.json(res);
}
