import type { Metadata } from 'next';
import Link from 'next/link';
import Cabecera from '@/components/sitio/Cabecera';
import Foto from '@/components/ui/Foto';
import Icono from '@/components/ui/Icono';
import { Kicker, TituloSeccion } from '@/components/ui/Titulo';
import { atracciones, medios } from '@/lib/contenido';
import { getAjustes } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Patagonia y alrededores',
  description: 'Qué hacer en Coyhaique: Reserva Nacional, Cerro Castillo, Queulat, Capillas de Mármol y la Carretera Austral.',
};

export default function Patagonia() {
  const lugares = atracciones();
  const a = getAjustes();
  const portada = medios('alrededores').find((m) => m.tipo === 'imagen');

  return (
    <>
      <Cabecera
        kicker="Aysén · Patagonia chilena"
        titulo="Todo empieza"
        destacado="en Coyhaique"
        bajada="Glaciares colgantes, ríos color turquesa, bosques de lenga y una carretera que se hizo famosa por lo que se ve desde ella."
        imagen={portada?.url}
        thumb={portada?.thumb}
      />

      <section className="bg-nieve py-20 lg:py-28">
        <div className="contenedor">
          <div className="max-w-2xl" data-reveal>
            <Kicker>La ruta</Kicker>
            <TituloSeccion className="text-espresso">
              Seis panoramas que <em className="texto-degradado not-italic">no te puedes perder</em>
            </TituloSeccion>
            <p className="mt-6 leading-relaxed text-cafe/75">
              Todas las distancias son desde la puerta de la casa. Si te falta tiempo, dinos cuántos días tienes y te
              armamos la ruta.
            </p>
          </div>

          <div className="mt-16 space-y-6">
            {lugares.map((l, i) => (
              <article
                key={l.id}
                data-reveal={i % 2 ? 'der' : 'izq'}
                className="img-zoom group grid overflow-hidden rounded-[2rem] border border-cafe/10 bg-white shadow-[var(--sombra-suave)] transition-shadow duration-700 hover:shadow-[var(--sombra-media)] md:grid-cols-2"
              >
                <div className={`relative aspect-[16/10] overflow-hidden bg-arena/30 md:aspect-auto md:min-h-[280px] ${i % 2 ? 'md:order-2' : ''}`}>
                  {l.imagen && <Foto src={l.imagen} alt={l.titulo} sizes="(min-width:768px) 50vw, 100vw" className="h-full w-full object-cover" />}
                  <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-espresso/60 px-3 py-1.5 text-[0.7rem] font-semibold text-crema backdrop-blur-md">
                    <Icono nombre="pin" className="h-3.5 w-3.5" />
                    a {l.distancia}
                  </span>
                </div>
                <div className="flex flex-col justify-center p-8 lg:p-12">
                  <p className="font-display text-5xl leading-none text-arena">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-5 font-display text-[1.8rem] leading-tight text-espresso">{l.titulo}</h3>
                  <p className="mt-4 leading-relaxed text-cafe/75">{l.descripcion}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="seccion-oscura grano relative overflow-hidden py-24">
        <div className="aurora opacity-40" />
        <div className="contenedor relative text-center">
          <Kicker className="justify-center text-cobre-claro">¿Cuándo venir?</Kicker>
          <TituloSeccion className="mx-auto max-w-3xl text-crema">Aysén tiene cuatro estaciones y ninguna se parece</TituloSeccion>
          <div className="mx-auto mt-14 grid max-w-5xl gap-px overflow-hidden rounded-[2rem] bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Primavera', 'Sep — Nov', 'Ríos crecidos, verde nuevo y menos gente en los senderos.'],
              ['Verano', 'Dic — Mar', 'Días larguísimos, hasta las 22:30 con luz. La mejor época para trekking.'],
              ['Otoño', 'Abr — May', 'La lenga se pone roja y naranja. La estación más fotogénica del sur.'],
              ['Invierno', 'Jun — Ago', 'Nieve, silencio y estufa encendida. Tarifas más bajas.'],
            ].map(([t, m, d], i) => (
              <div key={t} data-reveal style={{ ['--retraso' as string]: `${i * 90}ms` }} className="bg-[#241610] p-8 text-left transition-colors duration-500 hover:bg-[#2f1b12]">
                <p className="text-[0.68rem] uppercase tracking-[0.16em] text-cobre">{m}</p>
                <h3 className="mt-3 font-display text-xl text-crema">{t}</h3>
                <p className="mt-3 text-[0.85rem] leading-relaxed text-arena/60">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap justify-center gap-3">
            <Link href="/reservar" className="btn btn-cobre">Ver disponibilidad</Link>
            <a href={`https://wa.me/${a.contacto_whatsapp}`} target="_blank" rel="noopener" className="btn btn-fantasma text-crema">
              Pedir ayuda con la ruta
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
