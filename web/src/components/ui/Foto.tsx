export default function Foto({
  src,
  thumb,
  alt = '',
  className = '',
  sizes = '100vw',
  priority = false,
  ancho,
  alto,
}: {
  src: string;
  thumb?: string | null;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  ancho?: number;
  alto?: number;
}) {
  const srcSet = thumb ? `${thumb} 900w, ${src} 1800w` : undefined;
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      width={ancho || undefined}
      height={alto || undefined}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      className={className}
    />
  );
}
