export default function Marquesina({ items }: { items: string[] }) {
  const lista = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-cafe/10 bg-crema py-5">
      <div className="marquesina items-center gap-10">
        {lista.map((t, i) => (
          <span key={i} className="flex shrink-0 items-center gap-10">
            <span className="font-display text-[1.35rem] italic text-canela/80">{t}</span>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cobre/50" />
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-[linear-gradient(90deg,var(--color-crema),transparent)]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-[linear-gradient(270deg,var(--color-crema),transparent)]" />
    </div>
  );
}
