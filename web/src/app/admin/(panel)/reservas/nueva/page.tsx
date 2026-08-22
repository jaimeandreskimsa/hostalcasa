import Link from 'next/link';
import { Encabezado } from '@/components/admin/Piezas';
import FormReserva from '@/components/admin/FormReserva';
import { habitaciones } from '@/lib/reservas';
import { accionCrearReserva } from '../../../acciones';

export const dynamic = 'force-dynamic';

export default function NuevaReserva() {
  const habs = habitaciones(false).map((h) => ({ id: h.id, nombre: h.nombre, tipo: h.tipo, capacidad: h.capacidad, precio_base: h.precio_base }));
  return (
    <>
      <Encabezado
        titulo="Nueva reserva"
        bajada="Para reservas que llegan por teléfono, WhatsApp, mostrador u otros canales."
        accion={<Link href="/admin/reservas" className="btn btn-fantasma btn-sm text-cafe">Volver</Link>}
      />
      <FormReserva accion={accionCrearReserva} habitaciones={habs} />
    </>
  );
}
