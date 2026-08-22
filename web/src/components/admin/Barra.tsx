'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Icono from '../ui/Icono';
import { Marca } from '../ui/Logo';

const SECCIONES: { titulo: string; items: { href: string; label: string; icono: string; badge?: number }[] }[] = [
  {
    titulo: 'Operación',
    items: [
      { href: '/admin', label: 'Resumen', icono: 'montana' },
      { href: '/admin/reservas', label: 'Reservas', icono: 'llave' },
      { href: '/admin/calendario', label: 'Calendario', icono: 'reloj' },
      { href: '/admin/huespedes', label: 'Huéspedes', icono: 'personas' },
      { href: '/admin/mensajes', label: 'Mensajes', icono: 'correo' },
    ],
  },
  {
    titulo: 'Alojamiento',
    items: [
      { href: '/admin/habitaciones', label: 'Habitaciones', icono: 'cama' },
      { href: '/admin/tarifas', label: 'Tarifas y bloqueos', icono: 'regla' },
    ],
  },
  {
    titulo: 'Sitio web',
    items: [
      { href: '/admin/galeria', label: 'Fotos y videos', icono: 'mapa' },
      { href: '/admin/contenido', label: 'Contenido', icono: 'estrella' },
    ],
  },
  {
    titulo: 'Gestión',
    items: [
      { href: '/admin/reportes', label: 'Reportes', icono: 'tv' },
      { href: '/admin/ajustes', label: 'Ajustes', icono: 'llave' },
    ],
  },
];

export default function Barra({
  usuario,
  pendientes,
  mensajes,
  salir,
}: {
  usuario: string;
  pendientes: number;
  mensajes: number;
  salir: () => Promise<void>;
}) {
  const ruta = usePathname();
  const [abierta, setAbierta] = useState(false);

  const badge = (href: string) =>
    href === '/admin/reservas' ? pendientes : href === '/admin/mensajes' ? mensajes : 0;

  const contenido = (
    <div className="flex h-full flex-col">
      <div className="px-6 py-6">
        <Link href="/admin" className="group inline-flex">
          <Marca tono="claro" size="sm" />
        </Link>
      </div>

      <nav className="sin-barra flex-1 overflow-y-auto px-3 pb-4">
        {SECCIONES.map((sec) => (
          <div key={sec.titulo} className="mb-6">
            <p className="px-3 pb-2 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-arena/35">{sec.titulo}</p>
            <ul className="space-y-0.5">
              {sec.items.map((it) => {
                const activo = it.href === '/admin' ? ruta === '/admin' : ruta.startsWith(it.href);
                const b = badge(it.href);
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      onClick={() => setAbierta(false)}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.87rem] transition-all duration-300 ${
                        activo ? 'bg-white/10 font-semibold text-crema' : 'text-arena/60 hover:bg-white/5 hover:text-crema'
                      }`}
                    >
                      <span
                        className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-cobre transition-transform duration-300 ${
                          activo ? 'scale-y-100' : 'scale-y-0'
                        }`}
                      />
                      <Icono nombre={it.icono} className={`h-[18px] w-[18px] ${activo ? 'text-cobre' : ''}`} />
                      {it.label}
                      {b > 0 && (
                        <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-fuego px-1.5 text-[0.65rem] font-bold text-white">
                          {b}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link href="/" target="_blank" className="mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-[0.8rem] text-arena/55 transition-colors hover:bg-white/5 hover:text-crema">
          <Icono nombre="mapa" className="h-4 w-4" />
          Ver el sitio
        </Link>
        <div className="flex items-center gap-3 rounded-xl px-3 py-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cobre/20 text-[0.7rem] font-bold uppercase text-cobre-claro">
            {usuario.slice(0, 2)}
          </span>
          <span className="min-w-0 flex-1 truncate text-[0.78rem] text-arena/60">{usuario}</span>
          <form action={salir}>
            <button className="rounded-lg p-1.5 text-arena/45 transition-colors hover:bg-white/10 hover:text-crema" title="Cerrar sesión">
              <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current" fill="none" strokeWidth="1.8">
                <path d="M15 12H4m0 0 4-4m-4 4 4 4M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Escritorio */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] bg-[linear-gradient(175deg,#2f1b12,#1c110c)] lg:block">
        {contenido}
      </aside>

      {/* Móvil */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-cafe/10 bg-nieve/90 px-4 py-3 backdrop-blur-lg lg:hidden">
        <Link href="/admin" className="group inline-flex"><Marca size="sm" /></Link>
        <button onClick={() => setAbierta(true)} className="grid h-10 w-10 place-items-center rounded-xl text-cafe hover:bg-cafe/8" aria-label="Menú">
          <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-current" fill="none" strokeWidth="1.8"><path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" /></svg>
        </button>
      </header>
      {abierta && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-espresso/50 backdrop-blur-sm" onClick={() => setAbierta(false)} />
          <aside className="absolute inset-y-0 left-0 w-[270px] bg-[linear-gradient(175deg,#2f1b12,#1c110c)] shadow-2xl">{contenido}</aside>
        </div>
      )}
    </>
  );
}
