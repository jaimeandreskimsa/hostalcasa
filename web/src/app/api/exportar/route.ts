import { getDb } from '@/lib/db';
import { sesionActual } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const sesion = await sesionActual();
  if (!sesion) return new Response('No autorizado', { status: 401 });

  const { searchParams } = new URL(req.url);
  const desde = searchParams.get('desde') || '2000-01-01';
  const hasta = searchParams.get('hasta') || '2100-01-01';

  const filas = getDb()
    .prepare(
      `SELECT r.codigo, r.nombre, r.apellido, r.email, r.telefono, r.documento, r.pais,
              h.nombre AS habitacion, r.checkin, r.checkout, r.noches, r.adultos, r.ninos,
              r.total, r.monto_pagado, r.pago_estado, r.pago_metodo, r.estado, r.origen, r.creado_en
       FROM reservas r LEFT JOIN habitaciones h ON h.id = r.habitacion_id
       WHERE r.checkin BETWEEN ? AND ? ORDER BY r.checkin`
    )
    .all(desde, hasta) as Record<string, unknown>[];

  const cabecera = [
    'Código', 'Nombre', 'Apellido', 'Correo', 'Teléfono', 'Documento', 'País', 'Habitación',
    'Check-in', 'Check-out', 'Noches', 'Adultos', 'Niños', 'Total', 'Pagado', 'Estado pago',
    'Método', 'Estado', 'Origen', 'Creada',
  ];
  // Los datos los escribe el huésped: si empiezan con = + - @ Excel los trataría
  // como fórmula. Se antepone un apóstrofo para que queden como texto.
  const escapar = (v: unknown) => {
    let s = String(v ?? '');
    if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [
    cabecera.join(';'),
    ...filas.map((f) => Object.values(f).map(escapar).join(';')),
  ].join('\n');

  return new Response('﻿' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="reservas-${desde}-a-${hasta}.csv"`,
    },
  });
}
