import Link from 'next/link';

export default function NoEncontrado() {
  return (
    <section className="seccion-oscura grano relative grid min-h-screen place-items-center overflow-hidden">
      <div className="aurora opacity-50" />
      <div className="contenedor relative text-center">
        <p className="font-display text-[clamp(6rem,22vw,14rem)] font-light leading-none text-crema/12">404</p>
        <h1 className="-mt-6 font-display text-[clamp(2rem,5vw,3.4rem)] font-light text-crema">
          Este camino no lleva <em className="texto-degradado-claro not-italic">a ninguna parte</em>
        </h1>
        <p className="mx-auto mt-5 max-w-md leading-relaxed text-arena/70">
          Como pasa a veces en la Carretera Austral. Volvamos al inicio y busquemos de nuevo.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-cobre">Volver al inicio</Link>
          <Link href="/habitaciones" className="btn btn-fantasma text-crema">Ver habitaciones</Link>
        </div>
      </div>
    </section>
  );
}
