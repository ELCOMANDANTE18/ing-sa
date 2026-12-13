# Paso 09 — PWA sin conexión

**Objetivo:** que la app Ionic abra y muestre el tablero sin red (consigna §8, requisito 7).
**Fuentes:** consigna y clases de PWA (C6: introducción, base sólida, confianza y ejemplo).

---

## 1. Teoría

- Una **PWA** es una web que se puede instalar y sigue respondiendo sin red. Necesita HTTPS (o `localhost`), un **manifest** y un **service worker**.
- El **manifest** describe la app instalada: nombre, íconos, colores y modo `standalone`.
- El **service worker** es un proxy dentro del navegador: intercepta los pedidos y decide si responde la red o la **Cache Storage**.
- Estrategias de caché según el dato:

| Dato                        | Estrategia                                 | En Angular              |
| --------------------------- | ------------------------------------------ | ----------------------- |
| HTML, JS, CSS de la app     | se descargan al instalar (_cache first_)   | `assetGroups: prefetch` |
| Íconos                      | al usarlos                                 | `assetGroups: lazy`     |
| Tableros, columnas y tareas | primero la red, la caché si falla o demora | `dataGroups: freshness` |

## 2. Implementación (`kanban-ionic/`)

Se partió de `ng add @angular/pwa` y se ajustó:

| Archivo                            | Contenido                                                                                      |
| ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| `ngsw-config.json`                 | la app en `prefetch`; `/api/boards`, `/api/board-columns` y `/api/tasks` con `freshness` (3 s) |
| `public/`                          | manifest "Kanban" e íconos propios (`icon.svg` es el original)                                 |
| `angular.json`                     | `public/` agregada a los assets: `ng add` no lo hizo                                           |
| `core/connection.service.ts`       | señal `online` a partir de `navigator.onLine`                                                  |
| `core/offline-banner.component.ts` | "Sin conexión — mostrando datos guardados", en las cinco pantallas                             |
| `core/api-cache.ts`                | al cerrar sesión se borran las respuestas guardadas                                            |
| `nginx.conf`                       | tipo MIME del manifest; `no-cache` para `index.html` y el service worker                       |

Sin conexión se deshabilitan ingresar, crear, guardar, mover y comentar.

### Las URLs de la caché

Son **relativas**, como en producción (la referencia usaba `http://localhost:8080` y la caché nunca coincidía, consigna §10).
Además, `/api/boards/**` exige la barra final y no coincide con `/api/boards?size=200`; por eso cada recurso tiene también el patrón con `*`.

`/api/authenticate` no se guarda.

## 3. Cómo probarlo

El service worker solo se activa en el build de producción (no con `npm start`):

```bash
docker compose -f docker/app.yml up -d --build --wait   # http://localhost:8100
```

1. Entrar con conexión y abrir un tablero.
2. DevTools → Network → _Offline_.
3. Recargar: la app abre, muestra el aviso y el tablero con los datos guardados.

Usar `localhost`: por HTTP desde otra máquina o celular el navegador no registra el service worker.

## 4. Verificación (2026-12-13)

| Prueba                                                  | Resultado                               |
| ------------------------------------------------------- | --------------------------------------- |
| Tests de la app, con 2 nuevos (conexión y error 504)    | 5 sin fallos                            |
| `ng lint` y build de producción                         | sin errores                             |
| Patrones de `ngsw.json` contra las URLs que pide la app | coinciden; login y cuenta quedan afuera |

En Chromium contra Docker, con pantalla de celular, **apagando nginx** y con el navegador en _offline_:

| Prueba                           | Resultado                               |
| -------------------------------- | --------------------------------------- |
| Recargar el tablero              | se ven las cinco tareas y el aviso      |
| Detalle de una tarea ya visitada | se ve, con "Mover a…" deshabilitado     |
| Detalle de una tarea no visitada | "No hay conexión con el servidor"       |
| Volver la conexión               | desaparece el aviso y se habilita crear |
| Cerrar sesión y volver a entrar  | la caché se vacía y se vuelve a llenar  |

El script de navegador fue temporal, sobre un tablero propio que se borra al terminar; no queda versionado.

![Tablero sin conexión](capturas/ionic-offline.png)

## 5. Límites

- Solo se ve sin conexión lo que se visitó antes con conexión.
- Si la red tarda más de 3 s se muestran los datos guardados, que pueden estar viejos, sin aviso.
- El aviso depende de `navigator.onLine`: si hay red pero el servidor está caído, no aparece.
- Los datos quedan en el navegador hasta cerrar sesión o 7 días.
- No hay cola de cambios para sincronizar después (la consigna la deja como extra opcional).
