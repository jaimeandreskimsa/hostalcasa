import Link from 'next/link';

/**
 * Marca oficial del hostal. Se usa el archivo original del logo (árbol +
 * caligrafía), no una reconstrucción con fuentes: el trazo es exactamente el
 * que entregó el cliente. Hay dos versiones del mismo dibujo, blanca y café,
 * para fondos oscuros y claros.
 */
const ALTURAS = {
  sm: 'h-10',
  md: 'h-[3.4rem]',
  lg: 'h-24',
} as const;

export function Marca({
  tono = 'oscuro',
  size = 'md',
}: {
  tono?: 'oscuro' | 'claro';
  size?: keyof typeof ALTURAS;
}) {
  return (
    <span className={`relative block ${ALTURAS[size]} aspect-[1200/467] transition-transform duration-500 group-hover:scale-[1.03]`}>
      <img
        src={tono === 'claro' ? '/logo-blanco.png' : '/logo-cafe.png'}
        alt="Hostal Casa Arrayán"
        className="h-full w-full object-contain object-left"
        draggable={false}
      />
    </span>
  );
}

export default function Logo(props: { tono?: 'oscuro' | 'claro'; size?: keyof typeof ALTURAS }) {
  return (
    <Link href="/" className="group inline-flex items-center" aria-label="Hostal Casa Arrayán — inicio">
      <Marca {...props} />
    </Link>
  );
}
