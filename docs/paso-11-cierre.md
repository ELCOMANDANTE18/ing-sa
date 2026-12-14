# Paso 11 — Cierre

**Objetivo:** dejar los entregables de la consigna §11 y comprobar que el proyecto se levanta desde cero.

---

## 1. Prueba desde un clone limpio (2026-12-13)

`git clone` desde GitHub en una carpeta nueva, `docker/.env` generado desde el ejemplo y volúmenes vacíos.
La máquina ya tenía las cachés de Maven, npm y las imágenes base: no se probó una instalación sin nada descargado.

| Qué se levantó             | Resultado                                                            |
| -------------------------- | -------------------------------------------------------------------- |
| Backend y web (desarrollo) | `/management/health` → `UP`; login por el proxy de `:4200`           |
| App Ionic (desarrollo)     | 5 tests sin fallos y `:8100` responde                                |
| Imagen y `docker/app.yml`  | app e Ionic sanos; tablero "Demo" con sus tres columnas              |
| `docker/elk.yml`           | dashboard "Kanban - Logs" importado; `TASK_MOVED` visible en 12 s    |
| `docker/jenkins.yml`       | job `kanban` creado, apuntando a GitHub                              |
| `./mvnw -P-webapp verify`  | 73 unitarios y 237 de integración, sin fallos                        |
| `npm test`                 | 499 tests, sin fallos                                                |
| `npm run e2e:headless`     | 79 tests: 75 pasan, 4 omitidos por JHipster, 0 fallos (dos corridas) |

La imagen es el resumen que imprimió Cypress, convertido a PNG:

![Corrida de Cypress](capturas/cypress-run.png)

### Lo que se corrigió en el README

- No explicaba cómo correr los tests.
- Pedía "Node 22 o superior"; la app Ionic necesita 22.22.3 o 24.15.
- No pedía completar `JENKINS_ADMIN_PASSWORD`.
- No avisaba que Docker y desarrollo usan los mismos puertos. Con los dos levantados, `localhost:8100` puede mostrar uno u otro.

## 2. Revisión de secretos (2026-12-13)

`gitleaks` 8.28.0 sobre los 28 commits, más la búsqueda en el historial de las claves reales de `docker/.env`.

| Hallazgo                                               | Qué es                                                                           |
| ------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Claves de `docker/.env`                                | no aparecen en ningún commit                                                     |
| `.env`, certificados y llaveros                        | ninguno versionado                                                               |
| Dos claves JWT en `src/test/`                          | generadas por JHipster, solo para tests                                          |
| Clave en `src/main/docker/jhipster-control-center.yml` | la misma de los tests; **se reemplazó por una variable** (sigue en el historial) |

## 3. Que no se haya copiado la referencia

Comparación línea por línea de los 107 archivos propios o modificados contra `kanban-isa`.

| Categoría (consigna §10) | Coincidencia máxima por archivo |
| ------------------------ | ------------------------------- |
| Modelo (`kanban.jdl`)    | 24 %                            |
| Lógica de negocio        | 26 %                            |
| Tests propios            | 34 %                            |
| Compose                  | 26 %                            |
| Logs                     | 25 %                            |

Son líneas genéricas (imports, llaves, claves de YAML).
Los archivos que sí coinciden casi enteros son andamiaje de las mismas herramientas (Ionic CLI, JHipster, `ng add`): `pom.xml`, `application-prod.yml`, `.editorconfig`, `tsconfig`.

## 4. `PATCH` que cambiaba una relación

El mapper generado, en vez de apuntar a otra fila, le cambiaba el `id` a la que ya estaba cargada.

| `PATCH`                                                               | Antes                          |
| --------------------------------------------------------------------- | ------------------------------ |
| Asignado de una tarea                                                 | respondía 200 y no cambiaba    |
| Asignar una tarea sin asignado                                        | respondía con el `login` vacío |
| Dueño del tablero, tablero de columna, tarea y autor de un comentario | error del servidor             |

Los cuatro servicios ahora asignan la referencia antes de usar el mapper (la columna de la tarea ya se hacía así, [paso 03](paso-03-logica-de-negocio.md)).
Lo cubre `PatchRelationshipIT` (7 casos). Total: 73 unitarios y 244 de integración, sin fallos.

Con `PATCH` no se puede quitar un asignado: un campo vacío se ignora. Para eso está `PUT`.

## 5. Capturas de la publicación (2026-12-14)

El pipeline y la imagen en DockerHub están en el [paso 10](paso-10-jenkins.md) §4. Con eso quedan los entregables completos.
