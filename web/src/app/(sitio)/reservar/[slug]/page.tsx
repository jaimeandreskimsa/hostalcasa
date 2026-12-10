import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import FormularioReserva from '@/components/sitio/FormularioReserva';
import Foto from '@/components/ui/Foto';
import Icono from '@/components/ui/Icono';
import { habitacionPorSlug, imagenesDe, cotizar, estaDisponible } from '@/lib/reservas';
import { esValida, noches, fechaLarga } from '@/lib/fechas';
import { clp } from '@/lib/formato';
import { getAjustes } from '@/lib/db';
import { abonoConfig, calcularAbono } from '@/lib/pagos';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Completar reserva' };

export default async function CompletarReserva({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const hab = habitacionPorSlug(slug);
  if (!hab || !hab.activa) notFound();

  const checkin = sp.checkin || '';
  const checkout = sp.checkout || '';
  const huespedes = Math.max(1, Number(sp.huespedes) || 1);
  if (!esValida(checkin) || !esValida(checkout) || noches(checkin, checkout) < 1) {
    redirect(`/reservar?habitacion=${slug}`);
  }

  const libre = estaDisponible(hab.id, checkin, checkout);
  const cot = cotizar(hab, checkin, checkout, huespedes);
  const fotos = imagenesDe(hab.id);
  const a = getAjustes();
  const cfg = abonoConfig();
  const abono = cfg.activo ? Math.min(cot.total, calcularAbono(cot.total, cfg.porcentaje)) : 0;

  return (
    <section className="bg-nieve pb-24 pt-32 lg:pt-40">
      <div className="contenedor">
        <Link href={`/reservar?checkin=${checkin}&checkout=${checkout}&huespedes=${huespedes}`} className="inline-flex items-center gap-2 text-sm text-cafe/60 transition-colors hover:text-espresso">
          <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current" fill="none" strokeWidth="2"><path d="M19 12H5M11 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Volver a la disponibilidad
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div>
            <p className="kicker text-canela">Último paso</p>
            <h1 className="mt-5 font-display text-[clamp(2rem,4.5vw,3rem)] font-light leading-tight text-espresso">
              Tus datos para <em className="texto-degradado not-italic">la llegada</em>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-cafe/70">
              {abono
                ? `Para dejar tu reserva confirmada se paga ahora un abono del ${cfg.porcentaje}% (${clp(abono)}). El resto lo pagas al llegar. Guardamos tu habitación por ${cfg.minutos} minutos mientras completas el pago.`
                : a.reserva_mensaje}
            </p>

            {!libre ? (
              <div className="mt-10 rounded-2xl border border-[#e6b8ab] bg-[#fae5e0] p-6">
                <p className="font-display text-xl text-[#a2412a]">Esta habitación se acaba de ocupar</p>
                <p className="mt-2 text-sm text-[#a2412a]/80">Vuelve a la búsqueda para ver qué sigue disponible en esas fechas.</p>
                <Link href={`/reservar?checkin=${checkin}&checkout=${checkout}&huespedes=${huespedes}`} className="btn btn-cobre btn-sm mt-5">
                  Ver otras habitaciones
                </Link>
              </div>
            ) : (
              <div className="mt-10">
                <FormularioReserva habitacion={hab.slug} checkin={checkin} checkout={checkout} huespedes={huespedes} capacidad={hab.capacidad} abono={abono ? clp(abono) : ''} />
              </div>
            )}
          </div>

          {/* Resumen */}
          <aside className="lg:sticky lg:top-28 lg:h-fit">
            <div className="tarjeta overflow-hidden">
              {fotos[0] && (
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Foto src={fotos[0].url} thumb={fotos[0].thumb} alt={hab.nombre} sizes="(min-width:1024px) 33vw, 100vw" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(28,17,12,.7))]" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[0.68rem] uppercase tracking-[0.14em] text-cobre-claro">{hab.tipo}</p>
                    <p className="font-display text-2xl text-crema">{hab.nombre}</p>
                  </div>
                </div>
              )}

              <div className="space-y-5 p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-crema p-4">
                    <p className="text-[0.66rem] uppercase tracking-[0.12em] text-cafe/50">Llegada</p>
                    <p className="mt-1 text-sm font-semibold text-espresso">{fechaLarga(checkin)}</p>
                    <p className="text-[0.72rem] text-cafe/55">desde {a.checkin_hora}</p>
                  </div>
                  <div className="rounded-xl bg-crema p-4">
                    <p className="text-[0.66rem] uppercase tracking-[0.12em] text-cafe/50">Salida</p>
                    <p className="mt-1 text-sm font-semibold text-espresso">{fechaLarga(checkout)}</p>
                    <p className="text-[0.72rem] text-cafe/55">hasta {a.checkout_hora}</p>
                  </div>
                </div>

                <ul className="space-y-2 border-t border-cafe/10 pt-5 text-sm">
                  {cot.lineas.map((l) => (
                    <li key={l.fecha} className="flex items-center justify-between text-cafe/70">
                      <span>
                        {fechaLarga(l.fecha)}
                        {l.temporada && <span className="ml-2 text-[0.7rem] text-canela">{l.temporada}</span>}
                      </span>
                      <span className="tabular-nums">{clp(l.precio)}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-end justify-between border-t border-cafe/10 pt-5">
                  <div>
                    <p className="text-[0.7rem] uppercase tracking-[0.12em] text-cafe/50">Total {cot.noches} {cot.noches === 1 ? 'noche' : 'noches'}</p>
                    <p className="text-[0.72rem] text-cafe/50">IVA incluido</p>
                  </div>
                  <p className="font-display text-3xl leading-none text-espresso">{clp(cot.total)}</p>
                </div>

                {abono > 0 && (
                  <dl className="space-y-2 rounded-xl border border-cobre/30 bg-[#fdf6ee] p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="font-semibold text-espresso">Pagas ahora (abono {cfg.porcentaje}%)</dt>
                      <dd className="font-display text-xl text-espresso">{clp(abono)}</dd>
                    </div>
                    <div className="flex items-center justify-between text-cafe/70">
                      <dt>Saldo al check-in</dt>
                      <dd className="tabular-nums">{clp(cot.total - abono)}</dd>
                    </div>
                  </dl>
                )}

                <ul className="space-y-2 rounded-xl bg-crema p-4 text-[0.8rem] text-cafe/75">
                  <li className="flex items-center gap-2"><Icono nombre="desayuno" className="h-4 w-4 text-cobre" />Desayuno buffet incluido</li>
                  <li className="flex items-center gap-2"><Icono nombre="bano" className="h-4 w-4 text-cobre" />Baño privado</li>
                  <li className="flex items-center gap-2"><Icono nombre="wifi" className="h-4 w-4 text-cobre" />WiFi liberado</li>
                </ul>

                <p className="text-[0.75rem] leading-relaxed text-cafe/55">{a.politica_cancelacion}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
