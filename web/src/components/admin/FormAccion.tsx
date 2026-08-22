'use client';
import { useActionState } from 'react';
import { Aviso } from './Ui';

type Estado = { ok?: boolean; error?: string; mensaje?: string };

/** Envoltorio genérico: recibe una server action con estado y muestra el aviso. */
export default function FormAccion({
  accion,
  children,
  className = 'space-y-4',
  id,
}: {
  accion: (prev: Estado, fd: FormData) => Promise<Estado>;
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const [estado, enviar] = useActionState(accion, {});
  return (
    <form id={id} action={enviar} className={className}>
      {children}
      <Aviso estado={estado} />
    </form>
  );
}
