/**
 * Borra las respuestas de la API que guardó el service worker, para que no sobrevivan al cierre de sesión.
 * Vacía las cachés sin eliminarlas: el service worker sigue usando las mismas.
 */
export async function clearApiCache(): Promise<void> {
  if (!('caches' in window)) {
    return;
  }
  const names = (await caches.keys()).filter((name) => name.includes(':data:') && name.endsWith(':cache'));
  for (const name of names) {
    const cache = await caches.open(name);
    await Promise.all((await cache.keys()).map((request) => cache.delete(request)));
  }
}
