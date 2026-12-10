/** Se ejecuta una vez al arrancar el servidor. */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { programarRespaldos } = await import('./lib/respaldos');
    programarRespaldos();
    const { programarExpiracion } = await import('./lib/pagos');
    programarExpiracion();
  }
}
