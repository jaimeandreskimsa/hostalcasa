'use client';
import { useFormStatus } from 'react-dom';

export function BotonEnviar({
  children = 'Guardar',
  className = 'btn btn-cobre',
  cargando = 'Guardando…',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { cargando?: string }) {
  const { pending } = useFormStatus();
  return (
    <button {...props} type="submit" disabled={pending || props.disabled} className={className}>
      {pending ? (
        <>
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" />
          {cargando}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function Confirmar({
  children,
  mensaje = '¿Seguro? Esta acción no se puede deshacer.',
  className = '',
}: {
  children: React.ReactNode;
  mensaje?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!confirm(mensaje)) e.preventDefault();
      }}
      className={className}
    >
      {children}
    </button>
  );
}

export function Aviso({ estado }: { estado?: { ok?: boolean; error?: string; mensaje?: string } }) {
  if (!estado?.error && !estado?.mensaje) return null;
  const malo = !!estado.error;
  return (
    <p
      className={`aparecer rounded-xl px-4 py-3 text-sm font-medium ${
        malo ? 'bg-[#fae5e0] text-[#a2412a]' : 'bg-[#e4f0e4] text-[#38663a]'
      }`}
    >
      {estado.error || estado.mensaje}
    </p>
  );
}
