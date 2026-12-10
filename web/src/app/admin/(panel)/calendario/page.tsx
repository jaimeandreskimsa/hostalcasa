import Link from 'next/link';
import { Encabezado, Panel } from '@/components/admin/Piezas';
import { getDb } from '@/lib/db';
import { habitaciones } from '@/lib/reservas';
import { MESES, DIAS, hoy, iso, parse } from '@/lib/fechas';
import { clp, ESTADOS } from '@/lib/formato';

export const dynamic = 'force-dynamic';

const COLORES: Record<string, string> = {
  pendiente: 'bg-[#e8b866] text-[#4a2c1d]',
  confirmada: 'bg-[#8a6b4f] text-white',
  checkin: 'bg-[#4c5f4a] text-white',
  checkout: 'bg-[#b9ada3] text-white',
  cancelada: 'bg-[#e3d7cc] text-cafe/60',
  no_show: 'bg-[#e3d7cc] text-cafe/60',
  bloqueo: 'bg-[repeating-linear-gradient(45deg,#cbbcae,#cbbcae_5px,#ded2c6_5px,#ded2c6_10px)] text-cafe/70',
};

export default async function Calendario({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const base = parse(hoy());
  const anio = Number(sp.anio) || base.getFullYear();
  const mes = sp.mes !== undefined ? Number(sp.mes) : base.getMonth();

  const primero = new Date(anio, mes, 1);
  const dias = new Date(anio, mes + 1, 0).getDate();
  const desde = iso(primero);
  const hasta = iso(new Date(anio, mes, dias));
  const finExclusivo = iso(new Date(anio, mes + 1, 1));

  const habs = habitaciones(false);
  const db = getDb();
  const reservas = db
    .prepare(
      `SELECT * FROM reservas WHERE estado NOT IN ('cancelada','no_show')
       AND checkin < ? AND checkout > ? ORDER BY checkin`
    )
    .all(finExclusivo, desde) as any[];
  const bloqueos = db.prepare('SELECT * FROM bloqueos WHERE desde < ? AND hasta > ?').all(finExclusivo, desde) as any[];

  const fechas = Array.from({ length: dias }, (_, i) => iso(new Date(anio, mes, i + 1)));
  const hoyISO = hoy();

  // Cada tipo tiene varias habitaciones: la celda cuenta cuántas están tomadas ese día
  const celda = (habId: number, fecha: string) => {
    const rs = reservas.filter((x) => x.habitacion_id === habId && x.checkin <= fecha && x.checkout > fecha);
    const bl = bloqueos.filter((x) => x.habitacion_id === habId && x.desde <= fecha && x.hasta > fecha);
    return { reservas: rs, bloqueos: bl, tomadas: rs.length + bl.length };
  };

  const mesAnterior = mes === 0 ? { anio: anio - 1, mes: 11 } : { anio, mes: mes - 1 };
  const mesSiguiente = mes === 11 ? { anio: anio + 1, mes: 0 } : { anio, mes: mes + 1 };

  const totalUnidades = habs.filter((h) => h.activa).reduce((a, h) => a + (h.unidades || 1), 0) || 1;
  const ocupadasMes = fechas.reduce((acc, f) => acc + habs.reduce((s, h) => s + celda(h.id, f).reservas.length, 0), 0);
  const ocupacionMedia = Math.round((ocupadasMes / (totalUnidades * dias)) * 100) || 0;

  return (
    <>
      <Encabezado
        titulo="Calendario de ocupación"
        bajada={`${MESES[mes]} de ${anio} · ocupación promedio ${ocupacionMedia}%`}
        accion={
          <div className="flex items-center gap-2">
            <Link href={`/admin/calendario?anio=${mesAnterior.anio}&mes=${mesAnterior.mes}`} className="btn btn-fantasma btn-sm text-cafe" aria-label="Mes anterior">←</Link>
            <Link href="/admin/calendario" className="btn btn-fantasma btn-sm text-cafe">Hoy</Link>
            <Link href={`/admin/calendario?anio=${mesSiguiente.anio}&mes=${mesSiguiente.mes}`} className="btn btn-fantasma btn-sm text-cafe" aria-label="Mes siguiente">→</Link>
            <Link href="/admin/reservas/nueva" className="btn btn-cobre btn-sm">+ Reserva</Link>
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-4 text-[0.75rem] text-cafe/60">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 rounded bg-[#c9b094]" />Quedan habitaciones</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 rounded bg-[#8a6b4f]" />Tipo completo</span>
        <span className="inline-flex items-center gap-1.5"><span className={`h-3 w-5 rounded ${COLORES.bloqueo}`} />Bloqueada</span>
        <span className="text-cafe/45">El número indica cuántas habitaciones de ese tipo están tomadas.</span>
      </div>

      <Panel sinPadding>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[0.72rem]">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 min-w-[190px] border-b border-r border-cafe/10 bg-white px-4 py-3 text-left text-[0.66rem] font-bold uppercase tracking-[0.1em] text-cafe/50">
                  Habitación
                </th>
                {fechas.map((f) => {
                  const d = parse(f);
                  const finde = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <th
                      key={f}
                      className={`min-w-[34px] border-b border-cafe/10 px-1 py-2 text-center font-semibold ${
                        f === hoyISO ? 'bg-cobre/15 text-canela' : finde ? 'bg-crema/60 text-cafe/55' : 'text-cafe/45'
                      }`}
                    >
                      <span className="block text-[0.58rem] font-normal opacity-70">{DIAS[d.getDay()][0]}</span>
                      {d.getDate()}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {habs.map((h) => (
                <tr key={h.id} className="group">
                  <td className="sticky left-0 z-10 border-b border-r border-cafe/8 bg-white px-4 py-2.5 transition-colors group-hover:bg-crema/50">
                    <Link href={`/admin/habitaciones/${h.id}`} className="block">
                      <span className={`block text-[0.82rem] font-medium ${h.activa ? 'text-espresso' : 'text-cafe/40 line-through'}`}>{h.nombre}</span>
                      <span className="block text-[0.66rem] text-cafe/45">{h.unidades || 1} {(h.unidades || 1) === 1 ? 'hab.' : 'habs.'} · {clp(h.precio_base)}</span>
                    </Link>
                  </td>
                  {fechas.map((f) => {
                    const c = celda(h.id, f);
                    const total = h.unidades || 1;
                    const d = parse(f);
                    const finde = d.getDay() === 0 || d.getDay() === 6;
                    const lleno = c.tomadas >= total;
                    const titulo =
                      c.tomadas === 0
                        ? `Libres ${total} de ${total} — ${f}`
                        : [
                            `${c.tomadas} de ${total} tomadas — ${f}`,
                            ...c.reservas.map((r) => `· ${r.nombre} ${r.apellido} (${ESTADOS[r.estado]?.label})`),
                            ...c.bloqueos.map((b) => `· Bloqueada: ${b.motivo}`),
                          ].join('\n');

                    if (c.tomadas === 0) {
                      return (
                        <td key={f} className={`border-b border-l border-cafe/6 p-0 ${f === hoyISO ? 'bg-cobre/8' : finde ? 'bg-crema/40' : ''}`}>
                          <Link href={`/admin/reservas/nueva?habitacion=${h.id}&checkin=${f}`} title={titulo} className="block h-9 w-full transition-colors hover:bg-cobre/20" />
                        </td>
                      );
                    }

                    // Una sola reserva: se entra directo a ella. Varias: se va al listado del día.
                    const destino =
                      c.reservas.length === 1 && c.bloqueos.length === 0
                        ? `/admin/reservas/${c.reservas[0].id}`
                        : `/admin/reservas?desde=${f}`;

                    return (
                      <td key={f} className="border-b border-l border-cafe/6 p-0">
                        <Link
                          href={destino}
                          title={titulo}
                          className={`flex h-9 w-full items-center justify-center text-[0.68rem] font-bold transition-opacity hover:opacity-80 ${
                            c.bloqueos.length && !c.reservas.length
                              ? COLORES.bloqueo
                              : lleno
                                ? 'bg-[#8a6b4f] text-white'
                                : 'bg-[#c9b094] text-[#3b2318]'
                          }`}
                        >
                          {c.tomadas}/{total}
                        </Link>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <p className="mt-4 text-[0.78rem] text-cafe/50">
        Haz clic en una celda libre para crear una reserva, o en una barra para abrir la reserva existente.
        Para bloquear fechas por mantenimiento ve a <Link href="/admin/tarifas" className="text-canela hover:text-fuego">Tarifas y bloqueos</Link>.
      </p>
    </>
  );
}
