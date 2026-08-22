'use client';
import { useActionState } from 'react';
import { accionEntrar } from '../acciones';
import { BotonEnviar, Aviso } from '@/components/admin/Ui';
import { Marca } from '@/components/ui/Logo';

export default function Login() {
  const [estado, accion] = useActionState(accionEntrar, {});

  return (
    <div className="seccion-oscura grano relative grid min-h-screen place-items-center overflow-hidden p-6">
      <div className="aurora opacity-45" />
      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Marca tono="claro" size="lg" />
        </div>
        <form action={accion} className="vidrio-oscuro aparecer rounded-[1.75rem] p-8">
          <h1 className="font-display text-2xl text-crema">Panel de administración</h1>
          <p className="mt-2 text-[0.85rem] text-arena/55">Ingresa con tu cuenta para gestionar el hostal.</p>

          <div className="mt-7 space-y-4">
            <div>
              <label className="etiqueta text-arena/60" htmlFor="email">Correo</label>
              <input id="email" name="email" type="email" required autoFocus autoComplete="username"
                className="campo border-white/15 bg-white/8 text-crema placeholder:text-arena/30" placeholder="admin@hostalcasaarrayan.cl" />
            </div>
            <div>
              <label className="etiqueta text-arena/60" htmlFor="password">Contraseña</label>
              <input id="password" name="password" type="password" required autoComplete="current-password"
                className="campo border-white/15 bg-white/8 text-crema placeholder:text-arena/30" placeholder="••••••••" />
            </div>
            <Aviso estado={estado} />
            <BotonEnviar className="btn btn-cobre w-full" cargando="Entrando…">Entrar</BotonEnviar>
          </div>
        </form>
        <p className="mt-6 text-center text-[0.75rem] text-arena/35">Hostal Casa Arrayán · Coyhaique</p>
      </div>
    </div>
  );
}
