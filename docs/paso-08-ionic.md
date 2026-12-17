# Paso 08 — App Ionic

**Objetivo:** un cliente para celular que consuma la API (consigna §7, requisito 6).
**Fuentes:** consigna, documentación de Ionic y `PWA.pdf` (el modo sin conexión se hace en el paso 09).

---

## 1. Teoría

- **Ionic** da componentes con aspecto de app móvil sobre tecnología web; acá, con Angular standalone (cada componente declara lo que importa, sin módulos).
- El cliente **no tiene reglas de negocio propias**: el límite WIP y "Vencida" los decide el servidor y la app los muestra.
- **JWT:** el login devuelve un token; un interceptor lo agrega en cada pedido y, si el servidor responde 401, vuelve al login.
- **CORS:** el navegador bloquea pedidos a otro origen salvo que el servidor lo permita. En desarrollo la app (`:8100`) llama a la API (`:8080`); en Docker nginx reenvía `/api`, así que es el mismo origen.

## 2. Implementación (`kanban-ionic/`)

| Parte                      | Contenido                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------- |
| `src/app/core/`            | sesión, interceptor, guard, cliente de la API, avisos y mensajes de error          |
| `src/app/pages/login`      | usuario y contraseña                                                               |
| `src/app/pages/boards`     | mis tableros y alta de tablero (botón +, diálogo con nombre y descripción)         |
| `src/app/pages/board`      | columnas con scroll horizontal, prioridad, "Vencida", `n/límite` y alta de columna |
| `src/app/pages/task`       | ver y editar, comentarios, "Mover a…"                                              |
| `src/app/pages/new-task`   | alta con título y prioridad obligatorios                                           |
| `src/environments/`        | URL de la API: `http://localhost:8080` en desarrollo, relativa en producción       |
| `Dockerfile`, `nginx.conf` | compila la app y la sirve con nginx, con proxy `/api`                              |

El proyecto se creó con `npx -p @ionic/cli@7 ionic start` (sin instalar nada global). Usa Angular 22 e Ionic 9, más nuevos que la web de JHipster (Angular 19): son proyectos separados, cada uno con sus dependencias.

### Alta de tableros y columnas (extra)

La consigna (§7) pide solo crear tareas desde la app. Se agregó crear tableros y columnas para poder armar un tablero desde cero sin pasar por la web:

- **Tablero:** botón **+** en "Mis tableros"; nombre de 3 letras o más y descripción opcional. Al crearlo se abre el tablero.
- **Columna:** botón "Nueva columna" en el tablero; nombre y límite WIP opcional (entero de 1 o más). Va al final (`position` = cantidad de columnas).
- Usa los `POST /api/boards` y `POST /api/board-columns` que ya generaba JHipster: **no cambió el backend**. Las validaciones del formulario repiten las del servidor, que sigue siendo quien decide.
- Sin conexión los botones se deshabilitan, igual que "Crear tarea" ([paso 09](paso-09-pwa.md)). Un tablero sin columnas muestra un aviso y no permite crear tareas.

### Cambios en el backend

La API generada no permite pedir los comentarios de una tarea y obliga a enviar autor y fecha. Se agregó `GET` y `POST /api/tasks/{id}/comments`: el autor es el usuario autenticado y la fecha la pone el servidor. El CRUD generado queda igual.

## 3. Cómo levantarlo

```bash
docker compose -f docker/app.yml up -d --build --wait   # http://localhost:8100
```

En desarrollo, con la API corriendo en `:8080`:

```bash
cd kanban-ionic && npm install && npm start             # http://localhost:8100
```

## 4. Verificación (2026-12-12)

| Prueba                                                                  | Resultado                                                                                     |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Tests de la app (`npm test`): token, 401 y mensajes de error            | 3 sin fallos                                                                                  |
| Tests del backend, con 3 nuevos de comentarios                          | 73 unitarios y 237 de integración, sin fallos                                                 |
| `ng lint` y build de producción                                         | sin errores                                                                                   |
| Alta de tablero y columna (2026-12-17): lint, build y 5 tests de la app | sin errores; `POST` de tablero y columna contra la API real, datos de prueba borrados después |
| Recorrido automatizado contra Docker, con pantalla de celular           | login inválido y válido, tableros, tablero, alta, edición, comentario, error WIP, mover y 401 |
| Desarrollo: navegador en `:8100` llamando a `:8080`                     | sin bloqueo de CORS                                                                           |
| Preflight desde `:4200`                                                 | permitido                                                                                     |

El recorrido fue un script temporal de Cypress sobre un tablero propio, que se borra al terminar; no queda versionado.

| Tablero                                         | Límite WIP                                           |
| ----------------------------------------------- | ---------------------------------------------------- |
| ![Tablero en Ionic](capturas/ionic-tablero.png) | ![Error de límite WIP](capturas/ionic-error-wip.png) |

## 5. Límites

- El token se guarda en `localStorage`, igual que en la web de JHipster: un script inyectado podría leerlo.
- Las columnas se filtran por tablero en el cliente, porque la API no tiene ese filtro.
- "Mis tableros" muestra todos los tableros: el modelo no limita por dueño.
- Desde la app no se asignan usuarios ni etiquetas; al editar una tarea se conservan.
- No se pueden renombrar ni borrar tableros o columnas desde la app: eso se hace en la web de JHipster.
