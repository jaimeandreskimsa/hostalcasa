import Link from 'next/link';
import Hero from '@/components/sitio/Hero';
import Buscador from '@/components/sitio/Buscador';
import Marquesina from '@/components/sitio/Marquesina';
import TarjetaHabitacion from '@/components/sitio/TarjetaHabitacion';
import Galeria from '@/components/sitio/Galeria';
import Foto from '@/components/ui/Foto';
import Icono from '@/components/ui/Icono';
import { Kicker, TituloSeccion } from '@/components/ui/Titulo';
import { getAjustes } from '@/lib/db';
import { habitaciones, imagenesTodas } from '@/lib/reservas';
import { medios, servicios, testimonios, atracciones } from '@/lib/contenido';
import { clp } from '@/lib/formato';

export const dynamic = 'force-dynamic';

export default function Inicio() {
  const a = getAjustes();
  const videosHero = medios('hero').map((m) => ({ url: m.url, poster: m.poster || m.thumb || '' }));
  const habs = habitaciones(true);
  const imgs = imagenesTodas();
  const destacadas = (habs.filter((h) => h.destacada).length ? habs.filter((h) => h.destacada) : habs).slice(0, 3);
  const servs = servicios();
  const opiniones = testimonios();
  const lugares = atracciones().slice(0, 6);
  const fotosComunes = medios('comunes').filter((m) => m.tipo === 'imagen');
  const fotosDesayuno = medios('desayuno').filter((m) => m.tipo === 'imagen');
  const fotosExterior = medios('exterior').filter((m) => m.tipo === 'imagen');
  const precioMin = Math.min(...habs.map((h) => h.precio_base));
  const totalHabitaciones = habs.reduce((a, h) => a + (h.unidades || 1), 0);

  const galeriaPreview = [...fotosComunes.slice(0, 4), ...fotosDesayuno.slice(0, 2), ...fotosExterior.slice(0, 2)].map(
    (m) => ({ id: m.id, url: m.url, thumb: m.thumb, poster: m.poster, tipo: m.tipo, categoria: m.categoria, alt: m.alt, titulo: m.titulo })
  );

  return (
    <>
      <Hero
        videos={videosHero}
        kicker={a.hero_kicker}
        titulo={a.hero_titulo}
        subtitulo={a.hero_subtitulo}
        buscador={<Buscador />}
      />

      <Marquesina items={(a.marquesina_items || '').split('\n').map((x) => x.trim()).filter(Boolean)} />

      {/* ---------------- La casa ---------------- */}
      <section className="relative overflow-hidden bg-nieve py-24 lg:py-36">
        <div className="malla-lena absolute inset-0 opacity-60" />
        <div className="contenedor relative grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div className="relative order-2 lg:order-1" data-reveal="izq">
            <div className="img-zoom relative aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-[var(--sombra-alta)]">
              {fotosComunes[3] && (
                <Foto
                  src={fotosComunes[3].url}
                  thumb={fotosComunes[3].thumb}
                  alt={fotosComunes[3].alt}
                  sizes="(min-width:1024px) 45vw, 100vw"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            {fotosComunes[9] && (
              <div
                className="img-zoom absolute -bottom-10 -right-4 hidden aspect-square w-56 overflow-hidden rounded-[1.75rem] border-[6px] border-nieve shadow-[var(--sombra-media)] sm:block"
                data-parallax="0.05"
                style={{ transform: 'translateY(var(--py,0))' }}
              >
                <Foto src={fotosComunes[9].url} thumb={fotosComunes[9].thumb} alt="" className="h-full w-full object-cover" />
              </div>
            )}
            <div className="vidrio absolute -left-4 top-10 hidden rounded-2xl px-5 py-4 shadow-[var(--sombra-media)] sm:block flotar">
              <p className="font-display text-3xl text-espresso">{totalHabitaciones}</p>
              <p className="text-[0.7rem] uppercase tracking-[0.14em] text-cafe/60">habitaciones</p>
            </div>
          </div>

          <div className="order-1 lg:order-2" data-reveal="der">
            <Kicker>Bienvenido a casa</Kicker>
            <TituloSeccion className="text-espresso">
              {a.sobre_titulo.split(' ').slice(0, -1).join(' ')}{' '}
              <em className="texto-degradado not-italic">{a.sobre_titulo.split(' ').slice(-1)}</em>
            </TituloSeccion>
            <p className="mt-7 text-[1.02rem] leading-relaxed text-cafe/80">{a.sobre_texto}</p>
            <p className="mt-4 text-[1.02rem] leading-relaxed text-cafe/80">{a.sobre_texto_2}</p>

            <div className="mt-10 grid grid-cols-3 gap-4">
              {[
                ['reloj', 'Check-in', a.checkin_hora],
                ['desayuno', 'Desayuno', 'Incluido'],
                ['pin', 'Del centro', '8 min'],
              ].map(([ic, t, v]) => (
                <div key={t} className="rounded-2xl border border-cafe/10 bg-white/70 p-4 text-center">
                  <Icono nombre={ic} className="mx-auto h-5 w-5 text-cobre" />
                  <p className="mt-2 font-display text-lg text-espresso">{v}</p>
                  <p className="text-[0.68rem] uppercase tracking-[0.12em] text-cafe/55">{t}</p>
                </div>
              ))}
            </div>

            <Link href="/la-casa" className="btn btn-cobre mt-9">
              Recorrer la casa
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- Habitaciones ---------------- */}
      <section className="relative overflow-hidden bg-crema py-24 lg:py-32">
        <div className="contenedor relative">
          <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
            <div className="max-w-xl">
              <Kicker>Dónde dormir</Kicker>
              <TituloSeccion className="text-espresso">
                Habitaciones con <em className="texto-degradado not-italic">baño privado</em>
              </TituloSeccion>
              <p className="mt-6 text-[1.02rem] leading-relaxed text-cafe/75">
                Todas incluyen desayuno, ropa de cama, toallas, calefacción y agua caliente las 24 horas. Desde{' '}
                <strong className="font-semibold text-espresso">{clp(precioMin)}</strong> la noche.
              </p>
            </div>
            <Link href="/habitaciones" className="btn btn-fantasma text-cafe">
              Ver todas las habitaciones
            </Link>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {destacadas.map((h, i) => (
              <TarjetaHabitacion key={h.id} hab={h} imagenes={imgs[h.id] || []} indice={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Servicios ---------------- */}
      <section className="seccion-oscura grano relative overflow-hidden py-24 lg:py-32">
        <div className="aurora" />
        <div className="contenedor relative">
          <div className="max-w-2xl" data-reveal>
            <Kicker className="text-cobre-claro">Lo que incluye tu estadía</Kicker>
            <TituloSeccion className="text-crema">
              Todo pensado para <em className="texto-degradado-claro not-italic">llegar y descansar</em>
            </TituloSeccion>
          </div>

          <div className="mt-16 grid gap-px overflow-hidden rounded-[2rem] bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {servs.map((s, i) => (
              <div
                key={s.id}
                data-reveal
                style={{ ['--retraso' as string]: `${(i % 4) * 90}ms` }}
                className="group relative bg-[#241610] p-8 transition-colors duration-500 hover:bg-[#2f1b12]"
              >
                <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-[linear-gradient(90deg,var(--color-cobre),transparent)] transition-transform duration-700 group-hover:scale-x-100" />
                <Icono nombre={s.icono} className="h-7 w-7 text-cobre transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110" />
                <h3 className="mt-5 font-display text-[1.2rem] text-crema">{s.titulo}</h3>
                <p className="mt-2.5 text-[0.86rem] leading-relaxed text-arena/60">{s.descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Desayuno ---------------- */}
      <section className="relative overflow-hidden bg-nieve py-24 lg:py-32">
        <div className="contenedor grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div data-reveal="izq">
            <Kicker>Cada mañana</Kicker>
            <TituloSeccion className="text-espresso">
              {a.desayuno_titulo.split(',')[0]}
              {a.desayuno_titulo.includes(',') && (
                <em className="texto-degradado not-italic">,{a.desayuno_titulo.split(',').slice(1).join(',')}</em>
              )}
            </TituloSeccion>
            <p className="mt-7 text-[1.02rem] leading-relaxed text-cafe/80">{a.desayuno_texto}</p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-crema px-4 py-2 text-sm font-semibold text-canela">
              <Icono nombre="reloj" className="h-4 w-4" />
              {a.desayuno_horario || '08:00 a 10:30'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4" data-reveal="der">
            {fotosDesayuno.slice(0, 4).map((f, i) => (
              <div
                key={f.id}
                className={`img-zoom overflow-hidden rounded-[1.5rem] shadow-[var(--sombra-suave)] ${
                  i === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-square'
                }`}
              >
                <Foto src={f.url} thumb={f.thumb} alt={f.alt} sizes="(min-width:1024px) 30vw, 50vw" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Galería ---------------- */}
      <section className="relative overflow-hidden bg-crema py-24 lg:py-32">
        <div className="contenedor relative">
          <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
            <div className="max-w-lg">
              <Kicker>La casa por dentro</Kicker>
              <TituloSeccion className="text-espresso">
                El mural, la estufa y <em className="texto-degradado not-italic">la vista al cerro</em>
              </TituloSeccion>
            </div>
            <Link href="/galeria" className="btn btn-fantasma text-cafe">
              Ver galería completa
            </Link>
          </div>
          <div className="mt-14">
            <Galeria items={galeriaPreview} columnas={3} />
          </div>
        </div>
      </section>

      {/* ---------------- Patagonia ---------------- */}
      <section className="relative overflow-hidden bg-nieve py-24 lg:py-32">
        <div className="contenedor relative">
          <div className="max-w-2xl" data-reveal>
            <Kicker>Qué hay alrededor</Kicker>
            <TituloSeccion className="text-espresso">
              Coyhaique es la puerta de la <em className="texto-degradado not-italic">Carretera Austral</em>
            </TituloSeccion>
            <p className="mt-6 text-[1.02rem] leading-relaxed text-cafe/75">
              Desde la casa salen los caminos a los glaciares, los ríos de trucha y las montañas más bellas de Aysén.
              Te ayudamos a armar la ruta.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {lugares.map((l, i) => (
              <article
                key={l.id}
                data-reveal
                style={{ ['--retraso' as string]: `${(i % 3) * 100}ms` }}
                className="img-zoom group relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-espresso shadow-[var(--sombra-suave)] transition-all duration-700 hover:-translate-y-2 hover:shadow-[var(--sombra-alta)]"
              >
                {l.imagen && (
                  <Foto src={l.imagen} alt={l.titulo} sizes="(min-width:1024px) 33vw, 100vw" className="absolute inset-0 h-full w-full object-cover opacity-85 transition-opacity duration-700 group-hover:opacity-100" />
                )}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(28,17,12,.1)_30%,rgba(28,17,12,.88))]" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-crema/15 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-cobre-claro backdrop-blur-sm">
                    <Icono nombre="pin" className="h-3.5 w-3.5" />
                    {l.distancia}
                  </span>
                  <h3 className="mt-3 font-display text-[1.35rem] leading-tight text-crema">{l.titulo}</h3>
                  <p className="mt-2 max-h-0 overflow-hidden text-[0.85rem] leading-relaxed text-arena/75 opacity-0 transition-all duration-700 group-hover:max-h-32 group-hover:opacity-100">
                    {l.descripcion}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Testimonios ---------------- */}
      {opiniones.length > 0 && (
        <section className="relative overflow-hidden bg-crema py-24 lg:py-32">
          <div className="contenedor relative">
            <div className="max-w-xl" data-reveal>
              <Kicker>Quienes durmieron acá</Kicker>
              <TituloSeccion className="text-espresso">Lo que dicen nuestros huéspedes</TituloSeccion>
            </div>
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {opiniones.slice(0, 6).map((o, i) => (
                <figure
                  key={o.id}
                  data-reveal
                  style={{ ['--retraso' as string]: `${(i % 3) * 100}ms` }}
                  className="tarjeta flex flex-col p-7"
                >
                  <div className="flex gap-0.5 text-cobre">
                    {Array.from({ length: o.puntaje }).map((_, k) => (
                      <Icono key={k} nombre="estrella" className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 font-display text-[1.05rem] italic leading-relaxed text-cafe/85">
                    “{o.texto}”
                  </blockquote>
                  <figcaption className="mt-6 border-t border-cafe/10 pt-4 text-sm">
                    <span className="font-semibold text-espresso">{o.nombre}</span>
                    {o.procedencia && <span className="text-cafe/55"> · {o.procedencia}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Ubicación + CTA ---------------- */}
      <section className="seccion-oscura grano relative overflow-hidden">
        <div className="aurora opacity-40" />
        <div className="contenedor relative grid gap-14 py-24 lg:grid-cols-2 lg:gap-20 lg:py-32">
          <div data-reveal="izq">
            <Kicker className="text-cobre-claro">Dónde estamos</Kicker>
            <TituloSeccion className="text-crema">
              A ocho minutos <em className="texto-degradado-claro not-italic">del centro</em>
            </TituloSeccion>
            <p className="mt-7 max-w-md leading-relaxed text-arena/70">
              {a.contacto_direccion}. Cerca de restoranes, supermercado y del terminal desde donde salen los buses a
              Puerto Aysén, Villa Cerro Castillo y la ruta sur.
            </p>
            <ul className="mt-9 space-y-3 text-sm text-arena/80">
              <li className="flex items-center gap-3">
                <Icono nombre="telefono" className="h-4 w-4 text-cobre" />
                <a href={`tel:${a.contacto_telefono.replace(/\s/g, '')}`} className="transition-colors hover:text-white">{a.contacto_telefono}</a>
                {a.contacto_movil && <span className="text-arena/40">·</span>}
                {a.contacto_movil && <a href={`tel:${a.contacto_movil.replace(/\s/g, '')}`} className="transition-colors hover:text-white">{a.contacto_movil}</a>}
              </li>
              <li className="flex items-center gap-3">
                <Icono nombre="correo" className="h-4 w-4 text-cobre" />
                <a href={`mailto:${a.contacto_email}`} className="transition-colors hover:text-white">{a.contacto_email}</a>
              </li>
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/reservar" className="btn btn-cobre">Reservar ahora</Link>
              <Link href="/contacto" className="btn btn-fantasma text-crema">Escribirnos</Link>
            </div>
          </div>

          <div data-reveal="der" className="overflow-hidden rounded-[2rem] border border-white/10 shadow-[var(--sombra-alta)]">
            <iframe
              title="Mapa Hostal Casa Arrayán"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(a.mapa_lng) - 0.008}%2C${Number(a.mapa_lat) - 0.005}%2C${Number(a.mapa_lng) + 0.008}%2C${Number(a.mapa_lat) + 0.005}&layer=mapnik&marker=${a.mapa_lat}%2C${a.mapa_lng}`}
              className="h-[420px] w-full grayscale-[.35] contrast-[1.05]"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </>
  );
}
