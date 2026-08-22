export function Kicker({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`kicker text-canela ${className}`}>{children}</p>;
}

export function TituloSeccion({
  children,
  className = '',
  as: Tag = 'h2',
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
}) {
  return (
    <Tag className={`mt-5 font-display text-[clamp(2rem,4.6vw,3.4rem)] font-light leading-[1.02] ${className}`}>
      {children}
    </Tag>
  );
}
