import type { Metadata } from 'next';
import Cabecera from '@/components/sitio/Cabecera';
import Galeria from '@/components/sitio/Galeria';
import { mediosGaleria, medios } from '@/lib/contenido';
import { imagenesTodas, habitaciones } from '@/lib/reservas';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Galería',
  description: 'Fotos y videos del Hostal Casa Arrayán: espacios comunes, habitaciones, desayuno y los alrededores de Coyhaique.',
};

export default function PaginaGaleria() {
  const base = mediosGaleria();
  const imgsHab = imagenesTodas();
  const habs = habitaciones(true);

  const deHabitaciones = habs.flatMap((h) =>
    (imgsHab[h.id] || []).map((im) => ({
      id: `h${im.id}`,
      url: im.url,
      thumb: im.thumb,
      poster: null,
      tipo: 'imagen',
      categoria: 'habitaciones',
      alt: im.alt,
      titulo: h.nombre,
    }))
  );

  const items = [
    ...base.map((m) => ({
      id: m.id,
      url: m.url,
      thumb: m.thumb,
      poster: m.poster,
      tipo: m.tipo,
      categoria: m.categoria,
      alt: m.alt,
      titulo: m.titulo,
    })),
    ...deHabitaciones,
  ];

  const portada = medios('exterior').find((m) => m.tipo === 'imagen');

  return (
    <>
      <Cabecera
        kicker="Galería"
        titulo="La casa, el mural y"
        destacado="la Patagonia afuera"
        bajada={`${items.length} fotos y videos para que llegues sabiendo exactamente dónde te vas a quedar.`}
        imagen={portada?.url}
        thumb={portada?.thumb}
      />
      <section className="bg-nieve py-16 lg:py-24">
        <div className="contenedor">
          <Galeria items={items} conFiltros columnas={3} />
        </div>
      </section>
    </>
  );
}
