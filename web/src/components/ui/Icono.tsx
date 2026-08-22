const PATHS: Record<string, React.ReactNode> = {
  desayuno: (<><path d="M4 8h13a3 3 0 0 1 0 6h-1M4 8v6a5 5 0 0 0 5 5h3a5 5 0 0 0 5-5" /><path d="M7 2v3M11 2v3" /></>),
  leña: (<><path d="M12 3c2.5 3 4 5 4 7.5a4 4 0 1 1-8 0C8 8 9.5 6 12 3Z" /><path d="M12 21v-3" /><path d="M8 21h8" /></>),
  bano: (<><path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-3Z" /><path d="M7 12V5a2 2 0 0 1 4 0" /><path d="M7 20l-1 2M17 20l1 2" /></>),
  wifi: (<><path d="M2 8.5a16 16 0 0 1 20 0" /><path d="M5.5 12.5a11 11 0 0 1 13 0" /><path d="M9 16.5a6 6 0 0 1 6 0" /><circle cx="12" cy="20" r="1" /></>),
  auto: (<><path d="M3 13l2-5a3 3 0 0 1 3-2h8a3 3 0 0 1 3 2l2 5" /><path d="M3 13h18v4a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4Z" /><circle cx="7" cy="15" r=".6" /><circle cx="17" cy="15" r=".6" /></>),
  mapa: (<><path d="m9 4-6 3v13l6-3 6 3 6-3V4l-6 3-6-3Z" /><path d="M9 4v13M15 7v13" /></>),
  mochila: (<><path d="M6 9a6 6 0 0 1 12 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /><path d="M9 14h6" /></>),
  ropa: (<><path d="M9 3h6l5 4-3 3v11H7V10L4 7l5-4Z" /><path d="M9 3a3 3 0 0 0 6 0" /></>),
  estrella: (<path d="m12 3 2.7 5.7 6.3.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.3-.9L12 3Z" />),
  montana: (<><path d="m3 19 6-11 4 7 2-3 6 7H3Z" /><circle cx="17" cy="6" r="2" /></>),
  llave: (<><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l2 2M14 9l2 2" /></>),
  reloj: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  corazon: (<path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7c0 4.9-7 9.3-7 9.3Z" />),
  telefono: (<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" />),
  pin: (<><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>),
  correo: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  cama: (<><path d="M3 18v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8" /><path d="M3 14h18M3 18h18M7 8V6h5v2" /></>),
  personas: (<><circle cx="9" cy="8" r="3" /><path d="M3 19a6 6 0 0 1 12 0" /><path d="M16 6a3 3 0 0 1 0 6M17 19a6 6 0 0 0-1.5-4" /></>),
  regla: (<><rect x="3" y="8" width="18" height="8" rx="1.5" /><path d="M7 8v3M11 8v4M15 8v3M19 8v4" /></>),
  tv: (<><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4" /></>),
};

export default function Icono({ nombre, className = 'h-6 w-6' }: { nombre: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {PATHS[nombre] || PATHS.estrella}
    </svg>
  );
}
