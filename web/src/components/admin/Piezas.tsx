import Link from 'next/link';
import Icono from '../ui/Icono';

export function Encabezado({
  titulo,
  bajada,
  accion,
}: {
  titulo: string;
  bajada?: string;
  accion?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[clamp(1.7rem,3.2vw,2.4rem)] font-light leading-tight text-espresso">{titulo}</h1>
        {bajada && <p className="mt-2 max-w-xl text-[0.9rem] text-cafe/65">{bajada}</p>}
      </div>
      {accion}
    </div>
  );
}

export function Panel({
  titulo,
  accion,
  children,
  className = '',
  sinPadding = false,
}: {
  titulo?: string;
  accion?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  sinPadding?: boolean;
}) {
  return (
    <section className={`overflow-hidden rounded-[1.5rem] border border-cafe/10 bg-white shadow-[var(--sombra-suave)] ${className}`}>
      {titulo && (
        <header className="flex items-center justify-between gap-4 border-b border-cafe/8 px-6 py-4">
          <h2 className="font-display text-lg text-espresso">{titulo}</h2>
          {accion}
        </header>
      )}
      <div className={sinPadding ? '' : 'p-6'}>{children}</div>
    </section>
  );
}

export function Metrica({
  etiqueta,
  valor,
  detalle,
  icono,
  tono = 'cobre',
  href,
}: {
  etiqueta: string;
  valor: string | number;
  detalle?: string;
  icono: string;
  tono?: 'cobre' | 'verde' | 'azul' | 'fuego';
  href?: string;
}) {
  const tonos: Record<string, string> = {
    cobre: 'from-[#b07d56] to-[#7a4f34]',
    verde: 'from-[#5c7a5a] to-[#3f5540]',
    azul: 'from-[#3d6379] to-[#2f4b5c]',
    fuego: 'from-[#d4794c] to-[#a8502a]',
  };
  const cuerpo = (
    <div className="group relative overflow-hidden rounded-[1.5rem] border border-cafe/10 bg-white p-5 shadow-[var(--sombra-suave)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--sombra-media)]">
      <div className="flex items-start justify-between">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.13em] text-cafe/50">{etiqueta}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br ${tonos[tono]} text-white shadow-sm transition-transform duration-500 group-hover:scale-110`}>
          <Icono nombre={icono} className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-[2.1rem] leading-none text-espresso">{valor}</p>
      {detalle && <p className="mt-2 text-[0.78rem] text-cafe/55">{detalle}</p>}
    </div>
  );
  return href ? <Link href={href}>{cuerpo}</Link> : cuerpo;
}

export function Vacio({ texto, icono = 'montana' }: { texto: string; icono?: string }) {
  return (
    <div className="grid place-items-center px-6 py-14 text-center">
      <Icono nombre={icono} className="h-9 w-9 text-arena" />
      <p className="mt-4 text-sm text-cafe/55">{texto}</p>
    </div>
  );
}

export function Pastilla({ estado }: { estado: { label: string; color: string } }) {
  return <span className={`pastilla pastilla-${estado.color}`}>{estado.label}</span>;
}
