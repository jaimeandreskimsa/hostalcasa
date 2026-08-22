import Link from 'next/link';

export function Marca({ tono = 'oscuro', size = 'md' }: { tono?: 'oscuro' | 'claro'; size?: 'sm' | 'md' | 'lg' }) {
  const caja = size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-16 w-16' : 'h-12 w-12';
  const titulo = size === 'sm' ? 'text-[15px]' : size === 'lg' ? 'text-[26px]' : 'text-[19px]';
  const sub = size === 'sm' ? 'text-[8.5px]' : size === 'lg' ? 'text-[12px]' : 'text-[9.5px]';

  return (
    <span className="flex items-center gap-3">
      <span
        className={`${caja} grid shrink-0 place-items-center rounded-[14px] bg-[linear-gradient(145deg,#4a2c1d,#2f1b12_60%,#1c110c)] shadow-[0_6px_18px_-6px_rgba(28,17,12,.6),inset_0_1px_0_rgba(255,255,255,.12)] transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105`}
      >
        <img
          src="/logo-arbol.png"
          alt=""
          aria-hidden
          className="h-[72%] w-[72%] object-contain"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`script ${titulo} ${tono === 'claro' ? 'text-crema' : 'text-corteza'} leading-none`}>
          Hostal
        </span>
        <span
          className={`script ${sub} mt-0.5 tracking-wide ${tono === 'claro' ? 'text-arena/90' : 'text-canela'} leading-none`}
        >
          Casa Arrayán
        </span>
      </span>
    </span>
  );
}

export default function Logo(props: { tono?: 'oscuro' | 'claro'; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <Link href="/" className="group inline-flex items-center" aria-label="Hostal Casa Arrayán — inicio">
      <Marca {...props} />
    </Link>
  );
}
