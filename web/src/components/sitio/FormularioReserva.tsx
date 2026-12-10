'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function FormularioReserva({
  habitacion,
  checkin,
  checkout,
  huespedes,
  capacidad,
  abono,
}: {
  habitacion: string;
  checkin: string;
  checkout: string;
  huespedes: number;
  capacidad: number;
  /** Texto del monto a pagar ahora (ej. "$26.000"); vacío si no se cobra abono */
  abono?: string;
}) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    const fd = new FormData(e.currentTarget);
    const cuerpo = Object.fromEntries(fd.entries());
    try {
      const r = await fetch('/api/reservar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...cuerpo, habitacion, checkin, checkout }),
      });
      const j = await r.json();
      if (!j.ok) {
        setError(j.error || 'No pudimos registrar la reserva.');
        setEnviando(false);
        return;
      }
      // Con abono, la reserva se termina de confirmar en la pasarela de pago
      if (j.pagoUrl) {
        window.location.href = j.pagoUrl;
        return;
      }
      router.push(`/reserva/${j.codigo}`);
    } catch {
      setError('Hubo un problema de conexión. Intenta de nuevo.');
      setEnviando(false);
    }
  }

  const adultosMax = Math.max(1, capacidad);

  return (
    <form onSubmit={enviar} className="space-y-5">
      <input type="text" name="web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="etiqueta" htmlFor="nombre">Nombre *</label>
          <input id="nombre" name="nombre" required className="campo" placeholder="María" />
        </div>
        <div>
          <label className="etiqueta" htmlFor="apellido">Apellido</label>
          <input id="apellido" name="apellido" className="campo" placeholder="González" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="etiqueta" htmlFor="email">Correo{abono ? ' *' : ''}</label>
          <input id="email" name="email" type="email" required={!!abono} className="campo" placeholder="maria@correo.cl" />
        </div>
        <div>
          <label className="etiqueta" htmlFor="telefono">Teléfono / WhatsApp</label>
          <input id="telefono" name="telefono" className="campo" placeholder="+56 9 1234 5678" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="etiqueta" htmlFor="adultos">Adultos</label>
          <select id="adultos" name="adultos" defaultValue={Math.min(huespedes, adultosMax)} className="campo">
            {Array.from({ length: adultosMax }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="etiqueta" htmlFor="ninos">Niños</label>
          <select id="ninos" name="ninos" defaultValue={0} className="campo">
            {Array.from({ length: adultosMax }, (_, i) => i).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="etiqueta" htmlFor="pais">País</label>
          <input id="pais" name="pais" defaultValue="Chile" className="campo" />
        </div>
      </div>

      <div>
        <label className="etiqueta" htmlFor="documento">RUT o pasaporte <span className="normal-case tracking-normal text-cafe/40">(opcional, agiliza el check-in)</span></label>
        <input id="documento" name="documento" className="campo" placeholder="12.345.678-9" />
      </div>

      <div>
        <label className="etiqueta" htmlFor="notas">¿Algo que debamos saber?</label>
        <textarea id="notas" name="notas" rows={3} className="campo resize-none" placeholder="Hora aproximada de llegada, alergias alimentarias, si vienes en auto…" />
      </div>

      {error && (
        <p className="rounded-xl bg-[#fae5e0] px-4 py-3 text-sm font-medium text-[#a2412a]">{error}</p>
      )}

      <button type="submit" disabled={enviando} className="btn btn-cobre w-full">
        {enviando ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            {abono ? 'Abriendo el pago…' : 'Registrando…'}
          </>
        ) : abono ? (
          `Pagar abono de ${abono} y confirmar`
        ) : (
          'Confirmar solicitud de reserva'
        )}
      </button>

      <p className="text-center text-[0.76rem] leading-relaxed text-cafe/55">
        {abono
          ? 'Pago seguro con Flow (débito, crédito y otros medios). El saldo se paga al momento del check-in.'
          : 'No se cobra nada ahora. El pago se realiza al momento del check-in.'}
      </p>
    </form>
  );
}
