import Link from 'next/link';
import Foto from '../ui/Foto';
import Icono from '../ui/Icono';
import { clp } from '@/lib/formato';
import type { Habitacion, Imagen } from '@/lib/reservas';

export default function TarjetaHabitacion({
  hab,
  imagenes,
  indice = 0,
  href,
  extra,
}: {
  hab: Habitacion;
  imagenes: Imagen[];
  indice?: number;
  href?: string;
  extra?: React.ReactNode;
}) {
  const portada = imagenes[0];
  const segunda = imagenes[1];
  const destino = href || `/habitaciones/${hab.slug}`;

  return (
    <article
      data-reveal
      style={{ ['--retraso' as string]: `${(indice % 3) * 110}ms` }}
      className="borde-vivo group flex flex-col overflow-hidden rounded-[1.75rem] border border-cafe/10 bg-white shadow-[var(--sombra-suave)] transition-all duration-700 hover:-translate-y-2 hover:shadow-[var(--sombra-media)]"
    >
      <Link href={destino} className="img-zoom relative block aspect-[4/3] overflow-hidden bg-arena/40">
        {portada ? (
          <>
            <Foto
              src={portada.url}
              thumb={portada.thumb}
              alt={portada.alt || hab.nombre}
              sizes="(min-width:1024px) 33vw, 100vw"
              className="absolute inset-0 h-full w-full object-cover"
            />
            {segunda && (
              <Foto
                src={segunda.url}
                thumb={segunda.thumb}
                alt=""
                sizes="(min-width:1024px) 33vw, 100vw"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(140deg,var(--color-arena),var(--color-crema))] text-canela">
            <Icono nombre="cama" className="h-10 w-10" />
          </div>
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(28,17,12,.55))] opacity-70 transition-opacity duration-500 group-hover:opacity-90" />
        <span className="absolute left-4 top-4 rounded-full bg-espresso/55 px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-crema backdrop-blur-md">
          {hab.tipo}
        </span>
        <span className="absolute bottom-4 right-4 flex items-baseline gap-1 rounded-full bg-crema/92 px-3.5 py-1.5 backdrop-blur-md">
          <span className="font-display text-lg leading-none text-espresso">{clp(hab.precio_base)}</span>
          <span className="text-[0.66rem] text-cafe/60">/noche</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-[1.45rem] leading-tight text-espresso">
          <Link href={destino} className="transition-colors hover:text-canela">
            {hab.nombre}
          </Link>
        </h3>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-cafe/75">{hab.descripcion_corta}</p>

        {hab.precio_single > 0 && hab.precio_single < hab.precio_base && (
          <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-crema px-3 py-1.5 text-[0.75rem] font-semibold text-canela">
            {clp(hab.precio_single)} si viajas solo
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.78rem] text-cafe/70">
          <span className="inline-flex items-center gap-1.5">
            <Icono nombre="personas" className="h-4 w-4 text-cobre" />
            {hab.capacidad} {hab.capacidad === 1 ? 'persona' : 'personas'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icono nombre="cama" className="h-4 w-4 text-cobre" />
            {hab.camas}
          </span>
          {hab.metros > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Icono nombre="regla" className="h-4 w-4 text-cobre" />
              {hab.metros} m²
            </span>
          )}
        </div>

        {extra || (
          <Link
            href={destino}
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-canela transition-colors hover:text-fuego"
          >
            Ver habitación
            <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current transition-transform duration-500 group-hover:translate-x-1" fill="none" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        )}
      </div>
    </article>
  );
}
