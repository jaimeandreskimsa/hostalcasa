import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Galeria from '@/components/sitio/Galeria';
import Buscador from '@/components/sitio/Buscador';
import Foto from '@/components/ui/Foto';
import Icono from '@/components/ui/Icono';
import { Kicker } from '@/components/ui/Titulo';
import { habitacionPorSlug, imagenesDe, habitaciones, imagenesTodas, temporadasDe } from '@/lib/reservas';
import { getAjustes } from '@/lib/db';
import { abonoConfig } from '@/lib/pagos';
import { clp } from '@/lib/formato';
import { fechaLarga, fechaSinAnio } from '@/lib/fechas';
import TarjetaHabitacion from '@/components/sitio/TarjetaHabitacion';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const h = habitacionPorSlug(slug);
  if (!h) return { title: 'Habitación' };
  return { title: h.nombre, description: h.descripcion_corta };
}

export default async function DetalleHabitacion({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const hab = habitacionPorSlug(slug);
  if (!hab || !hab.activa) notFound();

  const fotos = imagenesDe(hab.id);
  const a = getAjustes();
  const amen: string[] = JSON.parse(hab.amenities || '[]');
  const otras = habitaciones(true).filter((h) => h.id !== hab.id).slice(0, 3);
  const temporadas = temporadasDe(hab);
  const imgs = imagenesTodas();

  return (
    <>
      {/* Portada */}
      <section className="relative isolate flex min-h-[70vh] items-end overflow-hidden bg-espresso pb-14 pt-40">
        {fotos[0] && (
          <Foto src={fotos[0].url} thumb={fotos[0].thumb} alt={fotos[0].alt} priority sizes="100vw" className="absolute inset-0 -z-20 h-full w-full object-cover zoom-lento" />
        )}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(28,17,12,.75),rgba(28,17,12,.25)_42%,rgba(28,17,12,.92))]" />
        <div className="contenedor relative">
          <Link href="/habitaciones" className="inline-flex items-center gap-2 text-sm text-arena/70 transition-colors hover:text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current" fill="none" strokeWidth="2"><path d="M19 12H5M11 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Todas las habitaciones
          </Link>
          <p className="kicker mt-6 text-cobre-claro">{hab.tipo}</p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6.5vw,4.4rem)] font-light leading-[1] text-crema">{hab.nombre}</h1>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-arena/80">
            <span className="inline-flex items-center gap-2"><Icono nombre="personas" className="h-4 w-4 text-cobre" />Hasta {hab.capacidad} {hab.capacidad === 1 ? 'persona' : 'personas'}</span>
            <span className="inline-flex items-center gap-2"><Icono nombre="cama" className="h-4 w-4 text-cobre" />{hab.camas}</span>
            <span className="inline-flex items-center gap-2"><Icono nombre="bano" className="h-4 w-4 text-cobre" />Baño privado</span>
          </div>
        </div>
      </section>

      <section className="relative bg-nieve py-16 lg:py-24">
        <div className="contenedor grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <div data-reveal>
              <Kicker>La habitación</Kicker>
              <p className="mt-6 text-[1.05rem] leading-relaxed text-cafe/85">{hab.descripcion}</p>
            </div>

            <div className="mt-12" data-reveal>
              <h2 className="font-display text-2xl text-espresso">Qué incluye</h2>
              <ul className="mt-6 grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
                {amen.map((x) => (
                  <li key={x} className="flex items-center gap-3 text-[0.92rem] text-cafe/80">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-crema text-cobre">
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-current" fill="none" strokeWidth="2.5"><path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>

            {fotos.length > 1 && (
              <div className="mt-14" data-reveal>
                <h2 className="mb-6 font-display text-2xl text-espresso">Fotos</h2>
                <Galeria
                  columnas={2}
                  items={fotos.map((f) => ({ id: f.id, url: f.url, thumb: f.thumb, tipo: 'imagen', alt: f.alt, titulo: hab.nombre }))}
                />
              </div>
            )}
          </div>

          {/* Panel de reserva */}
          <aside className="lg:sticky lg:top-28 lg:h-fit" data-reveal="der">
            <div className="tarjeta overflow-hidden">
              <div className="seccion-oscura relative overflow-hidden p-7">
                <div className="aurora opacity-40" />
                <div className="relative">
                  <p className="text-[0.7rem] uppercase tracking-[0.16em] text-arena/60">Tarifa por noche</p>
                  <p className="mt-2 font-display text-4xl text-crema">{clp(hab.precio_base)}</p>
                  <p className="mt-1.5 text-[0.8rem] text-arena/60">IVA incluido · desayuno incluido</p>
                  {hab.precio_single > 0 && hab.precio_single < hab.precio_base && (
                    <p className="mt-3 inline-flex rounded-full bg-white/10 px-3 py-1.5 text-[0.78rem] font-semibold text-cobre-claro">
                      {clp(hab.precio_single)} para una sola persona
                    </p>
                  )}
                </div>
              </div>
              <div className="p-6">
                <Link href={`/reservar?habitacion=${hab.slug}`} className="btn btn-cobre w-full">
                  Reservar esta habitación
                </Link>
                <a
                  href={`https://wa.me/${a.contacto_whatsapp}?text=${encodeURIComponent(`Hola, quiero consultar por la ${hab.nombre}`)}`}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-fantasma mt-3 w-full text-cafe"
                >
                  Consultar por WhatsApp
                </a>
                <ul className="mt-6 space-y-2.5 border-t border-cafe/10 pt-6 text-[0.84rem] text-cafe/70">
                  <li className="flex justify-between"><span>Check-in</span><span className="font-semibold text-espresso">desde {a.checkin_hora}</span></li>
                  <li className="flex justify-between"><span>Check-out</span><span className="font-semibold text-espresso">hasta {a.checkout_hora}</span></li>
                  <li className="flex justify-between"><span>Pago</span><span className="font-semibold text-espresso">{abonoConfig().activo ? `abono ${abonoConfig().porcentaje}% al reservar` : 'al check-in'}</span></li>
                </ul>
                {temporadas.length > 0 && (
                  <div className="mt-6 border-t border-cafe/10 pt-6">
                    <p className="text-[0.66rem] font-bold uppercase tracking-[0.13em] text-cafe/45">Tarifas por temporada</p>
                    <ul className="mt-3 space-y-2.5">
                      {temporadas.map((t) => (
                        <li key={t.id} className="flex items-start justify-between gap-3 text-[0.82rem]">
                          <span className="text-cafe/70">
                            {t.nombre}
                            <span className="block text-[0.72rem] text-cafe/45">
                              {t.anual ? `${fechaSinAnio(t.desde)} — ${fechaSinAnio(t.hasta)}` : `${fechaLarga(t.desde)} — ${fechaLarga(t.hasta)}`}
                              {t.min_noches > 1 && ` · mín. ${t.min_noches} noches`}
                            </span>
                          </span>
                          <span className="shrink-0 font-semibold text-espresso">{clp(t.precio)}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-[0.72rem] text-cafe/45">Fuera de esas fechas rige la tarifa de arriba.</p>
                  </div>
                )}

                <p className="mt-5 rounded-xl bg-crema p-4 text-[0.78rem] leading-relaxed text-cafe/70">{a.politica_cancelacion}</p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-crema py-20">
        <div className="contenedor">
          <div className="mb-10" data-reveal>
            <Kicker>También te puede gustar</Kicker>
            <h2 className="mt-4 font-display text-3xl text-espresso">Otras habitaciones</h2>
          </div>
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {otras.map((h, i) => (
              <TarjetaHabitacion key={h.id} hab={h} imagenes={imgs[h.id] || []} indice={i} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
