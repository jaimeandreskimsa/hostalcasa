import { Encabezado, Panel, Metrica, Vacio } from '@/components/admin/Piezas';
import { getDb } from '@/lib/db';
import { clp, numero } from '@/lib/formato';
import { MESES, hoy } from '@/lib/fechas';

export const dynamic = 'force-dynamic';

export default async function Reportes({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const anio = Number(sp.anio) || new Date().getFullYear();
  const db = getDb();
  const activas = "estado IN ('confirmada','checkin','checkout')";
  const habsActivas = (db.prepare('SELECT COUNT(*) c FROM habitaciones WHERE activa=1').get() as { c: number }).c || 1;

  const porMes = db
    .prepare(
      `SELECT substr(checkin,6,2) mes, COUNT(*) reservas, SUM(noches) noches, SUM(total) ingresos, SUM(monto_pagado) cobrado
       FROM reservas WHERE ${activas} AND substr(checkin,1,4)=? GROUP BY mes ORDER BY mes`
    )
    .all(String(anio)) as any[];

  const porHabitacion = db
    .prepare(
      `SELECT h.nombre, h.tipo, COUNT(r.id) reservas, COALESCE(SUM(r.noches),0) noches, COALESCE(SUM(r.total),0) ingresos
       FROM habitaciones h LEFT JOIN reservas r ON r.habitacion_id=h.id AND ${activas} AND substr(r.checkin,1,4)=?
       GROUP BY h.id ORDER BY ingresos DESC`
    )
    .all(String(anio)) as any[];

  const porOrigen = db
    .prepare(`SELECT origen, COUNT(*) c, SUM(total) t FROM reservas WHERE ${activas} AND substr(checkin,1,4)=? GROUP BY origen ORDER BY c DESC`)
    .all(String(anio)) as any[];

  const totalAnio = porMes.reduce((a, m) => a + m.ingresos, 0);
  const nochesAnio = porMes.reduce((a, m) => a + m.noches, 0);
  const reservasAnio = porMes.reduce((a, m) => a + m.reservas, 0);
  const maxMes = Math.max(1, ...porMes.map((m) => m.ingresos));
  const ocupacionAnio = Math.round((nochesAnio / (habsActivas * 365)) * 100);
  const ticket = reservasAnio ? Math.round(totalAnio / reservasAnio) : 0;
  const anios = [anio - 2, anio - 1, anio, anio + 1];

  return (
    <>
      <Encabezado
        titulo={`Reportes ${anio}`}
        bajada="Ingresos, ocupación y rendimiento por habitación."
        accion={
          <div className="flex flex-wrap items-center gap-2">
            {anios.map((y) => (
              <a key={y} href={`/admin/reportes?anio=${y}`} className={`rounded-full px-3 py-1.5 text-[0.8rem] font-semibold transition-colors ${y === anio ? 'bg-cafe text-crema' : 'bg-white text-cafe/60 ring-1 ring-cafe/10 hover:bg-crema'}`}>{y}</a>
            ))}
            <a href={`/api/exportar?desde=${anio}-01-01&hasta=${anio}-12-31`} className="btn btn-cobre btn-sm">Exportar CSV</a>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metrica etiqueta="Ingresos del año" valor={clp(totalAnio)} detalle={`${numero(reservasAnio)} reservas`} icono="estrella" tono="cobre" />
        <Metrica etiqueta="Noches vendidas" valor={numero(nochesAnio)} detalle={`${habsActivas} habitaciones activas`} icono="cama" tono="verde" />
        <Metrica etiqueta="Ocupación anual" valor={`${ocupacionAnio}%`} detalle="Sobre el total de noches disponibles" icono="montana" tono="azul" />
        <Metrica etiqueta="Ticket promedio" valor={clp(ticket)} detalle="Por reserva" icono="llave" tono="fuego" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel titulo="Ingresos por mes">
          {porMes.length === 0 ? (
            <Vacio texto={`Sin reservas registradas en ${anio}.`} icono="reloj" />
          ) : (
            <>
              <div className="flex h-52 items-end gap-2">
                {MESES.map((nombre, i) => {
                  const m = porMes.find((x) => Number(x.mes) === i + 1);
                  const v = m?.ingresos || 0;
                  return (
                    <div key={nombre} className="group relative flex flex-1 flex-col items-center justify-end gap-2">
                      <span className="pointer-events-none absolute -top-2 z-10 whitespace-nowrap rounded-lg bg-espresso px-2 py-1 text-[0.65rem] text-crema opacity-0 transition-opacity group-hover:opacity-100">
                        {clp(v)} · {m?.reservas || 0} reservas
                      </span>
                      <div
                        className="w-full rounded-t-lg bg-[linear-gradient(180deg,var(--color-cobre),var(--color-canela))] transition-all duration-500 group-hover:brightness-110"
                        style={{ height: `${Math.max(3, (v / maxMes) * 100)}%`, opacity: v ? 1 : 0.15 }}
                      />
                      <span className="text-[0.6rem] uppercase text-cafe/45">{nombre.slice(0, 3)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6 overflow-x-auto">
                <table className="tabla-admin">
                  <thead><tr><th>Mes</th><th>Reservas</th><th>Noches</th><th>Ingresos</th><th>Cobrado</th></tr></thead>
                  <tbody>
                    {porMes.map((m) => (
                      <tr key={m.mes}>
                        <td className="capitalize text-espresso">{MESES[Number(m.mes) - 1]}</td>
                        <td className="text-cafe/70">{m.reservas}</td>
                        <td className="text-cafe/70">{m.noches}</td>
                        <td className="tabular-nums font-medium text-espresso">{clp(m.ingresos)}</td>
                        <td className="tabular-nums text-cafe/70">{clp(m.cobrado)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel titulo="Por canal de venta" sinPadding>
            {porOrigen.length === 0 ? (
              <p className="p-6 text-sm text-cafe/50">Sin datos.</p>
            ) : (
              <ul className="divide-y divide-cafe/8">
                {porOrigen.map((o) => (
                  <li key={o.origen} className="flex items-center justify-between px-5 py-3">
                    <span className="text-[0.86rem] capitalize text-espresso">{o.origen || 'sin especificar'}</span>
                    <span className="text-[0.78rem] text-cafe/60">{o.c} · {clp(o.t)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel titulo="Rendimiento por habitación" sinPadding>
            <div className="max-h-[420px] overflow-y-auto">
              <table className="tabla-admin">
                <thead><tr><th>Habitación</th><th>Res.</th><th>Noches</th><th>Ingresos</th></tr></thead>
                <tbody>
                  {porHabitacion.map((h) => (
                    <tr key={h.nombre}>
                      <td>
                        <span className="block text-[0.84rem] font-medium text-espresso">{h.nombre}</span>
                        <span className="text-[0.68rem] text-cafe/45">{h.tipo}</span>
                      </td>
                      <td className="text-cafe/70">{h.reservas}</td>
                      <td className="text-cafe/70">{h.noches}</td>
                      <td className="tabular-nums font-medium text-espresso">{clp(h.ingresos)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      </div>

      <p className="mt-6 text-[0.78rem] text-cafe/50">
        Los reportes consideran reservas confirmadas, en curso y finalizadas. Las canceladas y los no-show quedan fuera.
      </p>
    </>
  );
}
