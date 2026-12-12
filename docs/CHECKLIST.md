# Checklist de validación

Cómo se usa: un ítem se tilda **solo si se pudo comprobar** con el comando o prueba de la columna "Cómo se valida".
Última revisión: 2026-12-12 · Detalle de pasos en [`PLAN.md`](PLAN.md) · Consigna en [`CONSIGNA.md`](CONSIGNA.md).

**Resumen:** 5 de 12 pasos completos · requisitos de la cátedra: 2 de 8.

---

## A. Entorno y repositorio (pasos 0–1)

| ✔  | Ítem                                                                            | Cómo se valida                                          |
| --- | ------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [x] | Repo en GitHub con `main` publicado                                             | `git ls-remote origin` muestra `refs/heads/main`        |
| [x] | Tags `paso-00` y `paso-01` subidos                                              | `git ls-remote --tags origin`                           |
| [x] | `.gitignore` excluye `.env`, `node_modules`, `target`                           | `git check-ignore docker/.env node_modules target`      |
| [x] | `README`, `docs/CONSIGNA.md`, `docs/PLAN.md`, índice de pasos                   | existen y enlazan entre sí                              |
| [x] | Resumen de teoría C1/C2 + 15 factores mapeados                                  | `docs/paso-01-arquitectura-y-12-factores.md`            |
| [x] | Java 21 activable con `sdk env`                                                 | `java -version` → 21.0.13                               |
| [x] | JHipster 8.11.0 instalado en el proyecto (no el 9 global); en `devDependencies` | `npx jhipster --version` → `8.11.0` dentro del proyecto |
| [x] | Docker y Compose operativos                                                     | `docker compose version`                                |
| [x] | Cambios de la sesión (D2/D3, `.sdkmanrc`, este checklist) commiteados           | `git status` limpio                                     |

## B. Requisitos de la cátedra (los 8 de la consigna)

### Req. 1 — Modelo JDL + backend JHipster 8 · paso 2–3

| ✔  | Ítem                                                                                        | Cómo se valida                                                                                                                                    |
| --- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [x] | `kanban.jdl` en la raíz, idéntico a la consigna §2 (`devDatabaseType h2Disk` literal)       | `diff` contra `docs/CONSIGNA.md` §2                                                                                                               |
| [x] | `.yo-rc.json` indica `jhipsterVersion` 8.x                                                  | `grep jhipsterVersion .yo-rc.json`                                                                                                                |
| [x] | Entidades generadas: Board, BoardColumn, Task, Comment, Tag                                 | existen en `src/main/java/.../domain`                                                                                                             |
| [x] | Compila y arranca con Postgres en dev (datasource por env)                                  | `./mvnw` y `GET /management/health` → `UP`                                                                                                        |
| [x] | Login admin por API                                                                         | `curl -X POST /api/authenticate` devuelve `id_token`                                                                                              |
| [x] | Secretos fuera del código (JWT secret por variable de entorno)                              | `grep -r` no encuentra secretos en `src/main/` (salvo el certificado de desarrollo, ignorado por git; la clave de `src/test/` es solo para tests) |
| [x] | RN-1 `PUT /api/tasks/{id}/move`                                                             | prueba con `curl` + test                                                                                                                          |
| [x] | RN-2 WIP lleno → 400 `"La columna X alcanzó su límite WIP (n)"` (también al crear y editar) | tests UT-1, `TaskWipLimitIT` y E2E-3 (pendiente, paso 05)                                                                                         |
| [x] | RN-3 posiciones consecutivas sin huecos                                                     | test UT-2                                                                                                                                         |
| [x] | RN-4 `overdue` en `TaskDTO`                                                                 | test UT-3 o respuesta de la API                                                                                                                   |
| [x] | RN-5 log `TASK_MOVED task= from= to= user=`                                                 | aparece en logs al mover                                                                                                                          |
| [x] | RN-6 datos semilla: tablero "Demo" (Por hacer / En curso WIP 3 / Hecho)                     | consulta a `/api/boards` tras arrancar                                                                                                            |

### Req. 2 — Tests unitarios propios · paso 4

| ✔  | Ítem                                                           | Cómo se valida                          |
| --- | -------------------------------------------------------------- | --------------------------------------- |
| [x] | ≥ 2 tests propios (no generados) con JUnit 5 + Mockito         | `src/test/.../TaskMoveServiceTest.java` |
| [x] | UT-1 WIP lleno lanza excepción y no guarda (`verify(never())`) | `./mvnw test` verde                     |
| [x] | UT-2 reordena posiciones                                       | `./mvnw test` verde                     |
| [x] | Aparecen en el reporte JUnit                                   | `target/surefire-reports/`              |

### Req. 3 — Cypress · paso 5

| ✔  | Ítem                                                         | Cómo se valida          |
| --- | ------------------------------------------------------------ | ----------------------- |
| [ ] | `loginByApi` en `support/commands.ts`                        | archivo existe          |
| [ ] | E2E-1 login por UI (inválido y válido)                       | `npm run e2e:headless`  |
| [ ] | E2E-2 crear tarea, login **por API**                         | idem                    |
| [ ] | E2E-3 límite WIP, login **por API**, `cy.intercept` del 400  | idem                    |
| [ ] | Los tests crean y limpian sus datos (sin depender del orden) | correr en orden inverso |

