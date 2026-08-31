'use client';
import { useState } from 'react';

const LIMITE_MB = 38; // el servidor acepta 40 MB; dejamos margen

/** Campo de archivos que avisa antes de enviar si la selección supera el límite del servidor. */
export default function CampoArchivos({
  nombre,
  accept = 'image/*',
  id,
  ayuda,
}: {
  nombre: string;
  accept?: string;
  id?: string;
  ayuda?: string;
}) {
  const [info, setInfo] = useState<{ n: number; mb: number } | null>(null);

  const excede = !!info && info.mb > LIMITE_MB;

  return (
    <div>
      <input
        id={id}
        type="file"
        name={nombre}
        multiple
        accept={accept}
        onChange={(e) => {
          const fs = Array.from(e.target.files || []);
          setInfo(fs.length ? { n: fs.length, mb: fs.reduce((a, f) => a + f.size, 0) / 1048576 } : null);
        }}
        className="w-full rounded-xl border border-dashed border-cafe/25 bg-crema/50 p-4 text-[0.82rem] text-cafe/70 file:mr-3 file:rounded-full file:border-0 file:bg-cafe file:px-4 file:py-2 file:text-[0.78rem] file:font-semibold file:text-crema hover:file:bg-canela"
      />

      {info && (
        <p className={`mt-2 text-[0.78rem] font-medium ${excede ? 'text-[#a2412a]' : 'text-cafe/65'}`}>
          {info.n} {info.n === 1 ? 'archivo' : 'archivos'} · {info.mb.toFixed(1)} MB
          {excede && ` — es demasiado de una vez (máximo ${LIMITE_MB} MB). Súbelas en dos tandas.`}
        </p>
      )}

      {ayuda && !excede && <p className="mt-2 text-[0.72rem] text-cafe/50">{ayuda}</p>}
    </div>
  );
}
