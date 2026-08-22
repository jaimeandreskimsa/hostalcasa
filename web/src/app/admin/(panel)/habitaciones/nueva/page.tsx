import Link from 'next/link';
import { Encabezado } from '@/components/admin/Piezas';
import FormHabitacion from '@/components/admin/FormHabitacion';
import { accionGuardarHabitacion } from '../../../acciones';

export const dynamic = 'force-dynamic';

export default function NuevaHabitacion() {
  return (
    <>
      <Encabezado
        titulo="Nueva habitación"
        bajada="Créala, súbele fotos y quedará publicada en el sitio al instante."
        accion={<Link href="/admin/habitaciones" className="btn btn-fantasma btn-sm text-cafe">Volver</Link>}
      />
      <FormHabitacion accion={accionGuardarHabitacion} />
    </>
  );
}
