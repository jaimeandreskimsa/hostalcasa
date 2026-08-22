'use client';
import { useState } from 'react';

export default function FormularioContacto() {
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'ok' | 'error'>('listo');
  const [error, setError] = useState('');

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado('enviando');
    const fd = new FormData(e.currentTarget);
    try {
      const r = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error);
      setEstado('ok');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos enviar tu mensaje.');
      setEstado('error');
    }
  }

  if (estado === 'ok') {
    return (
      <div className="aparecer rounded-[1.75rem] border border-cobre/25 bg-crema p-10 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[linear-gradient(140deg,var(--color-canela),var(--color-cobre))] text-white">
          <svg viewBox="0 0 24 24" className="h-8 w-8 stroke-current" fill="none" strokeWidth="2"><path d="m5 12.5 5 5L19.5 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <p className="mt-6 font-display text-2xl text-espresso">¡Mensaje recibido!</p>
        <p className="mt-3 text-sm leading-relaxed text-cafe/70">Te respondemos a la brevedad. Si es urgente, escríbenos por WhatsApp.</p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-5">
      <input type="text" name="web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="etiqueta" htmlFor="c-nombre">Nombre *</label>
          <input id="c-nombre" name="nombre" required className="campo" />
        </div>
        <div>
          <label className="etiqueta" htmlFor="c-tel">Teléfono</label>
          <input id="c-tel" name="telefono" className="campo" />
        </div>
      </div>
      <div>
        <label className="etiqueta" htmlFor="c-email">Correo</label>
        <input id="c-email" name="email" type="email" className="campo" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="c-asunto">Asunto</label>
        <input id="c-asunto" name="asunto" className="campo" placeholder="Consulta por disponibilidad" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="c-msg">Mensaje *</label>
        <textarea id="c-msg" name="mensaje" required rows={5} className="campo resize-none" />
      </div>
      {estado === 'error' && <p className="rounded-xl bg-[#fae5e0] px-4 py-3 text-sm text-[#a2412a]">{error}</p>}
      <button disabled={estado === 'enviando'} className="btn btn-cobre w-full">
        {estado === 'enviando' ? 'Enviando…' : 'Enviar mensaje'}
      </button>
    </form>
  );
}
