import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icono from '@/components/ui/Icono';
import { reservaPorCodigo } from '@/lib/reservas';
import { fechaLarga } from '@/lib/fechas';
import { clp, ESTADOS } from '@/lib/formato';
import { getAjustes } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Tu reserva', robots: { index: false } };

export default async function EstadoReserva({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const r = reservaPorCodigo(codigo);
  if (!r) notFound();
  const a = getAjustes();
  const estado = ESTADOS[r.estado] || ESTADOS.pendiente;

  // Cuatro situaciones posibles, según el abono
  const pagado = r.monto_pagado > 0;
  const porPagar =
    r.estado === 'pendiente' && !pagado && !!r.flow_url && !!r.expira_en && r.expira_en > new Date().toISOString();
  const anulada = r.estado === 'cancelada' || r.estado === 'no_show';
  const vencida = !anulada && r.estado === 'pendiente' && !pagado && !!r.expira_en && !porPagar;
  const saldo = Math.max(0, r.total - r.monto_pagado);
  const limite = r.expira_en
    ? new Date(r.expira_en).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Santiago' })
    : '';

  const vista = anulada || vencida
    ? { tono: 'mal', kicker: 'Reserva anulada', titulo: 'Esta reserva', destacado: 'ya no está vigente', texto: pagado ? 'Si ya pagaste el abono, escríbenos y lo resolvemos de inmediato.' : 'No se completó el pago del abono dentro del plazo, así que la habitación volvió a quedar disponible. Puedes reservar de nuevo cuando quieras.' }
    : porPagar
      ? { tono: 'espera', kicker: 'Falta un paso', titulo: 'Paga el abono para', destacado: 'confirmar tu reserva', texto: `Tu habitación está guardada hasta las ${limite} (hora de Chile). Si no se completa el pago, la reserva se anula sola.` }
      : pagado
        ? { tono: 'ok', kicker: 'Reserva confirmada', titulo: '¡Nos vemos en', destacado: 'Coyhaique!', texto: `Recibimos tu abono de ${clp(r.monto_pagado)}. ${saldo > 0 ? `El saldo de ${clp(saldo)} lo pagas al momento del check-in.` : 'Tu estadía está pagada.'}` }
        : { tono: 'ok', kicker: 'Solicitud registrada', titulo: '¡Nos vemos en', destacado: 'Coyhaique!', texto: a.reserva_mensaje };

  return (
    <section className="relative min-h-screen overflow-hidden bg-nieve pb-24 pt-36 lg:pt-44">
      <div className="contenedor max-w-3xl">
        <div className="aparecer text-center">
          <span
            className={`mx-auto grid h-20 w-20 place-items-center rounded-full text-white ${
              vista.tono === 'mal'
                ? 'bg-[#a2412a]'
                : vista.tono === 'espera'
                  ? 'bg-[#c98a2b]'
                  : 'bg-[linear-gradient(140deg,var(--color-canela),var(--color-cobre))] shadow-[0_18px_40px_-16px_rgba(176,125,86,.8)]'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-9 w-9 stroke-current" fill="none" strokeWidth="2">
              {vista.tono === 'mal' ? (
                <path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" />
              ) : vista.tono === 'espera' ? (
                <path d="M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="m5 12.5 5 5L19.5 7" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>
          </span>
          <p className="kicker mt-8 justify-center text-canela">{vista.kicker}</p>
          <h1 className="mt-5 font-display text-[clamp(2rem,5vw,3.2rem)] font-light leading-tight text-espresso">
            {vista.titulo} <em className="texto-degradado not-italic">{vista.destacado}</em>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-[0.95rem] leading-relaxed text-cafe/75">{vista.texto}</p>

          {porPagar && (
            <a href={r.flow_url!} className="btn btn-cobre mt-8">
              Pagar abono de {clp(r.abono)}
            </a>
          )}
          {(anulada || vencida) && (
            <Link href="/reservar" className="btn btn-cobre mt-8">
              Buscar disponibilidad
            </Link>
          )}
        </div>

        <div className="tarjeta mt-12 overflow-hidden aparecer" style={{ animationDelay: '160ms' }}>
          <div className="seccion-oscura relative flex flex-wrap items-center justify-between gap-4 overflow-hidden p-7">
            <div className="aurora opacity-35" />
            <div className="relative">
              <p className="text-[0.68rem] uppercase tracking-[0.16em] text-arena/60">Código de reserva</p>
              <p className="mt-1.5 font-display text-3xl tracking-wide text-crema">{r.codigo}</p>
            </div>
            <span className={`pastilla relative pastilla-${vencida ? 'rojo' : estado.color}`}>
              {vencida ? 'Vencida' : porPagar ? 'Esperando abono' : estado.label}
            </span>
          </div>

          <dl className="grid gap-px bg-cafe/10 sm:grid-cols-2">
            {[
              ['Habitación', r.habitacion_nombre || '—'],
              ['Huésped', `${r.nombre} ${r.apellido}`.trim()],
              ['Llegada', `${fechaLarga(r.checkin)} · desde ${a.checkin_hora}`],
              ['Salida', `${fechaLarga(r.checkout)} · hasta ${a.checkout_hora}`],
              ['Noches', String(r.noches)],
              ['Huéspedes', `${r.adultos} ${r.adultos === 1 ? 'adulto' : 'adultos'}${r.ninos ? ` · ${r.ninos} ${r.ninos === 1 ? 'niño' : 'niños'}` : ''}`],
            ].map(([k, v]) => (
              <div key={k} className="bg-white px-6 py-5">
                <dt className="text-[0.66rem] uppercase tracking-[0.13em] text-cafe/50">{k}</dt>
                <dd className="mt-1.5 text-[0.95rem] font-medium text-espresso">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="space-y-2 border-t border-cafe/10 bg-crema px-6 py-6">
            <div className="flex items-center justify-between">
              <p className="text-[0.7rem] uppercase tracking-[0.13em] text-cafe/50">Total estadía</p>
              <p className="font-display text-3xl text-espresso">{clp(r.total)}</p>
            </div>
            {pagado ? (
              <>
                <div className="flex items-center justify-between text-sm text-[#38663a]">
                  <span>Abono pagado</span>
                  <span className="font-semibold tabular-nums">− {clp(r.monto_pagado)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-cafe/10 pt-2 text-sm">
                  <span className="font-semibold text-espresso">Saldo al check-in</span>
                  <span className="font-display text-xl text-espresso">{clp(saldo)}</span>
                </div>
              </>
            ) : (
              !anulada && !vencida && (
                <p className="text-[0.74rem] text-cafe/55">
                  {porPagar ? `Abono para confirmar: ${clp(r.abono)} · saldo al check-in: ${clp(r.total - r.abono)}` : 'Se paga al hacer el check-in'}
                </p>
              )
            )}
          </div>
        </div>

        {!anulada && !vencida && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 aparecer" style={{ animationDelay: '280ms' }}>
            <a
              href={`https://wa.me/${a.contacto_whatsapp}?text=${encodeURIComponent(`Hola, hice la reserva ${r.codigo} a nombre de ${r.nombre}.`)}`}
              target="_blank"
              rel="noopener"
              className="btn btn-fantasma text-cafe"
            >
              <Icono nombre="telefono" className="h-4 w-4" />
              Escribir por WhatsApp
            </a>
            <Link href="/patagonia" className="btn btn-fantasma text-cafe">
              Planear qué hacer allá
            </Link>
          </div>
        )}

        <p className="mt-10 text-center text-[0.8rem] leading-relaxed text-cafe/55 aparecer" style={{ animationDelay: '360ms' }}>
          Guarda este código: <strong className="text-espresso">{r.codigo}</strong>. Puedes volver a esta página cuando quieras para ver el estado de tu reserva.
          <br />
          {a.contacto_direccion} · {a.contacto_telefono}
        </p>
      </div>
    </section>
  );
}
