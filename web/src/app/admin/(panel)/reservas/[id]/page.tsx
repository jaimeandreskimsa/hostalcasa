import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Encabezado, Panel, Pastilla } from '@/components/admin/Piezas';
import { Confirmar } from '@/components/admin/Ui';
import FormReserva from '@/components/admin/FormReserva';
import Icono from '@/components/ui/Icono';
import { getDb, getAjustes } from '@/lib/db';
import { habitaciones } from '@/lib/reservas';
import { clp, ESTADOS, ESTADOS_PAGO } from '@/lib/formato';
import { fechaLarga } from '@/lib/fechas';
import { accionActualizarReserva, accionCambiarEstado, accionEliminarReserva, accionRegistrarPago } from '../../../acciones';

export const dynamic = 'force-dynamic';

const TRANSICIONES: Record<string, { a: string; label: string; clase: string }[]> = {
  pendiente: [
    { a: 'confirmada', label: 'Confirmar reserva', clase: 'btn btn-cobre btn-sm' },
    { a: 'cancelada', label: 'Cancelar', clase: 'btn btn-fantasma btn-sm text-cafe' },
  ],
  confirmada: [
    { a: 'checkin', label: 'Registrar check-in', clase: 'btn btn-cobre btn-sm' },
    { a: 'no_show', label: 'No show', clase: 'btn btn-fantasma btn-sm text-cafe' },
    { a: 'cancelada', label: 'Cancelar', clase: 'btn btn-fantasma btn-sm text-cafe' },
  ],
  checkin: [{ a: 'checkout', label: 'Registrar check-out', clase: 'btn btn-cobre btn-sm' }],
  checkout: [{ a: 'confirmada', label: 'Reabrir', clase: 'btn btn-fantasma btn-sm text-cafe' }],
  cancelada: [{ a: 'confirmada', label: 'Reactivar', clase: 'btn btn-fantasma btn-sm text-cafe' }],
  no_show: [{ a: 'confirmada', label: 'Reactivar', clase: 'btn btn-fantasma btn-sm text-cafe' }],
};

