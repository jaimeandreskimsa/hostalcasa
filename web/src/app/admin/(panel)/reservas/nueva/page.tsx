import Link from 'next/link';
import { Encabezado } from '@/components/admin/Piezas';
import FormReserva from '@/components/admin/FormReserva';
import { habitaciones } from '@/lib/reservas';
import { sumarDias } from '@/lib/fechas';
import { accionCrearReserva } from '../../../acciones';

export const dynamic = 'force-dynamic';

export default async function NuevaReserva({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const checkin = /^\d{4}-\d{2}-\d{2}$/.test(sp.checkin || '') ? sp.checkin! : '';
  const inicial = checkin || sp.habitacion ? { habitacion_id: Number(sp.habitacion) || undefined, checkin, checkout: checkin ? sumarDias(checkin, 1) : '' } : undefined;
  const habs = habitaciones(false).map((h) => ({ id: h.id, nombre: h.nombre, tipo: h.tipo, capacidad: h.capacidad, precio_base: h.precio_base }));
  return (
    <>
      <Encabezado
        titulo="Nueva reserva"
        bajada="Para reservas que llegan por teléfono, WhatsApp, mostrador u otros canales."
        accion={<Link href="/admin/reservas" className="btn btn-fantasma btn-sm text-cafe">Volver</Link>}
      />
      <FormReserva accion={accionCrearReserva} habitaciones={habs} reserva={inicial} />
    </>
  );
}
