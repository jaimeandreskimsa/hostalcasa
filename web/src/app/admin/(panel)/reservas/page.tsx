import Link from 'next/link';
import { Encabezado, Panel, Vacio, Pastilla } from '@/components/admin/Piezas';
import { getDb } from '@/lib/db';
import { clp, ESTADOS, ESTADOS_PAGO } from '@/lib/formato';
import { fechaDiaMes, hoy } from '@/lib/fechas';

export const dynamic = 'force-dynamic';

const FILTROS = [
  { k: '', label: 'Todas' },
  { k: 'pendiente', label: 'Pendientes' },
  { k: 'confirmada', label: 'Confirmadas' },
  { k: 'checkin', label: 'En casa' },
  { k: 'checkout', label: 'Finalizadas' },
  { k: 'cancelada', label: 'Canceladas' },
];

export default async function Reservas({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const estado = sp.estado || '';
  const q = (sp.q || '').trim();
  const filtro = sp.filtro || '';
  const dia = /^\d{4}-\d{2}-\d{2}$/.test(sp.desde || '') ? sp.desde! : '';

  const cond: string[] = [];
  const args: unknown[] = [];
  if (estado) { cond.push('r.estado = ?'); args.push(estado); }
  if (q) {
    cond.push('(r.nombre LIKE ? OR r.apellido LIKE ? OR r.codigo LIKE ? OR r.email LIKE ? OR r.telefono LIKE ?)');
    args.push(...Array(5).fill(`%${q}%`));
  }
  if (filtro === 'llegadas') { cond.push('r.checkin = ?'); args.push(hoy()); }
  if (filtro === 'salidas') { cond.push('r.checkout = ?'); args.push(hoy()); }
  if (filtro === 'futuras') { cond.push('r.checkout >= ?'); args.push(hoy()); }
  // Reservas que ocupan habitación ese día (viene del calendario)
  if (dia) { cond.push('r.checkin <= ? AND r.checkout > ?'); args.push(dia, dia); }

  const lista = getDb()
    .prepare(
      `SELECT r.*, h.nombre habitacion_nombre FROM reservas r LEFT JOIN habitaciones h ON h.id = r.habitacion_id
       ${cond.length ? 'WHERE ' + cond.join(' AND ') : ''}
       ORDER BY r.checkin DESC, r.id DESC LIMIT 300`
    )
    .all(...args) as any[];

  const total = lista.reduce((a, r) => a + (r.estado === 'cancelada' || r.estado === 'no_show' ? 0 : r.total), 0);

  return (
    <>
      <Encabezado
        titulo="Reservas"
        bajada={`${lista.length} ${lista.length === 1 ? 'reserva' : 'reservas'}${dia ? ` alojadas el ${fechaDiaMes(dia)}` : ''} · ${clp(total)} en valor confirmado`}
        accion={<Link href="/admin/reservas/nueva" className="btn btn-cobre btn-sm">+ Nueva reserva</Link>}
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="sin-barra flex gap-1.5 overflow-x-auto">
          {FILTROS.map((f) => (
            <Link
              key={f.k}
              href={`/admin/reservas${f.k ? `?estado=${f.k}` : ''}`}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[0.8rem] font-semibold transition-colors ${
                estado === f.k && !filtro ? 'bg-cafe text-crema' : 'bg-white text-cafe/65 ring-1 ring-cafe/10 hover:bg-crema'
              }`}
            >
              {f.label}
            </Link>
          ))}
          <Link
            href="/admin/reservas?filtro=llegadas"
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[0.8rem] font-semibold transition-colors ${
              filtro === 'llegadas' ? 'bg-cafe text-crema' : 'bg-white text-cafe/65 ring-1 ring-cafe/10 hover:bg-crema'
            }`}
          >
            Llegan hoy
          </Link>
        </div>
        <form className="ml-auto flex gap-2" action="/admin/reservas">
          <input name="q" defaultValue={q} placeholder="Buscar nombre, código, correo…" className="campo w-56 py-2 text-[0.85rem]" />
          <button className="btn btn-fantasma btn-sm text-cafe">Buscar</button>
        </form>
      </div>

      <Panel sinPadding>
        {lista.length === 0 ? (
          <Vacio texto="No hay reservas con ese filtro." icono="llave" />
        ) : (
          <div className="overflow-x-auto">
            <table className="tabla-admin">
              <thead>
                <tr>
                  <th>Código</th><th>Huésped</th><th>Habitación</th><th>Entrada</th><th>Salida</th>
                  <th>Noches</th><th>Total</th><th>Pago</th><th>Estado</th><th>Origen</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((r) => (
                  <tr key={r.id}>
                    <td><Link href={`/admin/reservas/${r.id}`} className="font-mono text-[0.78rem] font-bold text-canela hover:text-fuego">{r.codigo}</Link></td>
                    <td>
                      <Link href={`/admin/reservas/${r.id}`} className="font-medium text-espresso hover:text-canela">{r.nombre} {r.apellido}</Link>
                      {r.telefono && <span className="block text-[0.72rem] text-cafe/45">{r.telefono}</span>}
                    </td>
                    <td className="text-cafe/70">{r.habitacion_nombre || '—'}</td>
                    <td className="whitespace-nowrap text-cafe/70">{fechaDiaMes(r.checkin)}</td>
                    <td className="whitespace-nowrap text-cafe/70">{fechaDiaMes(r.checkout)}</td>
                    <td className="text-cafe/70">{r.noches}</td>
                    <td className="whitespace-nowrap tabular-nums font-medium text-espresso">{clp(r.total)}</td>
                    <td>
                      <span className={`text-[0.75rem] font-semibold ${r.pago_estado === 'pagado' ? 'text-[#38663a]' : r.pago_estado === 'parcial' ? 'text-[#9a6412]' : 'text-cafe/45'}`}>
                        {ESTADOS_PAGO[r.pago_estado] || r.pago_estado}
                      </span>
                    </td>
                    <td><Pastilla estado={ESTADOS[r.estado] || ESTADOS.pendiente} /></td>
                    <td className="text-[0.75rem] capitalize text-cafe/45">{r.origen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