export default async function DetalleReserva({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = getDb()
    .prepare('SELECT r.*, h.nombre habitacion_nombre FROM reservas r LEFT JOIN habitaciones h ON h.id=r.habitacion_id WHERE r.id=?')
    .get(Number(id)) as any;
  if (!r) notFound();

  const a = getAjustes();
  const habs = habitaciones(false).map((h) => ({ id: h.id, nombre: h.nombre, tipo: h.tipo, capacidad: h.capacidad, precio_base: h.precio_base }));
  const desglose: { fecha: string; precio: number }[] = JSON.parse(r.desglose || '[]');
  const saldo = r.total - r.monto_pagado;
  const wa = (r.telefono || '').replace(/\D/g, '');

  return (
    <>
      <Encabezado
        titulo={`${r.nombre} ${r.apellido}`.trim()}
        bajada={`Reserva ${r.codigo} · creada el ${fechaLarga(r.creado_en.slice(0, 10))}`}
        accion={
          <div className="flex flex-wrap items-center gap-2">
            {(TRANSICIONES[r.estado] || []).map((t) => (
              <form key={t.a} action={accionCambiarEstado}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="estado" value={t.a} />
                <button className={t.clase}>{t.label}</button>
              </form>
            ))}
            <Link href="/admin/reservas" className="btn btn-fantasma btn-sm text-cafe">Volver</Link>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[1.25rem] border border-cafe/10 bg-white p-5">
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.13em] text-cafe/45">Estado</p>
          <div className="mt-2.5"><Pastilla estado={ESTADOS[r.estado] || ESTADOS.pendiente} /></div>
        </div>
        <div className="rounded-[1.25rem] border border-cafe/10 bg-white p-5">
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.13em] text-cafe/45">Estadía</p>
          <p className="mt-2 text-[0.88rem] font-medium text-espresso">{fechaLarga(r.checkin)}</p>
          <p className="text-[0.78rem] text-cafe/55">al {fechaLarga(r.checkout)} · {r.noches} {r.noches === 1 ? 'noche' : 'noches'}</p>
        </div>
        <div className="rounded-[1.25rem] border border-cafe/10 bg-white p-5">
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.13em] text-cafe/45">Total</p>
          <p className="mt-1.5 font-display text-2xl text-espresso">{clp(r.total)}</p>
          <p className="text-[0.75rem] text-cafe/55">{ESTADOS_PAGO[r.pago_estado]} · saldo {clp(saldo)}</p>
          {r.abono > 0 && (
            <p className="mt-1 text-[0.72rem] text-cafe/55">
              Abono en línea: {clp(r.abono)}
              {r.flow_orden ? ` · orden Flow ${r.flow_orden}` : ''}
              {r.estado === 'pendiente' && r.monto_pagado === 0 && r.expira_en ? ' · esperando pago' : ''}
            </p>
          )}
        </div>
        <div className="rounded-[1.25rem] border border-cafe/10 bg-white p-5">
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.13em] text-cafe/45">Contacto</p>
          <div className="mt-2 space-y-1 text-[0.82rem]">
            {r.telefono ? (
              <a href={wa ? `https://wa.me/${wa.length > 9 ? wa : '56' + wa}` : `tel:${r.telefono}`} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-canela hover:text-fuego">
                <Icono nombre="telefono" className="h-3.5 w-3.5" />{r.telefono}
              </a>
            ) : <span className="text-cafe/40">Sin teléfono</span>}
            {r.email ? (
              <a href={`mailto:${r.email}`} className="flex items-center gap-1.5 truncate text-canela hover:text-fuego">
                <Icono nombre="correo" className="h-3.5 w-3.5 shrink-0" />{r.email}
              </a>
            ) : <span className="block text-cafe/40">Sin correo</span>}
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Panel titulo="Registrar pago" className="lg:col-span-1">
          <form action={accionRegistrarPago} className="space-y-4">
            <input type="hidden" name="id" value={r.id} />
            <div>
              <label className="etiqueta" htmlFor="pago">Monto recibido (acumulado)</label>
              <input id="pago" name="monto_pagado" type="number" min={0} step={1000} defaultValue={r.monto_pagado} className="campo" />
            </div>
            <div>
              <label className="etiqueta" htmlFor="metodo">Método</label>
              <select id="metodo" name="pago_metodo" defaultValue={r.pago_metodo} className="campo">
                <option value="">—</option>
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="debito">Débito</option>
                <option value="credito">Crédito</option>
                <option value="otro">Otro</option>
                    {r.pago_metodo && !['', 'efectivo', 'transferencia', 'debito', 'credito', 'otro'].includes(r.pago_metodo) && (
                      <option value={r.pago_metodo}>{r.pago_metodo}</option>
                    )}
              </select>
            </div>
            <button className="btn btn-cobre btn-sm w-full">Guardar pago</button>
            <p className="text-[0.75rem] text-cafe/50">Al igualar el total se marca como pagada automáticamente.</p>
          </form>
        </Panel>

        <Panel titulo="Detalle por noche" className="lg:col-span-2" sinPadding>
          {desglose.length === 0 ? (
            <p className="p-6 text-sm text-cafe/50">Sin desglose guardado (reserva creada manualmente).</p>
          ) : (
            <div className="max-h-[260px] overflow-y-auto">
              <table className="tabla-admin">
                <thead><tr><th>Noche</th><th className="text-right">Tarifa</th></tr></thead>
                <tbody>
                  {desglose.map((d) => (
                    <tr key={d.fecha}>
                      <td className="text-cafe/70">{fechaLarga(d.fecha)}</td>
                      <td className="text-right tabular-nums text-espresso">{clp(d.precio)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>

      {r.notas && (
        <div className="mb-6 rounded-[1.25rem] border border-cobre/25 bg-[#fdf6ee] p-5">
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.13em] text-canela">Comentario del huésped</p>
          <p className="mt-2 text-[0.9rem] leading-relaxed text-cafe/80">{r.notas}</p>
        </div>
      )}

      <h2 className="mb-4 font-display text-xl text-espresso">Editar reserva</h2>
      <FormReserva accion={accionActualizarReserva} habitaciones={habs} reserva={r} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[1.25rem] border border-[#e6b8ab] bg-[#fdf0ec] p-5">
        <div>
          <p className="font-semibold text-[#a2412a]">Eliminar reserva</p>
          <p className="text-[0.82rem] text-[#a2412a]/70">Se borra definitivamente. Si solo quieres liberar la pieza, márcala como cancelada.</p>
        </div>
        <form action={accionEliminarReserva}>
          <input type="hidden" name="id" value={r.id} />
          <Confirmar mensaje={`¿Eliminar la reserva ${r.codigo}? No se puede deshacer.`} className="btn btn-sm bg-[#a2412a] text-white">
            Eliminar
          </Confirmar>
        </form>
      </div>

      <p className="mt-6 text-center text-[0.75rem] text-cafe/40">
        Enlace para el huésped: <Link href={`/reserva/${r.codigo}`} target="_blank" className="text-canela hover:text-fuego">{a.sitio_nombre.toLowerCase().replace(/\s/g, '')}.cl/reserva/{r.codigo}</Link>
      </p>
    </>
  );
}
