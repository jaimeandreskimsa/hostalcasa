'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

function hoyISO(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function Buscador({
  variante = 'claro',
  inicial,
}: {
  variante?: 'claro' | 'plano';
  inicial?: { checkin?: string; checkout?: string; huespedes?: number };
}) {
  const router = useRouter();
  const [checkin, setCheckin] = useState(inicial?.checkin || hoyISO(1));
  const [checkout, setCheckout] = useState(inicial?.checkout || hoyISO(3));
  const [huespedes, setHuespedes] = useState(inicial?.huespedes || 2);
  const [cargando, setCargando] = useState(false);

  const noches = Math.max(
    0,
    Math.round((new Date(checkout + 'T00:00').getTime() - new Date(checkin + 'T00:00').getTime()) / 86400000)
  );

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    router.push(`/reservar?checkin=${checkin}&checkout=${checkout}&huespedes=${huespedes}`);
  }

  function cambiarEntrada(v: string) {
    setCheckin(v);
    if (v >= checkout) {
      const d = new Date(v + 'T00:00');
      d.setDate(d.getDate() + 1);
      setCheckout(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    }
  }

  return (
    <form
      onSubmit={enviar}
      className={`${
        variante === 'claro' ? 'vidrio shadow-[0_24px_60px_-24px_rgba(28,17,12,.6)]' : 'tarjeta'
      } grid gap-3 rounded-3xl p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_.8fr_auto] lg:items-end lg:gap-2`}
    >
      <label className="rounded-2xl px-4 py-3 transition-colors hover:bg-white/40">
        <span className="etiqueta mb-1">Llegada</span>
        <input
          type="date"
          value={checkin}
          min={hoyISO()}
          onChange={(e) => cambiarEntrada(e.target.value)}
          className="w-full bg-transparent text-[0.98rem] font-semibold text-espresso outline-none"
          required
        />
      </label>

      <label className="rounded-2xl px-4 py-3 transition-colors hover:bg-white/40">
        <span className="etiqueta mb-1">Salida</span>
        <input
          type="date"
          value={checkout}
          min={hoyISO(1)}
          onChange={(e) => setCheckout(e.target.value)}
          className="w-full bg-transparent text-[0.98rem] font-semibold text-espresso outline-none"
          required
        />
      </label>

      <label className="rounded-2xl px-4 py-3 transition-colors hover:bg-white/40">
        <span className="etiqueta mb-1">Huéspedes</span>
        <select
          value={huespedes}
          onChange={(e) => setHuespedes(Number(e.target.value))}
          className="w-full cursor-pointer appearance-none bg-transparent text-[0.98rem] font-semibold text-espresso outline-none"
        >
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'huésped' : 'huéspedes'}
            </option>
          ))}
        </select>
      </label>

      <button type="submit" disabled={cargando || noches < 1} className="btn btn-cobre h-[52px] lg:px-7">
        {cargando ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        ) : (
          <>
            <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current" fill="none" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            Buscar
          </>
        )}
      </button>

      {noches > 0 && (
        <p className="col-span-full px-4 pb-1 text-xs text-cafe/60 lg:col-span-4">
          {noches} {noches === 1 ? 'noche' : 'noches'} · desayuno y baño privado incluidos · el pago se realiza al check-in
        </p>
      )}
    </form>
  );
}
