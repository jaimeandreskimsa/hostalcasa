'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Logo from '../ui/Logo';

const enlaces = [
  { href: '/', label: 'Inicio' },
  { href: '/habitaciones', label: 'Habitaciones' },
  { href: '/la-casa', label: 'La casa' },
  { href: '/galeria', label: 'Galería' },
  { href: '/patagonia', label: 'Patagonia' },
  { href: '/contacto', label: 'Contacto' },
];

export default function Nav({ transparente = false }: { transparente?: boolean }) {
  const [fijo, setFijo] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const ruta = usePathname();

  useEffect(() => {
    const f = () => setFijo(window.scrollY > 40);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  useEffect(() => setAbierto(false), [ruta]);
  useEffect(() => {
    document.body.style.overflow = abierto ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [abierto]);

  const claro = transparente && !fijo;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background,box-shadow,padding] duration-500 ${
          fijo ? 'vidrio py-2 shadow-[0_10px_30px_-20px_rgba(28,17,12,.5)]' : 'py-4'
        }`}
        style={{ ['--nav' as string]: '1' }}
      >
        <nav className="contenedor flex items-center justify-between gap-6">
          <Logo tono={claro ? 'claro' : 'oscuro'} size={fijo ? 'sm' : 'md'} />

          <ul className="hidden items-center gap-1 lg:flex">
            {enlaces.map((e) => {
              const activo = e.href === '/' ? ruta === '/' : ruta.startsWith(e.href);
              return (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    className={`relative rounded-full px-4 py-2 text-[0.88rem] font-medium transition-colors duration-300 ${
                      claro ? 'text-crema/85 hover:text-white' : 'text-cafe hover:text-espresso'
                    }`}
                  >
                    {e.label}
                    <span
                      className={`absolute inset-x-4 -bottom-0.5 h-px origin-left bg-current transition-transform duration-500 ${
                        activo ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <Link href="/reservar" className="btn btn-cobre btn-sm hidden sm:inline-flex">
              Reservar ahora
            </Link>
            <button
              onClick={() => setAbierto((v) => !v)}
              aria-label="Menú"
              aria-expanded={abierto}
              className={`grid h-11 w-11 place-items-center rounded-full transition-colors lg:hidden ${
                claro ? 'text-crema hover:bg-white/10' : 'text-cafe hover:bg-cafe/8'
              }`}
            >
              <span className="relative block h-4 w-5">
                <span
                  className={`absolute left-0 h-[1.6px] w-full rounded bg-current transition-all duration-400 ${
                    abierto ? 'top-1/2 rotate-45' : 'top-0'
                  }`}
                />
                <span
                  className={`absolute left-0 top-1/2 h-[1.6px] w-full -translate-y-1/2 rounded bg-current transition-all duration-300 ${
                    abierto ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`absolute left-0 h-[1.6px] w-full rounded bg-current transition-all duration-400 ${
                    abierto ? 'top-1/2 -rotate-45' : 'bottom-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Menú móvil */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${abierto ? 'pointer-events-auto' : 'pointer-events-none'}`}
        aria-hidden={!abierto}
      >
        <div
          onClick={() => setAbierto(false)}
          className={`absolute inset-0 bg-espresso/45 backdrop-blur-sm transition-opacity duration-500 ${
            abierto ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          className={`seccion-oscura absolute right-0 top-0 grano flex h-full w-[86%] max-w-sm flex-col overflow-hidden pt-28 transition-transform duration-600 ${
            abierto ? 'translate-x-0' : 'translate-x-full'
          }`}
          style={{ transitionTimingFunction: 'var(--ease-suave)' }}
        >
          <div className="aurora opacity-30" />
          <ul className="relative flex flex-col gap-1 px-8">
            {enlaces.map((e, i) => (
              <li
                key={e.href}
                style={{ transitionDelay: `${abierto ? 120 + i * 55 : 0}ms` }}
                className={`transition-all duration-500 ${abierto ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0'}`}
              >
                <Link
                  href={e.href}
                  className="block border-b border-white/8 py-4 font-display text-2xl text-crema transition-colors hover:text-cobre-claro"
                >
                  {e.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="relative mt-auto p-8">
            <Link href="/reservar" className="btn btn-cobre w-full">
              Reservar ahora
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
