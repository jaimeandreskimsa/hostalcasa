import { Encabezado, Panel, Vacio } from '@/components/admin/Piezas';
import { BotonEnviar, Confirmar } from '@/components/admin/Ui';
import FormAccion from '@/components/admin/FormAccion';
import { getDb } from '@/lib/db';
import { habitaciones } from '@/lib/reservas';
import { clp } from '@/lib/formato';
import { fechaLarga, fechaSinAnio, hoy, sumarDias } from '@/lib/fechas';
import {
  accionGuardarTemporada, accionEliminarTemporada, accionTarifaDia,
  accionEliminarTarifaDia, accionBloquear, accionDesbloquear,
} from '../../acciones';

export const dynamic = 'force-dynamic';

export default function Tarifas() {
  const db = getDb();
  const habs = habitaciones(false);
  const temporadas = db.prepare('SELECT * FROM temporadas ORDER BY desde').all() as any[];
  const especiales = db
    .prepare('SELECT t.*, h.nombre habitacion FROM tarifas_dia t JOIN habitaciones h ON h.id=t.habitacion_id WHERE t.fecha >= ? ORDER BY t.fecha LIMIT 60')
    .all(hoy()) as any[];
  const bloqueos = db
    .prepare('SELECT b.*, h.nombre habitacion FROM bloqueos b LEFT JOIN habitaciones h ON h.id=b.habitacion_id WHERE b.hasta >= ? ORDER BY b.desde')
    .all(hoy()) as any[];

  return (
    <>
      <Encabezado
        titulo="Tarifas y bloqueos"
        bajada="Temporadas, precios especiales por fecha y cierre de habitaciones por mantenimiento."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Temporadas */}
        <Panel titulo="Temporadas">
          <FormAccion accion={accionGuardarTemporada}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="etiqueta" htmlFor="t-nombre">Nombre</label>
                <input id="t-nombre" name="nombre" required className="campo" placeholder="Temporada alta verano" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="t-desde">Desde</label>
                <input id="t-desde" name="desde" type="date" required className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="t-hasta">Hasta</label>
                <input id="t-hasta" name="hasta" type="date" required className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="t-tipo">Ajuste</label>
                <select id="t-tipo" name="tipo_ajuste" className="campo">
                  <option value="porcentaje">Porcentaje sobre la tarifa base</option>
                  <option value="fijo">Precio fijo por noche</option>
                </select>
              </div>
              <div>
                <label className="etiqueta" htmlFor="t-valor">Valor (% o CLP)</label>
                <input id="t-valor" name="valor" type="number" defaultValue={20} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="t-min">Mínimo de noches</label>
                <input id="t-min" name="min_noches" type="number" min={1} defaultValue={1} className="campo" />
              </div>
              <label className="flex cursor-pointer items-end gap-2 pb-2">
                <input type="checkbox" name="activa" defaultChecked className="h-4 w-4 accent-[#b07d56]" />
                <span className="text-[0.85rem] text-espresso">Activa</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-crema px-4 py-3 sm:col-span-2">
                <input type="checkbox" name="anual" defaultChecked className="h-4 w-4 accent-[#b07d56]" />
                <span className="text-[0.85rem] text-espresso">Se repite todos los años <span className="text-cafe/50">(solo importan el día y el mes)</span></span>
              </label>
            </div>
            <BotonEnviar className="btn btn-cobre btn-sm">Agregar temporada</BotonEnviar>
          </FormAccion>

          <div className="mt-6 space-y-2">
            {temporadas.length === 0 ? (
              <p className="text-sm text-cafe/50">Sin temporadas configuradas: se usa siempre la tarifa base.</p>
            ) : (
              temporadas.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl bg-crema px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[0.88rem] font-medium text-espresso">
                      {t.nombre}
                      {!t.activa && <span className="ml-2 text-[0.7rem] text-cafe/45">(inactiva)</span>}
                    </p>
                    <p className="text-[0.74rem] text-cafe/55">
                      {t.anual ? `Cada año, ${fechaSinAnio(t.desde)} → ${fechaSinAnio(t.hasta)}` : `${fechaLarga(t.desde)} → ${fechaLarga(t.hasta)}`} ·{' '}
                      {t.tipo_ajuste === 'fijo' ? clp(t.valor) : `${t.valor > 0 ? '+' : ''}${t.valor}%`}
                      {t.min_noches > 1 && ` · mín. ${t.min_noches} noches`}
                    </p>
                  </div>
                  <form action={accionEliminarTemporada}>
                    <input type="hidden" name="id" value={t.id} />
                    <Confirmar mensaje={`¿Eliminar la temporada "${t.nombre}"?`} className="shrink-0 rounded-lg px-2 py-1 text-[0.75rem] text-[#a2412a] hover:bg-[#fae5e0]">Eliminar</Confirmar>
                  </form>
                </div>
              ))
            )}
          </div>
        </Panel>

        {/* Precios por fecha */}
        <Panel titulo="Precio especial por fechas">
          <FormAccion accion={accionTarifaDia}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="etiqueta" htmlFor="p-hab">Habitación</label>
                <select id="p-hab" name="habitacion_id" required className="campo">
                  {habs.map((h) => <option key={h.id} value={h.id}>{h.nombre} ({clp(h.precio_base)})</option>)}
                </select>
              </div>
              <div>
                <label className="etiqueta" htmlFor="p-desde">Desde</label>
                <input id="p-desde" name="desde" type="date" required defaultValue={hoy()} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="p-hasta">Hasta</label>
                <input id="p-hasta" name="hasta" type="date" required defaultValue={sumarDias(hoy(), 2)} className="campo" />
              </div>
              <div className="sm:col-span-2">
                <label className="etiqueta" htmlFor="p-precio">Precio por noche (CLP)</label>
                <input id="p-precio" name="precio" type="number" min={0} step={1000} required className="campo" />
              </div>
            </div>
            <BotonEnviar className="btn btn-cobre btn-sm">Aplicar precio</BotonEnviar>
            <p className="text-[0.74rem] text-cafe/50">Manda sobre cualquier temporada. Útil para feriados, fiestas patrias o eventos.</p>
          </FormAccion>

          <div className="mt-6 max-h-64 space-y-1.5 overflow-y-auto">
            {especiales.length === 0 ? (
              <p className="text-sm text-cafe/50">Sin precios especiales cargados.</p>
            ) : (
              especiales.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-lg bg-crema px-3.5 py-2 text-[0.8rem]">
                  <span className="truncate text-cafe/75">{fechaLarga(t.fecha)} · {t.habitacion}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <strong className="text-espresso">{clp(t.precio)}</strong>
                    <form action={accionEliminarTarifaDia}>
                      <input type="hidden" name="id" value={t.id} />
                      <button className="rounded px-1.5 text-[#a2412a] hover:bg-[#fae5e0]">✕</button>
                    </form>
                  </span>
                </div>
              ))
            )}
          </div>
        </Panel>

        {/* Bloqueos */}
        <Panel titulo="Bloquear habitación" className="xl:col-span-2">
          <div className="grid gap-8 lg:grid-cols-2">
            <FormAccion accion={accionBloquear}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="etiqueta" htmlFor="b-hab">Habitación</label>
                  <select id="b-hab" name="habitacion_id" required className="campo">
                    {habs.map((h) => <option key={h.id} value={h.id}>{h.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="etiqueta" htmlFor="b-desde">Desde</label>
                  <input id="b-desde" name="desde" type="date" required defaultValue={hoy()} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="b-hasta">Hasta (excluido)</label>
                  <input id="b-hasta" name="hasta" type="date" required defaultValue={sumarDias(hoy(), 1)} className="campo" />
                </div>
                <div className="sm:col-span-2">
                  <label className="etiqueta" htmlFor="b-motivo">Motivo</label>
                  <input id="b-motivo" name="motivo" className="campo" placeholder="Mantenimiento, pintura, uso familiar…" />
                </div>
              </div>
              <BotonEnviar className="btn btn-cobre btn-sm">Bloquear fechas</BotonEnviar>
            </FormAccion>

            <div>
              <p className="mb-3 text-[0.7rem] font-bold uppercase tracking-[0.13em] text-cafe/45">Bloqueos vigentes</p>
              {bloqueos.length === 0 ? (
                <p className="text-sm text-cafe/50">No hay habitaciones bloqueadas.</p>
              ) : (
                <div className="space-y-2">
                  {bloqueos.map((b) => (
                    <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl bg-crema px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[0.86rem] font-medium text-espresso">{b.habitacion}</p>
                        <p className="text-[0.74rem] text-cafe/55">{fechaLarga(b.desde)} → {fechaLarga(b.hasta)} · {b.motivo}</p>
                      </div>
                      <form action={accionDesbloquear}>
                        <input type="hidden" name="id" value={b.id} />
                        <button className="shrink-0 rounded-lg px-2 py-1 text-[0.75rem] text-[#a2412a] hover:bg-[#fae5e0]">Liberar</button>
                      </form>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
