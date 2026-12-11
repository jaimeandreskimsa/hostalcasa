import type { Metadata } from 'next';
import Cabecera from '@/components/sitio/Cabecera';
import TarjetaHabitacion from '@/components/sitio/TarjetaHabitacion';
import Buscador from '@/components/sitio/Buscador';
import { habitaciones, imagenesTodas } from '@/lib/reservas';
import { medios } from '@/lib/contenido';
import { clp } from '@/lib/formato';
import { getAjustes } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Habitaciones',
  description: 'Habitaciones individuales, matrimoniales, dobles twin y triple con baño privado y desayuno incluido en Coyhaique.',
};

export default function Habitaciones() {
  const habs = habitaciones(true);
  const imgs = imagenesTodas();
  const a = getAjustes();
  const portada = medios('comunes').find((m) => m.tipo === 'imagen');
  const tipos = Array.from(new Set(habs.map((h) => h.tipo)));

  return (
    <>
      <Cabecera
        kicker="Dónde dormir"
        titulo="Habitaciones con"
        destacado="baño privado"
        bajada={`${habs.reduce((a, h) => a + (h.unidades || 1), 0)} habitaciones, todas con desayuno incluido, calefacción autónoma y agua caliente las 24 horas.`}
        imagen={portada?.url}
        thumb={portada?.thumb}
      />

      <section className="relative bg-nieve py-16 lg:py-24">
        <div className="contenedor">
          <div className="-mt-28 mb-16 lg:-mt-32" data-reveal>
            <Buscador variante="plano" />
          </div>

          <div className="mb-12 flex flex-wrap items-center gap-3" data-reveal>
            {tipos.map((t) => (
              <span key={t} className="rounded-full bg-crema px-4 py-2 text-[0.8rem] font-semibold text-canela">
                {t} · desde {clp(Math.min(...habs.filter((h) => h.tipo === t).map((h) => h.precio_base)))}
              </span>
            ))}
          </div>

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {habs.map((h, i) => (
              <TarjetaHabitacion key={h.id} hab={h} imagenes={imgs[h.id] || []} indice={i} />
            ))}
          </div>

          <div className="mt-16 rounded-[2rem] border border-cafe/10 bg-crema p-8 text-center lg:p-12" data-reveal>
            <p className="font-display text-2xl text-espresso">¿No encuentras lo que buscas?</p>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-cafe/70">
              {a.politica_cancelacion}
            </p>
            <a
              href={`https://wa.me/${a.contacto_whatsapp}`}
              target="_blank"
              rel="noopener"
              className="btn btn-cobre mt-7"
            >
              Consultar por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
