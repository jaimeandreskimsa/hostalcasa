import { redirect } from 'next/navigation';
import Barra from '@/components/admin/Barra';
import { sesionActual } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { accionSalir } from '../acciones';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const sesion = await sesionActual();
  if (!sesion) redirect('/admin/login');

  const db = getDb();
  const pendientes = (db.prepare("SELECT COUNT(*) c FROM reservas WHERE estado='pendiente'").get() as { c: number }).c;
  const mensajes = (db.prepare('SELECT COUNT(*) c FROM mensajes WHERE leido=0').get() as { c: number }).c;

  return (
    <div className="min-h-screen">
      <Barra usuario={sesion.email} pendientes={pendientes} mensajes={mensajes} salir={accionSalir} />
      <div className="lg:pl-[248px]">
        <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </div>
    </div>
  );
}
