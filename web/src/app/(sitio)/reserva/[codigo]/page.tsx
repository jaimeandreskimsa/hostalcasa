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

  return (
    <section className="relative min-h-screen overflow-hidden bg-nieve pb-24 pt-36 lg:pt-44">
      <div className="contenedor max-w-3xl">
        <div className="aparecer text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[linear-gradient(140deg,var(--color-canela),var(--color-cobre))] text-white shadow-[0_18px_40px_-16px_rgba(176,125,86,.8)]">
            <svg viewBox="0 0 24 24" className="h-9 w-9 stroke-current" fill="none" strokeWidth="2">
              <path d="m5 12.5 5 5L19.5 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <p className="kicker mt-8 justify-center text-canela">Solicitud registrada</p>
          <h1 className="mt-5 font-display text-[clamp(2rem,5vw,3.2rem)] font-light leading-tight text-espresso">
            ¡Nos vemos en <em className="texto-degradado not-italic">Coyhaique</em>!
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-[0.95rem] leading-relaxed text-cafe/75">{a.reserva_mensaje}</p>
        </div>

        <div className="tarjeta mt-12 overflow-hidden aparecer" style={{ animationDelay: '160ms' }}>
          <div className="seccion-oscura relative flex flex-wrap items-center justify-between gap-4 overflow-hidden p-7">
            <div className="aurora opacity-35" />
            <div className="relative">
              <p className="text-[0.68rem] uppercase tracking-[0.16em] text-arena/60">Código de reserva</p>
              <p className="mt-1.5 font-display text-3xl tracking-wide text-crema">{r.codigo}</p>
            </div>
            <span className={`pastilla relative pastilla-${estado.color}`}>{estado.label}</span>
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

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cafe/10 bg-crema px-6 py-6">
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.13em] text-cafe/50">Total estadía</p>
              <p className="text-[0.74rem] text-cafe/55">Se paga al hacer el check-in</p>
            </div>
            <p className="font-display text-3xl text-espresso">{clp(r.total)}</p>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 aparecer" style={{ animationDelay: '280ms' }}>
          <a
            href={`https://wa.me/${a.contacto_whatsapp}?text=${encodeURIComponent(`Hola, hice la reserva ${r.codigo} a nombre de ${r.nombre}.`)}`}
            target="_blank"
            rel="noopener"
            className="btn btn-cobre"
          >
            <Icono nombre="telefono" className="h-4 w-4" />
            Confirmar por WhatsApp
          </a>
          <Link href="/patagonia" className="btn btn-fantasma text-cafe">
            Planear qué hacer allá
          </Link>
        </div>

        <p className="mt-10 text-center text-[0.8rem] leading-relaxed text-cafe/55 aparecer" style={{ animationDelay: '360ms' }}>
          Guarda este código: <strong className="text-espresso">{r.codigo}</strong>. Puedes volver a esta página cuando quieras para ver el estado de tu reserva.
          <br />
          {a.contacto_direccion} · {a.contacto_telefono}
        </p>
      </div>
    </section>
  );
}
