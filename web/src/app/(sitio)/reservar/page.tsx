import type { Metadata } from 'next';
import Link from 'next/link';
import Buscador from '@/components/sitio/Buscador';
import Foto from '@/components/ui/Foto';
import Icono from '@/components/ui/Icono';
import { Kicker } from '@/components/ui/Titulo';
import { disponibles, habitaciones, imagenesTodas, habitacionPorSlug } from '@/lib/reservas';
import { esValida, noches, fechaLarga, hoy, sumarDias } from '@/lib/fechas';
import { clp } from '@/lib/formato';
import { getAjustes } from '@/lib/db';
import { abonoConfig } from '@/lib/pagos';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Reservar', description: 'Consulta disponibilidad y reserva tu habitación en Hostal Casa Arrayán, Coyhaique.' };

export default async function Reservar({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const a = getAjustes();
  const imgs = imagenesTodas();

  const habPreseleccionada = sp.habitacion ? habitacionPorSlug(sp.habitacion) : undefined;
  const checkin = esValida(sp.checkin || '') ? sp.checkin! : '';
  const checkout = esValida(sp.checkout || '') ? sp.checkout! : '';
  const huespedes = Math.max(1, Number(sp.huespedes) || 2);
  const buscando = !!(checkin && checkout && noches(checkin, checkout) > 0);

  const resultados = buscando ? disponibles(checkin, checkout, huespedes) : [];
  const todas = habitaciones(true);
  const n = buscando ? noches(checkin, checkout) : 0;

  return (
    <>
      <section className="seccion-oscura grano relative overflow-hidden pb-16 pt-36 lg:pt-44">
        <div className="aurora opacity-50" />
        <div className="contenedor relative">
          <Kicker className="text-cobre-claro">Reserva directa, sin comisiones</Kicker>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.2rem,5.5vw,3.8rem)] font-light leading-[1.02] text-crema">
            Elige tus fechas y <em className="texto-degradado-claro not-italic">quédate con nosotros</em>
          </h1>
          <p className="mt-5 max-w-lg text-[0.95rem] leading-relaxed text-arena/70">
            {abonoConfig().activo
              ? `Reserva en línea y queda confirmada al instante con un abono del ${abonoConfig().porcentaje}%. El resto lo pagas al llegar.`
              : a.reserva_mensaje}
          </p>

          <div className="mt-10">
            <Buscador inicial={{ checkin: checkin || sumarDias(hoy(), 1), checkout: checkout || sumarDias(hoy(), 3), huespedes }} />
          </div>
        </div>
      </section>

      <section className="bg-nieve py-16 lg:py-24">
        <div className="contenedor">
          {!buscando ? (
            <>
              <div className="mb-10 rounded-2xl border border-cobre/25 bg-crema px-6 py-5 text-sm text-cafe/80">
                Selecciona tus fechas arriba para ver disponibilidad real y el total de tu estadía.
                {habPreseleccionada && (
                  <> Tienes preseleccionada la <strong className="text-espresso">{habPreseleccionada.nombre}</strong>.</>
                )}
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {todas.map((h, i) => (
                  <article key={h.id} data-reveal style={{ ['--retraso' as string]: `${(i % 3) * 90}ms` }} className="tarjeta img-zoom group overflow-hidden">
                    <div className="relative aspect-[16/10] overflow-hidden bg-arena/40">
                      {imgs[h.id]?.[0] && <Foto src={imgs[h.id][0].url} thumb={imgs[h.id][0].thumb} alt={h.nombre} sizes="33vw" className="h-full w-full object-cover" />}
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-xl text-espresso">{h.nombre}</h3>
                      <p className="mt-1 text-xs text-cafe/60">{h.tipo} · hasta {h.capacidad} {h.capacidad === 1 ? 'persona' : 'personas'}</p>
                      <p className="mt-3 font-display text-lg text-canela">{clp(h.precio_base)} <span className="text-xs text-cafe/50">/noche</span></p>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4" data-reveal>
                <div>
                  <p className="kicker text-canela">
                    {resultados.length > 0 ? `${resultados.length} ${resultados.length === 1 ? 'habitación disponible' : 'habitaciones disponibles'}` : 'Sin disponibilidad'}
                  </p>
                  <h2 className="mt-4 font-display text-3xl text-espresso">
                    {fechaLarga(checkin)} — {fechaLarga(checkout)}
                  </h2>
                  <p className="mt-2 text-sm text-cafe/65">
                    {n} {n === 1 ? 'noche' : 'noches'} · {huespedes} {huespedes === 1 ? 'huésped' : 'huéspedes'}
                  </p>
                </div>
              </div>

              {resultados.length === 0 ? (
                <div className="rounded-[2rem] border border-cafe/10 bg-crema p-10 text-center" data-reveal>
                  <Icono nombre="montana" className="mx-auto h-10 w-10 text-cobre" />
                  <p className="mt-5 font-display text-2xl text-espresso">No nos quedan piezas para esas fechas</p>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-cafe/70">
                    Prueba moviendo un día la llegada o la salida, o escríbenos: a veces se libera algo a última hora.
                  </p>
                  <a href={`https://wa.me/${a.contacto_whatsapp}`} target="_blank" rel="noopener" className="btn btn-cobre mt-7">
                    Consultar por WhatsApp
                  </a>
                </div>
              ) : (
                <div className="space-y-5">
                  {resultados.map(({ habitacion: h, cotizacion: c, libres }, i) => {
                    const foto = imgs[h.id]?.[0];
                    return (
                      <article
                        key={h.id}
                        data-reveal
                        style={{ ['--retraso' as string]: `${Math.min(i, 4) * 80}ms` }}
                        className="tarjeta img-zoom group grid gap-6 overflow-hidden p-0 md:grid-cols-[280px_1fr_auto]"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-arena/40 md:aspect-auto">
                          {foto && <Foto src={foto.url} thumb={foto.thumb} alt={h.nombre} sizes="280px" className="h-full w-full object-cover" />}
                        </div>

                        <div className="flex flex-col justify-center px-6 py-5 md:px-0">
                          <p className="text-[0.7rem] uppercase tracking-[0.14em] text-canela">{h.tipo}</p>
                          <h3 className="mt-1.5 font-display text-2xl text-espresso">
                            <Link href={`/habitaciones/${h.slug}`} className="transition-colors hover:text-canela">{h.nombre}</Link>
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-cafe/70">{h.descripcion_corta}</p>
                          {libres <= 3 && (
                            <p className="mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#fdf1dc] px-3 py-1 text-[0.74rem] font-semibold text-[#9a6412]">
                              {libres === 1 ? 'Queda 1 disponible' : `Quedan ${libres} disponibles`}
                            </p>
                          )}
                          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.8rem] text-cafe/65">
                            <span className="inline-flex items-center gap-1.5"><Icono nombre="personas" className="h-4 w-4 text-cobre" />{h.capacidad}</span>
                            <span className="inline-flex items-center gap-1.5"><Icono nombre="cama" className="h-4 w-4 text-cobre" />{h.camas}</span>
                            <span className="inline-flex items-center gap-1.5"><Icono nombre="bano" className="h-4 w-4 text-cobre" />Baño privado</span>
                            <span className="inline-flex items-center gap-1.5"><Icono nombre="desayuno" className="h-4 w-4 text-cobre" />Desayuno</span>
                          </div>
                        </div>

                        <div className="flex flex-col justify-center gap-3 border-t border-cafe/10 px-6 py-6 text-right md:border-l md:border-t-0 md:px-7">
                          <div>
                            <p className="text-[0.72rem] text-cafe/55">{n} {n === 1 ? 'noche' : 'noches'}</p>
                            <p className="font-display text-3xl leading-none text-espresso">{clp(c.total)}</p>
                            <p className="mt-1 text-[0.72rem] text-cafe/55">{clp(Math.round(c.total / n))} por noche</p>
                          </div>
                          <Link
                            href={`/reservar/${h.slug}?checkin=${checkin}&checkout=${checkout}&huespedes=${huespedes}`}
                            className="btn btn-cobre btn-sm justify-center"
                          >
                            Reservar
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