### Req. 4 — Docker · paso 6

| ✔  | Ítem                                               | Cómo se valida                           |
| --- | -------------------------------------------------- | ---------------------------------------- |
| [ ] | `docker/app.yml` levanta postgres + app + ionic    | `docker compose -f docker/app.yml up -d` |
| [ ] | Healthchecks y `depends_on: service_healthy`       | `docker compose ps` → healthy            |
| [ ] | `docker/.env.example` versionado, `.env` ignorado  | `git ls-files docker`                    |
| [ ] | Imagen construida con Jib                          | `./mvnw -Pprod jib:dockerBuild`          |
| [ ] | Imágenes con tag fijo (sin `latest` en el compose) | `grep latest docker/*.yml` vacío         |

### Req. 5 — ELK · paso 7

| ✔  | Ítem                                                               | Cómo se valida                        |
| --- | ------------------------------------------------------------------ | ------------------------------------- |
| [ ] | La app emite logs JSON                                             | `docker logs kanban-app`              |
| [ ] | `docker/elk.yml` levanta Elasticsearch, Logstash, Kibana, Filebeat | `docker compose -f docker/elk.yml ps` |
| [ ] | Índice `kanban-logs-*` con datos                                   | Kibana → Discover                     |
| [ ] | Dashboard exportado en `docker/elk/kibana/dashboard.ndjson`        | archivo versionado                    |
| [ ] | Mover una tarea → `TASK_MOVED` visible en < 1 min                  | prueba manual                         |

### Req. 6 — App Ionic · paso 8

| ✔  | Ítem                                                        | Cómo se valida                       |
| --- | ----------------------------------------------------------- | ------------------------------------ |
| [ ] | Login guarda JWT; interceptor agrega `Bearer`; 401 → login  | prueba manual                        |
| [ ] | Pantallas: boards, tablero, detalle, crear tarea            | prueba manual                        |
| [ ] | Tablero muestra prioridad, "Vencida" y `n/wipLimit`         | prueba manual                        |
| [ ] | "Mover a…" usa `/move` y muestra el error WIP en toast      | prueba manual                        |
| [ ] | URL de API por `environment` (dev absoluta / prod relativa) | `environment*.ts`                    |
| [ ] | CORS dev para `:8100` y `:4200`                             | request desde el navegador sin error |

### Req. 7 — PWA offline · paso 9

| ✔  | Ítem                                                                              | Cómo se valida                       |
| --- | --------------------------------------------------------------------------------- | ------------------------------------ |
| [ ] | Manifest, íconos y service worker                                                 | `ng add @angular/pwa` aplicado       |
| [ ] | `ngsw-config.json` con **URLs relativas** (`/api/...`)                            | revisión del archivo                 |
| [ ] | Banner "Sin conexión — mostrando datos guardados"                                 | DevTools → Offline                   |
| [ ] | **Criterio de defensa:** online → tablero → Offline → recargar → se ve el tablero | prueba manual en build de producción |

### Req. 8 — Jenkins + DockerHub · paso 10

| ✔  | Ítem                                                                            | Cómo se valida                       |
| --- | ------------------------------------------------------------------------------- | ------------------------------------ |
| [ ] | `docker/jenkins.yml` levanta Jenkins                                            | UI en `:8081` o puerto definido      |
| [ ] | `Jenkinsfile`: checkout, tests + `junit`, build prod, Jib                       | revisión del archivo                 |
| [ ] | Credenciales `dockerhub-credentials` en Jenkins, no en el repo                  | `grep -ri dockerhub` sin secretos    |
| [ ] | **Criterio:** `git push` dispara el pipeline y publica `usuario/kanban:<build>` | pipeline verde + imagen en DockerHub |

## C. Entregables finales (consigna §11) · paso 11

| ✔  | Ítem                                                                                         |
| --- | -------------------------------------------------------------------------------------------- |
| [ ] | `README` con cómo levantar todo, credenciales de prueba y URLs                               |
| [ ] | Captura: pipeline verde                                                                      |
| [ ] | Captura: imagen en DockerHub                                                                 |
| [ ] | Captura: dashboard de Kibana                                                                 |
| [ ] | Captura: app Ionic offline                                                                   |
| [ ] | Captura: corrida de Cypress                                                                  |
| [ ] | Una documentación `docs/paso-NN-*.md` por cada paso, con teoría + práctica                   |
| [ ] | Una prueba de punta a punta desde cero: `git clone` → levantar todo siguiendo solo el README |

## D. Reglas transversales (aplican a todos los pasos)

| ✔  | Regla                                                                                                                              |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------ | ------------------------------------ |
| [x] | Toda decisión se contrasta con la consigna (ver D2/D3 en `PLAN.md`)                                                                |
| [x] | Commits con formato Conventional Commits (desde el paso 02); tag `paso-NN` al cerrar cada paso                                     |
| [ ] | El proyecto no copia `referencia/kanban-isa` (consigna §10: modelo, lógica, tests, login por API, offline, compose y logs propios) |
| [ ] | Ningún secreto versionado (`git log -p                                                                                             | grep -iE "password | secret | token"` revisado antes de cada push) |
