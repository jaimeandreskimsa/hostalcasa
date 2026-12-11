'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Mapa propio del sitio.
 *
 * Antes era un recuadro incrustado de OpenStreetMap, que dibuja todos los
 * comercios que tiene registrados, incluidos los que ya no existen. Este mapa
 * se dibuja con un estilo nuestro (public/vendor/maplibre/estilo.json): solo
 * calles, manzanas y ríos, en los tonos del sitio, y un único puntero con el
 * nombre del hostal.
 *
 * La librería (MapLibre) pesa cerca de 1,6 MB, así que no entra en el paquete
 * del sitio: se sirve desde /vendor/maplibre y se descarga recién cuando el
 * mapa está por aparecer en pantalla.
 */

const BASE = '/vendor/maplibre';

const TEXTOS = {
  'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl + rueda del mouse para acercar el mapa',
  'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ + rueda del mouse para acercar el mapa',
  'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa',
  'NavigationControl.ZoomIn': 'Acercar',
  'NavigationControl.ZoomOut': 'Alejar',
  'AttributionControl.ToggleAttribution': 'Créditos del mapa',
  'Map.Title': 'Mapa',
  'Marker.Title': 'Hostal Casa Arrayán',
};

type Props = {
  lat: number | string;
  lng: number | string;
  nombre?: string;
  direccion?: string;
  /** Alto y demás clases del recuadro, por ejemplo "h-[420px]". */
  className?: string;
};

export default function Mapa({ lat, lng, nombre = 'Hostal Casa Arrayán', direccion = '', className = 'h-80' }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<'espera' | 'listo' | 'error'>('espera');

  const la = Number(lat);
  const lo = Number(lng);
  const comoLlegar = `https://www.google.com/maps/dir/?api=1&destination=${la},${lo}`;

  useEffect(() => {
    const el = caja.current;
    if (!el || !Number.isFinite(la) || !Number.isFinite(lo)) {
      setEstado('error');
      return;
    }

    let mapa: any;
    let cancelado = false;

    async function cargar() {
      try {
        if (!document.querySelector('link[data-mapa]')) {
          // Se espera la hoja de estilos antes de crear el mapa: sin ella los
          // controles y el puntero se dibujan sin posición.
          await new Promise<void>((listo) => {
            const hoja = document.createElement('link');
            hoja.rel = 'stylesheet';
            hoja.href = `${BASE}/maplibre-gl.css`;
            hoja.dataset.mapa = '1';
            hoja.onload = hoja.onerror = () => listo();
            document.head.appendChild(hoja);
          });
        }
        // La ruta va en una variable para que el empaquetador no intente
        // resolverla: es un archivo público, no un módulo del proyecto.
        const ruta = `${BASE}/maplibre-gl.mjs`;
        const gl: any = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ ruta);
        if (cancelado || !lienzo.current) return;

        mapa = new gl.Map({
          container: lienzo.current,
          style: `${BASE}/estilo.json`,
          center: [lo, la],
          zoom: 16.2,
          minZoom: 4,
          maxZoom: 19,
          cooperativeGestures: true, // la rueda del mouse sigue bajando la página
          dragRotate: false,
          pitchWithRotate: false,
          attributionControl: false,
          locale: TEXTOS,
        });
        mapa.touchZoomRotate?.disableRotation?.();
        mapa.addControl(new gl.NavigationControl({ showCompass: false }), 'top-right');
        mapa.addControl(new gl.AttributionControl({ compact: true }), 'bottom-right');

        const pin = document.createElement('div');
        pin.className = 'mapa-pin';
        pin.innerHTML =
          '<span class="mapa-pin-nombre"></span>' +
          '<svg viewBox="0 0 36 46" width="36" height="46" aria-hidden="true">' +
          '<path d="M18 1C8.6 1 1 8.5 1 17.8c0 11.6 14.2 25.3 16.1 27.1a1.3 1.3 0 0 0 1.8 0C20.8 43.1 35 29.4 35 17.8 35 8.5 27.4 1 18 1Z" fill="#7b4a2e" stroke="#fff" stroke-width="2"/>' +
          '<circle cx="18" cy="17.5" r="6.2" fill="#fff"/></svg>';
        (pin.firstChild as HTMLElement).textContent = nombre;
        new gl.Marker({ element: pin, anchor: 'bottom' }).setLngLat([lo, la]).addTo(mapa);

        mapa.once('load', () => !cancelado && setEstado('listo'));
        mapa.on('error', (e: any) => {
          // Si falla el estilo o no hay WebGL no hay mapa que mostrar;
          // un mosaico suelto que no carga no es motivo para ocultarlo.
          if (!mapa.isStyleLoaded?.() && e?.error?.status !== 404) setEstado((s) => (s === 'listo' ? s : 'error'));
        });
      } catch {
        if (!cancelado) setEstado('error');
      }
    }

    const vigia = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((x) => x.isIntersecting)) {
          vigia.disconnect();
          cargar();
        }
      },
      { rootMargin: '500px' },
    );
    vigia.observe(el);

    return () => {
      cancelado = true;
      vigia.disconnect();
      mapa?.remove();
    };
  }, [la, lo, nombre]);

  return (
    <div ref={caja} className={`mapa relative w-full overflow-hidden bg-[#f4ecdf] ${className}`}>
      {/* Posición en línea: la hoja de MapLibre pone "position: relative" al
          contenedor y le ganaría a una clase, dejándolo sin alto. */}
      <div ref={lienzo} style={{ position: 'absolute', inset: 0 }} role="region" aria-label={`Mapa con la ubicación de ${nombre}`} />

      {estado !== 'listo' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#f4ecdf] px-6 text-center">
          <p className="font-display text-lg text-espresso">{nombre}</p>
          {direccion && <p className="text-sm text-cafe/70">{direccion}</p>}
          {estado === 'espera' && <p className="text-xs text-cafe/50">Cargando mapa…</p>}
        </div>
      )}

      <a
        href={comoLlegar}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute left-3 top-3 z-20 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-[0.8rem] font-semibold text-cafe shadow-md transition hover:bg-white"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        Cómo llegar
      </a>
    </div>
  );
}
