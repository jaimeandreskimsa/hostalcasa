'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Revela los elementos [data-reveal] al entrar en pantalla.
 * Usa IntersectionObserver y, además, una comprobación por scroll como red de
 * seguridad: si el observador no dispara (pestaña en segundo plano, navegadores
 * antiguos), el contenido igual se muestra.
 */
export default function Animaciones() {
  const ruta = usePathname();

  useEffect(() => {
    const seleccion = '[data-reveal]:not(.visible), .revelar-lineas:not(.visible)';
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const mostrarTodo = () => {
      document.querySelectorAll<HTMLElement>(seleccion).forEach((el) => el.classList.add('visible'));
    };

    if (reducido) {
      mostrarTodo();
      return;
    }

    let ultima = 0;
    const revisar = () => {
      ultima = Date.now();
      const limite = window.innerHeight * 0.92;
      for (const el of Array.from(document.querySelectorAll<HTMLElement>(seleccion))) {
        const r = el.getBoundingClientRect();
        if (r.top < limite && r.bottom > 0) el.classList.add('visible');
      }
    };
    // Sin requestAnimationFrame: así también funciona con la pestaña en segundo plano
    const programar = () => {
      if (Date.now() - ultima < 80) return;
      revisar();
    };

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entradas) => {
              for (const e of entradas) {
                if (e.isIntersecting) {
                  (e.target as HTMLElement).classList.add('visible');
                  io!.unobserve(e.target);
                }
              }
            },
            { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
          )
        : null;

    if (io) document.querySelectorAll<HTMLElement>(seleccion).forEach((el) => io.observe(el));

    revisar();
    window.addEventListener('scroll', programar, { passive: true });
    window.addEventListener('resize', programar);
    document.addEventListener('visibilitychange', programar);
    // Último recurso: nada queda oculto para siempre
    const red = window.setTimeout(revisar, 1200);

    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', programar);
      window.removeEventListener('resize', programar);
      document.removeEventListener('visibilitychange', programar);
      clearTimeout(red);
    };
  }, [ruta]);

  useEffect(() => {
    const onScroll = () => {
      for (const el of Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'))) {
        const factor = parseFloat(el.dataset.parallax || '0.15');
        const r = el.getBoundingClientRect();
        const centro = r.top + r.height / 2 - window.innerHeight / 2;
        el.style.setProperty('--py', `${(-centro * factor).toFixed(1)}px`);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ruta]);

  return null;
}
