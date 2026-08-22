'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type Video = { url: string; poster: string };

export default function Hero({
  videos,
  kicker,
  titulo,
  subtitulo,
  buscador,
}: {
  videos: Video[];
  kicker: string;
  titulo: string;
  subtitulo: string;
  buscador?: React.ReactNode;
}) {
  const [activo, setActivo] = useState(0);
  const [listo, setListo] = useState(false);
  const capa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (videos.length < 2) return;
    const t = setInterval(() => setActivo((i) => (i + 1) % videos.length), 11000);
    return () => clearInterval(t);
  }, [videos.length]);

  useEffect(() => {
    const t = setTimeout(() => setListo(true), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const f = () => {
      if (!capa.current) return;
      const y = window.scrollY;
      capa.current.style.transform = `translate3d(0, ${y * 0.32}px, 0) scale(${1 + y * 0.00016})`;
      capa.current.style.opacity = String(Math.max(0, 1 - y / 720));
    };
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  const palabras = titulo.split(' ');

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-espresso pb-10 pt-32">
      {/* Video de fondo */}
      <div ref={capa} className="absolute inset-0 -z-20 will-change-transform">
        {videos.map((v, i) => (
          <video
            key={v.url}
            src={v.url}
            poster={v.poster}
            autoPlay
            muted
            loop
            playsInline
            preload={i === 0 ? 'auto' : 'none'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[2200ms] ${
              i === activo ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        {!videos.length && <div className="absolute inset-0 bg-[linear-gradient(160deg,#2f1b12,#4a2c1d)]" />}
      </div>

      {/* Veladuras */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(28,17,12,.72)_0%,rgba(28,17,12,.28)_32%,rgba(28,17,12,.55)_68%,rgba(28,17,12,.92)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(75%_60%_at_50%_45%,transparent_0%,rgba(28,17,12,.55)_100%)]" />
      <div className="grano absolute inset-0 -z-10 opacity-30" />

      <div className="contenedor relative">
        <div className="max-w-3xl">
          <p
            className={`kicker text-cobre-claro transition-all duration-1000 ${
              listo ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {kicker}
          </p>

          <h1 className="mt-6 font-display text-[clamp(2.9rem,9vw,6.5rem)] font-light leading-[0.95] text-crema">
            {palabras.map((p, i) => (
              <span key={i} className="inline-block overflow-hidden pb-1 pr-[0.22em] align-bottom">
                <span
                  className={`inline-block transition-transform duration-[1100ms] ${listo ? 'translate-y-0' : 'translate-y-full'}`}
                  style={{ transitionTimingFunction: 'var(--ease-suave)', transitionDelay: `${180 + i * 110}ms` }}
                >
                  {i === palabras.length - 1 ? <em className="texto-degradado-claro not-italic">{p}</em> : p}
                </span>
              </span>
            ))}
          </h1>

          <p
            className={`mt-7 max-w-xl text-[1.05rem] leading-relaxed text-arena/85 transition-all duration-1000 ${
              listo ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
            }`}
            style={{ transitionDelay: '620ms' }}
          >
            {subtitulo}
          </p>

          <div
            className={`mt-9 flex flex-wrap items-center gap-3 transition-all duration-1000 ${
              listo ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
            }`}
            style={{ transitionDelay: '760ms' }}
          >
            <Link href="/reservar" className="btn btn-cobre">
              Ver disponibilidad
              <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current" fill="none" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/habitaciones" className="btn btn-fantasma text-crema">
              Conocer las habitaciones
            </Link>
          </div>
        </div>

        {buscador && (
          <div
            className={`mt-12 transition-all duration-1000 lg:mt-16 ${listo ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
            style={{ transitionDelay: '900ms' }}
          >
            {buscador}
          </div>
        )}

        {/* Indicadores + scroll */}
        <div className="mt-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {videos.length > 1 && videos.map((_, i) => (
              <button
                key={i}
                onClick={() => setActivo(i)}
                aria-label={`Ver toma ${i + 1}`}
                className={`h-1 rounded-full transition-all duration-700 ${
                  i === activo ? 'w-10 bg-cobre-claro' : 'w-4 bg-crema/30 hover:bg-crema/60'
                }`}
              />
            ))}
          </div>
          <div className="hidden items-center gap-3 text-[0.7rem] uppercase tracking-[0.2em] text-crema/50 sm:flex">
            Desliza
            <span className="relative block h-9 w-[18px] rounded-full border border-crema/30">
              <span className="absolute left-1/2 top-1.5 h-1.5 w-[3px] -translate-x-1/2 rounded-full bg-cobre-claro [animation:rueda_2s_ease-in-out_infinite]" />
            </span>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes rueda {
          0% { transform: translate(-50%, 0); opacity: 1; }
          70% { transform: translate(-50%, 14px); opacity: 0; }
          100% { transform: translate(-50%, 0); opacity: 0; }
        }
      `}</style>
    </section>
  );
}
