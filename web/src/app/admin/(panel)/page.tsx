import Link from 'next/link';
import { Encabezado, Metrica, Panel, Vacio, Pastilla } from '@/components/admin/Piezas';
import Icono from '@/components/ui/Icono';
import { metricas, ocupacionPorDia } from '@/lib/reservas';
import { clp, ESTADOS } from '@/lib/formato';
import { hoy, fechaLarga, fechaDiaMes, parse, DIAS } from '@/lib/fechas';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function Resumen() {
  const m = metricas();
  const serie = ocupacionPorDia(hoy(), 21);
  const maxOcup = Math.max(1, ...serie.map((s) => s.ocupadas));
  const ultimas = getDb()
    .prepare(
      `SELECT r.*, h.nombre habitacion_nombre FROM reservas r LEFT JOIN habitaciones h ON h.id=r.habitacion_id
       ORDER BY r.creado_en DESC LIMIT 6`
    )
    .all() as any[];

  return (
    <>
      <Encabezado
        titulo={`Hola, buen ${new Date().getHours() < 13 ? 'día' : new Date().getHours() < 20 ? 'tarde' : 'noche'}`}
        bajada={fechaLarga(hoy())}
        accion={
          <div className="flex gap-2">
            <Link href="/admin/reservas/nueva" className="btn btn-cobre btn-sm">+ Nueva reserva</Link>
            <Link href="/admin/calendario" className="btn btn-fantasma btn-sm text-cafe">Calendario</Link>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metrica etiqueta="Ocupación hoy" valor={`${m.ocupacion}%`} detalle={`${m.ocupadasHoy} de ${m.totalHab} habitaciones`} icono="cama" tono="cobre" />
        <Metrica etiqueta="Llegadas hoy" valor={m.llegadas.length} detalle={m.llegadas.length ? 'Revisa los check-in' : 'Sin llegadas programadas'} icono="llave" tono="verde" href="/admin/reservas?filtro=llegadas" />
        <Metrica etiqueta="Por confirmar" valor={m.pendientes} detalle={m.pendientes ? 'Solicitudes esperando respuesta' : 'Todo al día'} icono="reloj" tono="fuego" href="/admin/reservas?estado=pendiente" />
        <Metrica etiqueta="Ingresos del mes" valor={clp(m.ingresosMes)} detalle={`${clp(m.cobradoMes)} ya cobrados`} icono="estrella" tono="azul" href="/admin/reportes" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel titulo="Ocupación próximas 3 semanas" accion={<Link href="/admin/calendario" className="text-[0.8rem] font-semibold text-canela hover:text-fuego">Ver calendario →</Link>}>
          <div className="flex h-44 items-end gap-1.5">
            {serie.map((d) => {
              const alto = Math.max(6, (d.ocupadas / maxOcup) * 100);
              const dia = parse(d.fecha).getDay();
              return (
                <div key={d.fecha} className="group relative flex flex-1 flex-col items-center justify-end gap-2">
                  <span className="pointer-events-none absolute -top-1 z-10 whitespace-nowrap rounded-lg bg-espresso px-2 py-1 text-[0.65rem] text-crema opacity-0 transition-opacity group-hover:opacity-100">
                    {d.ocupadas}/{m.totalHab} · {d.pct}%
                  </span>
                  <div
                    className="w-full rounded-t-md bg-[linear-gradient(180deg,var(--color-cobre),var(--color-canela))] transition-all duration-500 group-hover:brightness-110"
                    style={{ height: `${alto}%`, opacity: d.ocupadas ? 1 : 0.18 }}
                  />
                  <span className={`text-[0.6rem] ${dia === 0 || dia === 6 ? 'font-bold text-canela' : 'text-cafe/40'}`}>
                    {DIAS[dia][0].toUpperCase()}
                  </span>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel titulo="Hoy en la casa">
          <div className="space-y-6">
            <div>
              <p className="mb-3 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.13em] text-cafe/45">
                <Icono nombre="llave" className="h-3.5 w-3.5 text-cobre" /> Llegadas ({m.llegadas.length})
              </p>
              {m.llegadas.length === 0 ? (
                <p className="text-[0.82rem] text-cafe/45">Sin llegadas hoy.</p>
              ) : (
                <ul className="space-y-2">
                  {m.llegadas.map((r) => (
                    <li key={r.id}>
                      <Link href={`/admin/reservas/${r.id}`} className="flex items-center justify-between rounded-xl bg-crema px-3.5 py-2.5 text-[0.85rem] transition-colors hover:bg-arena/40">
                        <span className="font-medium text-espresso">{r.nombre} {r.apellido}</span>
                        <span className="text-[0.75rem] text-cafe/55">{r.habitacion_nombre}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <p className="mb-3 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.13em] text-cafe/45">
                <Icono nombre="mochila" className="h-3.5 w-3.5 text-cobre" /> Salidas ({m.salidas.length})
              </p>
              {m.salidas.length === 0 ? (
                <p className="text-[0.82rem] text-cafe/45">Sin salidas hoy.</p>
              ) : (
                <ul className="space-y-2">
                  {m.salidas.map((r) => (
                    <li key={r.id}>
                      <Link href={`/admin/reservas/${r.id}`} className="flex items-center justify-between rounded-xl bg-crema px-3.5 py-2.5 text-[0.85rem] transition-colors hover:bg-arena/40">
                        <span className="font-medium text-espresso">{r.nombre} {r.apellido}</span>
                        <span className="text-[0.75rem] text-cafe/55">{r.habitacion_nombre}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {m.mensajesNuevos > 0 && (
              <Link href="/admin/mensajes" className="flex items-center gap-3 rounded-xl bg-[#fdf1dc] px-4 py-3 text-[0.85rem] font-medium text-[#9a6412] transition-colors hover:bg-[#fbe8c8]">
                <Icono nombre="correo" className="h-4 w-4" />
                {m.mensajesNuevos} {m.mensajesNuevos === 1 ? 'mensaje sin leer' : 'mensajes sin leer'}
              </Link>
            )}
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel titulo="Próximas llegadas" sinPadding accion={<Link href="/admin/reservas" className="text-[0.8rem] font-semibold text-canela hover:text-fuego">Ver todas →</Link>}>
          {m.proximas.length === 0 ? (
            <Vacio texto="Todavía no hay reservas futuras." icono="reloj" />
          ) : (
            <div className="overflow-x-auto">
              <table className="tabla-admin">
                <thead>
                  <tr><th>Huésped</th><th>Habitación</th><th>Llegada</th><th>Noches</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  {m.proximas.map((r) => (
                    <tr key={r.id} className="cursor-pointer">
                      <td><Link href={`/admin/reservas/${r.id}`} className="font-medium text-espresso hover:text-canela">{r.nombre} {r.apellido}</Link></td>
                      <td className="text-cafe/70">{r.habitacion_nombre}</td>
                      <td className="text-cafe/70">{fechaDiaMes(r.checkin)}</td>
                      <td className="text-cafe/70">{r.noches}</td>
                      <td><Pastilla estado={ESTADOS[r.estado] || ESTADOS.pendiente} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel titulo="Últimas solicitudes" sinPadding>
          {ultimas.length === 0 ? (
            <Vacio texto="Aún no llegan reservas desde la web." icono="correo" />
          ) : (
            <div className="overflow-x-auto">
              <table className="tabla-admin">
                <thead>
                  <tr><th>Código</th><th>Huésped</th><th>Fechas</th><th>Total</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  {ultimas.map((r) => (
                    <tr key={r.id}>
                      <td><Link href={`/admin/reservas/${r.id}`} className="font-mono text-[0.78rem] font-semibold text-canela hover:text-fuego">{r.codigo}</Link></td>
                      <td className="font-medium text-espresso">{r.nombre} {r.apellido}</td>
                      <td className="whitespace-nowrap text-cafe/70">{fechaDiaMes(r.checkin)} → {fechaDiaMes(r.checkout)}</td>
                      <td className="tabular-nums text-cafe/70">{clp(r.total)}</td>
                      <td><Pastilla estado={ESTADOS[r.estado] || ESTADOS.pendiente} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
