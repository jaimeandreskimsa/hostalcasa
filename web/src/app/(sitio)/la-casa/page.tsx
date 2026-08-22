import type { Metadata } from 'next';
import Link from 'next/link';
import Cabecera from '@/components/sitio/Cabecera';
import Galeria from '@/components/sitio/Galeria';
import Foto from '@/components/ui/Foto';
import Icono from '@/components/ui/Icono';
import { Kicker, TituloSeccion } from '@/components/ui/Titulo';
import { getAjustes } from '@/lib/db';
import { medios, servicios } from '@/lib/contenido';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'La casa',
  description: 'Living con estufa a leña, comedor con vista al cerro, mural patagónico y desayuno casero. Así es Hostal Casa Arrayán en Coyhaique.',
};

export default function LaCasa() {
  const a = getAjustes();
  const comunes = medios('comunes');
  const fotos = comunes.filter((m) => m.tipo === 'imagen');
  const videos = comunes.filter((m) => m.tipo === 'video');
  const desayuno = medios('desayuno');
  const servs = servicios();

  return (
    <>
      <Cabecera
        kicker="La casa"
        titulo={a.sobre_titulo.split(' ').slice(0, -1).join(' ')}
        destacado={a.sobre_titulo.split(' ').slice(-1)[0]}
        bajada={a.sobre_tagline || a.sitio_tagline}
        imagen={fotos[1]?.url}
        thumb={fotos[1]?.thumb}
      />

      <section className="bg-nieve py-20 lg:py-28">
        <div className="contenedor grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div data-reveal="izq">
            <Kicker>Nuestra historia</Kicker>
            <TituloSeccion className="text-espresso">Recibir es lo que sabemos hacer</TituloSeccion>
            <p className="mt-7 leading-relaxed text-cafe/80">{a.sobre_texto}</p>
            <p className="mt-4 leading-relaxed text-cafe/80">{a.sobre_texto_2}</p>
            <Link href="/habitaciones" className="btn btn-cobre mt-9">Ver habitaciones</Link>
          </div>
          <div className="grid grid-cols-2 gap-4" data-reveal="der">
            {fotos.slice(0, 4).map((f, i) => (
              <div key={f.id} className={`img-zoom overflow-hidden rounded-[1.5rem] shadow-[var(--sombra-suave)] ${i % 3 === 0 ? 'row-span-2 aspect-[3/5]' : 'aspect-square'}`}>
                <Foto src={f.url} thumb={f.thumb} alt={f.alt} sizes="(min-width:1024px) 25vw, 50vw" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* El mural */}
      <section className="seccion-oscura grano relative overflow-hidden py-24">
        <div className="aurora opacity-45" />
        <div className="contenedor relative grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div className="img-zoom overflow-hidden rounded-[2rem] shadow-[var(--sombra-alta)]" data-reveal="izq">
            {fotos[2] && <Foto src={fotos[2].url} thumb={fotos[2].thumb} alt="Mural patagónico del living" sizes="(min-width:1024px) 55vw, 100vw" className="h-full w-full object-cover" />}
          </div>
          <div data-reveal="der">
            <Kicker className="text-cobre-claro">El mural</Kicker>
            <TituloSeccion className="text-crema">Las montañas que vas a recorrer, pintadas en la pared</TituloSeccion>
            <p className="mt-7 leading-relaxed text-arena/75">
              En el segundo piso hay un mural con el paisaje de Aysén: los cerros, el río, la lenga que se pone roja en
              otoño. Es el lugar donde nuestros huéspedes se sientan a tomar café y a decidir hacia dónde parten mañana.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/galeria" className="btn btn-cobre">Ver la galería</Link>
              <Link href="/patagonia" className="btn btn-fantasma text-crema">Qué hay alrededor</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Servicios */}
      <section className="bg-crema py-24">
        <div className="contenedor">
          <div className="max-w-xl" data-reveal>
            <Kicker>Servicios</Kicker>
            <TituloSeccion className="text-espresso">Lo que encuentras al llegar</TituloSeccion>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {servs.map((s, i) => (
              <div key={s.id} data-reveal style={{ ['--retraso' as string]: `${(i % 4) * 80}ms` }} className="tarjeta p-7">
                <Icono nombre={s.icono} className="h-7 w-7 text-cobre" />
                <h3 className="mt-5 font-display text-lg text-espresso">{s.titulo}</h3>
                <p className="mt-2 text-[0.86rem] leading-relaxed text-cafe/70">{s.descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Desayuno */}
      <section className="bg-nieve py-24">
        <div className="contenedor grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div data-reveal="izq">
            <Kicker>Cada mañana</Kicker>
            <TituloSeccion className="text-espresso">{a.desayuno_titulo}</TituloSeccion>
            <p className="mt-7 leading-relaxed text-cafe/80">{a.desayuno_texto}</p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-crema px-4 py-2 text-sm font-semibold text-canela">
              <Icono nombre="reloj" className="h-4 w-4" />
              {a.desayuno_horario}
            </p>
          </div>
          <div data-reveal="der">
            <Galeria columnas={2} items={desayuno.map((m) => ({ id: m.id, url: m.url, thumb: m.thumb, poster: m.poster, tipo: m.tipo, alt: m.alt, titulo: m.titulo }))} />
          </div>
        </div>
      </section>

      {videos.length > 0 && (
        <section className="bg-crema py-24">
          <div className="contenedor">
            <div className="mb-12 max-w-xl" data-reveal>
              <Kicker>En movimiento</Kicker>
              <TituloSeccion className="text-espresso">Un paseo por la casa</TituloSeccion>
            </div>
            <div className={videos.length === 1 ? 'mx-auto max-w-3xl' : ''}>
              <Galeria
                columnas={Math.min(videos.length, 3)}
                items={videos.slice(0, 6).map((m) => ({ id: m.id, url: m.url, thumb: m.thumb, poster: m.poster, tipo: m.tipo, alt: m.alt, titulo: m.titulo }))}
              />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
