'use client';
import { useActionState, useEffect, useState } from 'react';
import { BotonEnviar, Aviso } from './Ui';
import { clp } from '@/lib/formato';

type Hab = { id: number; nombre: string; tipo: string; capacidad: number; precio_base: number };
type Estado = { ok?: boolean; error?: string; mensaje?: string };

export default function FormReserva({
  accion,
  habitaciones,
  reserva,
}: {
  accion: (prev: Estado, fd: FormData) => Promise<Estado>;
  habitaciones: Hab[];
  reserva?: Record<string, any>;
}) {
  const [estado, enviar] = useActionState(accion, {});
  const r = reserva || {};
  const [habId, setHabId] = useState<number>(r.habitacion_id || habitaciones[0]?.id || 0);
  const [checkin, setCheckin] = useState<string>(r.checkin || '');
  const [checkout, setCheckout] = useState<string>(r.checkout || '');
  const [total, setTotal] = useState<number>(r.total || 0);
  const [tocado, setTocado] = useState(false);

  const hab = habitaciones.find((h) => h.id === Number(habId));
  const noches = checkin && checkout ? Math.max(0, Math.round((new Date(checkout + 'T00:00').getTime() - new Date(checkin + 'T00:00').getTime()) / 86400000)) : 0;

  useEffect(() => {
    if (tocado || !hab || noches < 1) return;
    setTotal(hab.precio_base * noches);
  }, [hab, noches, tocado]);

  return (
    <form action={enviar} className="space-y-6">
      {r.id ? <input type="hidden" name="id" value={r.id} /> : null}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <fieldset className="rounded-[1.5rem] border border-cafe/10 bg-white p-6">
            <legend className="px-2 font-display text-lg text-espresso">Estadía</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="etiqueta" htmlFor="habitacion_id">Habitación *</label>
                <select id="habitacion_id" name="habitacion_id" required value={habId} onChange={(e) => { setHabId(Number(e.target.value)); setTocado(false); }} className="campo">
                  {habitaciones.map((h) => (
                    <option key={h.id} value={h.id}>{h.nombre} — {h.tipo} ({h.capacidad} pax · {clp(h.precio_base)})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="etiqueta" htmlFor="checkin">Check-in *</label>
                <input id="checkin" name="checkin" type="date" required value={checkin} onChange={(e) => { setCheckin(e.target.value); setTocado(false); }} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="checkout">Check-out *</label>
                <input id="checkout" name="checkout" type="date" required value={checkout} onChange={(e) => { setCheckout(e.target.value); setTocado(false); }} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="adultos">Adultos</label>
                <input id="adultos" name="adultos" type="number" min={1} max={10} defaultValue={r.adultos || 1} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="ninos">Niños</label>
                <input id="ninos" name="ninos" type="number" min={0} max={10} defaultValue={r.ninos || 0} className="campo" />
              </div>
            </div>
            {noches > 0 && (
              <p className="mt-4 rounded-xl bg-crema px-4 py-3 text-[0.82rem] text-cafe/70">
                {noches} {noches === 1 ? 'noche' : 'noches'}
                {hab && <> · tarifa base {clp(hab.precio_base)} → sugerido <strong className="text-espresso">{clp(hab.precio_base * noches)}</strong></>}
              </p>
            )}
          </fieldset>

          <fieldset className="rounded-[1.5rem] border border-cafe/10 bg-white p-6">
            <legend className="px-2 font-display text-lg text-espresso">Huésped</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="etiqueta" htmlFor="nombre">Nombre *</label>
                <input id="nombre" name="nombre" required defaultValue={r.nombre} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="apellido">Apellido</label>
                <input id="apellido" name="apellido" defaultValue={r.apellido} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="email">Correo</label>
                <input id="email" name="email" type="email" defaultValue={r.email} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="telefono">Teléfono</label>
                <input id="telefono" name="telefono" defaultValue={r.telefono} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="documento">RUT / Pasaporte</label>
                <input id="documento" name="documento" defaultValue={r.documento} className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="pais">País</label>
                <input id="pais" name="pais" defaultValue={r.pais || 'Chile'} className="campo" />
              </div>
            </div>
          </fieldset>

          <fieldset className="rounded-[1.5rem] border border-cafe/10 bg-white p-6">
            <legend className="px-2 font-display text-lg text-espresso">Notas</legend>
            <div className="space-y-4">
              <div>
                <label className="etiqueta" htmlFor="notas">Comentarios del huésped</label>
                <textarea id="notas" name="notas" rows={2} defaultValue={r.notas} className="campo resize-none" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="notas_internas">Notas internas (no se muestran al huésped)</label>
                <textarea id="notas_internas" name="notas_internas" rows={2} defaultValue={r.notas_internas} className="campo resize-none" />
              </div>
            </div>
          </fieldset>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6 lg:h-fit">
          <fieldset className="rounded-[1.5rem] border border-cafe/10 bg-white p-6">
            <legend className="px-2 font-display text-lg text-espresso">Estado y cobro</legend>
            <div className="space-y-4">
              <div>
                <label className="etiqueta" htmlFor="estado">Estado</label>
                <select id="estado" name="estado" defaultValue={r.estado || 'confirmada'} className="campo">
                  <option value="pendiente">Pendiente de confirmar</option>
                  <option value="confirmada">Confirmada</option>
                  <option value="checkin">En casa (check-in hecho)</option>
                  <option value="checkout">Finalizada</option>
                  <option value="cancelada">Cancelada</option>
                  <option value="no_show">No show</option>
                </select>
              </div>
              <div>
                <label className="etiqueta" htmlFor="total">Total de la estadía (CLP)</label>
                <input id="total" name="total" type="number" min={0} step={1000} value={total} onChange={(e) => { setTotal(Number(e.target.value)); setTocado(true); }} className="campo" />
                <p className="mt-1.5 text-[0.72rem] text-cafe/50">Se calcula solo; edítalo si aplicas un descuento.</p>
              </div>
              <div>
                <label className="etiqueta" htmlFor="pago_estado">Estado del pago</label>
                <select id="pago_estado" name="pago_estado" defaultValue={r.pago_estado || 'pendiente'} className="campo">
                  <option value="pendiente">Pendiente</option>
                  <option value="parcial">Abono</option>
                  <option value="pagado">Pagado</option>
                  <option value="reembolsado">Reembolsado</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="etiqueta" htmlFor="monto_pagado">Pagado</label>
                  <input id="monto_pagado" name="monto_pagado" type="number" min={0} step={1000} defaultValue={r.monto_pagado || 0} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="pago_metodo">Método</label>
                  <select id="pago_metodo" name="pago_metodo" defaultValue={r.pago_metodo || ''} className="campo">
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
              </div>
              {!r.id && (
                <div>
                  <label className="etiqueta" htmlFor="origen">Origen</label>
                  <select id="origen" name="origen" defaultValue="recepcion" className="campo">
                    <option value="recepcion">Recepción / teléfono</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="booking">Booking.com</option>
                    <option value="airbnb">Airbnb</option>
                    <option value="web">Sitio web</option>
                    <option value="otro">Otro</option>
                    {r.pago_metodo && !['', 'efectivo', 'transferencia', 'debito', 'credito', 'otro'].includes(r.pago_metodo) && (
                      <option value={r.pago_metodo}>{r.pago_metodo}</option>
                    )}
                  </select>
                </div>
              )}
            </div>
          </fieldset>

          <Aviso estado={estado} />
          <BotonEnviar className="btn btn-cobre w-full">{r.id ? 'Guardar cambios' : 'Crear reserva'}</BotonEnviar>
        </div>
      </div>
    </form>
  );
}
