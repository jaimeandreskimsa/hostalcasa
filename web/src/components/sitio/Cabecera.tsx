import Foto from '../ui/Foto';

export default function Cabecera({
  kicker,
  titulo,
  destacado,
  bajada,
  imagen,
  thumb,
}: {
  kicker: string;
  titulo: string;
  destacado?: string;
  bajada?: string;
  imagen?: string;
  thumb?: string | null;
}) {
  return (
    <section className="relative isolate flex min-h-[62vh] items-end overflow-hidden bg-espresso pb-16 pt-40">
      {imagen && (
        <Foto src={imagen} thumb={thumb} alt="" priority sizes="100vw" className="absolute inset-0 -z-20 h-full w-full object-cover zoom-lento" />
      )}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(28,17,12,.82)_0%,rgba(28,17,12,.35)_45%,rgba(28,17,12,.9)_100%)]" />
      <div className="grano absolute inset-0 -z-10 opacity-25" />
      {!imagen && <div className="aurora -z-10 opacity-50" />}
      <div className="contenedor relative">
        <p className="kicker aparecer text-cobre-claro">{kicker}</p>
        <h1 className="aparecer mt-5 max-w-4xl font-display text-[clamp(2.4rem,6.5vw,4.6rem)] font-light leading-[1] text-crema" style={{ animationDelay: '120ms' }}>
          {titulo} {destacado && <em className="texto-degradado-claro not-italic">{destacado}</em>}
        </h1>
        {bajada && (
          <p className="aparecer mt-6 max-w-xl leading-relaxed text-arena/75" style={{ animationDelay: '240ms' }}>
            {bajada}
          </p>
        )}
      </div>
    </section>
  );
}
