'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

export type ItemMedia = {
  id: number | string;
  url: string;
  thumb?: string | null;
  poster?: string | null;
  tipo: string;
  categoria?: string;
  alt?: string;
  titulo?: string;
};

const NOMBRES: Record<string, string> = {
  exterior: 'La casa',
  comunes: 'Espacios comunes',
  desayuno: 'Desayuno',
  alrededores: 'Alrededores',
  habitaciones: 'Habitaciones',
  hero: 'Vista aérea',
  reel: 'Video',
};

export default function Galeria({
  items,
  conFiltros = false,
  columnas = 3,
}: {
  items: ItemMedia[];
  conFiltros?: boolean;
  columnas?: number;
}) {
  const [filtro, setFiltro] = useState('todo');
  const [abierto, setAbierto] = useState<number | null>(null);
  const [montado, setMontado] = useState(false);

  useEffect(() => setMontado(true), []);

  const categorias = useMemo(() => {
    const set = new Set(items.map((i) => i.categoria || 'otros'));
    return ['todo', ...Array.from(set)];
  }, [items]);

  const visibles = useMemo(
    () => (filtro === 'todo' ? items : items.filter((i) => (i.categoria || 'otros') === filtro)),
    [items, filtro]
  );

  const cerrar = useCallback(() => setAbierto(null), []);
  const mover = useCallback(
    (d: number) => setAbierto((i) => (i === null ? null : (i + d + visibles.length) % visibles.length)),
    [visibles.length]
  );

  useEffect(() => {
    if (abierto === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowRight') mover(1);
      if (e.key === 'ArrowLeft') mover(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [abierto, cerrar, mover]);

  const actual = abierto !== null ? visibles[abierto] : null;

  return (
    <>
      {conFiltros && categorias.length > 2 && (
        <div className="sin-barra mb-10 flex gap-2 overflow-x-auto pb-1">
          {categorias.map((c) => (
            <button
              key={c}
              onClick={() => setFiltro(c)}
              className={`shrink-0 rounded-full px-4 py-2 text-[0.82rem] font-semibold transition-all duration-400 ${
                filtro === c
                  ? 'bg-cafe text-crema shadow-[var(--sombra-suave)]'
                  : 'bg-white text-cafe/70 ring-1 ring-cafe/10 hover:bg-crema hover:text-espresso'
              }`}
            >
              {c === 'todo' ? 'Todo' : NOMBRES[c] || c}
            </button>
          ))}
        </div>
      )}

      <div
        className="[column-fill:balance] gap-4"
        style={{ columnCount: Math.max(1, Math.min(columnas, items.length)), columnGap: '1rem' }}
      >
        {visibles.map((m, i) => (
          <button
            key={m.id}
            onClick={() => setAbierto(i)}
            data-reveal
            style={{ ['--retraso' as string]: `${(i % 6) * 70}ms` }}
            className="img-zoom group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-arena/30 ring-1 ring-cafe/8 transition-shadow duration-500 hover:shadow-[var(--sombra-media)]"
          >
            <img
              src={m.tipo === 'video' ? m.poster || m.thumb || '' : m.thumb || m.url}
              alt={m.alt || m.titulo || ''}
              loading="lazy"
              decoding="async"
              className="w-full object-cover"
            />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(28,17,12,.6))] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            {m.tipo === 'video' && (
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-crema/25 backdrop-blur-md ring-1 ring-white/40 transition-transform duration-500 group-hover:scale-110">
                  <svg viewBox="0 0 24 24" className="ml-1 h-5 w-5 fill-white">
                    <path d="M6 4l14 8-14 8z" />
                  </svg>
                </span>
              </span>
            )}
            {m.titulo && (
              <span className="absolute bottom-3 left-4 text-[0.78rem] font-medium text-crema opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 translate-y-2">
                {m.titulo}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Visor */}
      {actual && montado && createPortal(
        <div
          className="fixed inset-0 z-[100] bg-espresso/95 backdrop-blur-lg"
          onClick={cerrar}
          role="dialog"
          aria-modal
          aria-label={actual.titulo || 'Imagen ampliada'}
        >
          {/* La foto se dimensiona contra la ventana, no contra el contenedor:
              así nunca se sale de pantalla ni queda más chica de lo necesario. */}
          <div className="grid h-full w-full place-items-center p-3 sm:p-6">
            {actual.tipo === 'video' ? (
              <video
                src={actual.url}
                poster={actual.poster || undefined}
                controls
                autoPlay
                playsInline
                onClick={(e) => e.stopPropagation()}
                className="max-h-[82vh] max-w-[94vw] rounded-xl"
              />
            ) : (
              <img
                src={actual.url}
                alt={actual.alt || ''}
                onClick={(e) => e.stopPropagation()}
                className="aparecer h-auto w-auto max-h-[82vh] max-w-[94vw] rounded-xl object-contain"
              />
            )}
          </div>

          <button
            autoFocus
            onClick={cerrar}
            aria-label="Cerrar"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-espresso/60 text-crema/80 backdrop-blur-md transition-colors hover:bg-espresso/90 hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-current" fill="none" strokeWidth="1.8">
              <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>

          {visibles.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); mover(-1); }}
                aria-label="Anterior"
                className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-espresso/55 text-crema/80 backdrop-blur-md transition-colors hover:bg-espresso/90 hover:text-white sm:left-5"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-current" fill="none" strokeWidth="1.6">
                  <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); mover(1); }}
                aria-label="Siguiente"
                className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-espresso/55 text-crema/80 backdrop-blur-md transition-colors hover:bg-espresso/90 hover:text-white sm:right-5"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-current" fill="none" strokeWidth="1.6">
                  <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <p className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-espresso/60 px-3.5 py-1.5 text-[0.75rem] text-arena/80 backdrop-blur-md">
                {(abierto ?? 0) + 1} / {visibles.length}
              </p>
            </>
          )}
        </div>,
        document.body
      )}
    </>
  );
}
