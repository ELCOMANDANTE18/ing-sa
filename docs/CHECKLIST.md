# Checklist de validación

Cómo se usa: un ítem se tilda **solo si se pudo comprobar** con el comando o prueba de la columna "Cómo se valida".
Última revisión: 2026-12-15 · Detalle de pasos en [`PLAN.md`](PLAN.md) · Consigna en [`CONSIGNA.md`](CONSIGNA.md).

**Resumen:** 12 de 12 pasos completos · requisitos de la cátedra: 8 de 8.

---

## Dónde quedamos (cierre del 2026-12-14)

Entrega completa y subida a `main`. Entrega: jueves 2026-12-17. Queda preparar la defensa.

### Hecho

| Paso | Qué quedó                                                        | Tag       |
| ---- | ---------------------------------------------------------------- | --------- |
| 00   | Repositorio, entorno y plan                                      | `paso-00` |
| 01   | Arquitectura y factores                                          | `paso-01` |
| 02   | JDL y backend JHipster 8.11 con Postgres                         | `paso-02` |
| 03   | Reglas de negocio: mover, límite WIP, vencidas, log `TASK_MOVED` | `paso-03` |
| 04   | Tests unitarios propios                                          | `paso-04` |
| 05   | Tres tests E2E de Cypress (dos con login por API)                | `paso-05` |
| 06   | Docker Compose: Postgres, app e Ionic                            | `paso-06` |
| 07   | Logs con ELK y dashboard de Kibana                               | `paso-07` |
| 08   | App Ionic y comentarios por tarea (`/api/tasks/{id}/comments`)   | `paso-08` |
| 09   | PWA: la app Ionic abre y muestra el tablero sin conexión         | `paso-09` |
| 10   | Jenkins y publicación en DockerHub                               | `paso-10` |
| 11   | README, capturas, prueba desde cero y alerta de logins fallidos  | `paso-11` |

### Verificación completa (2026-12-15)

| Prueba                                          | Resultado                           |
| ----------------------------------------------- | ----------------------------------- |
| `./mvnw -P-webapp verify`                       | 73 unitarios y 248 de integración   |
| `npm test` (web, con lint)                      | 499 tests, sin fallos               |
| `npm test` y `npm run lint` en `kanban-ionic/`  | 5 tests, sin fallos                 |
| `npm run e2e:headless`                          | 75 pasan, 4 omitidos por JHipster   |
| Mover a una columna llena                       | `400` con el mensaje del límite WIP |
| Mover una tarea → `TASK_MOVED` en Elasticsearch | 9 segundos                          |
| 6 logins fallidos → alerta de Kibana            | `active` en 50 segundos             |
| PWA en Chromium, servidor apagado, recargar     | se ve el tablero y el aviso         |
| Jenkins, build #3                               | verde, publicó `3` y `latest`       |

### A revisar antes de entregar

- ELK no pide contraseña, y Filebeat corre como root, sin SELinux y con el socket de Docker ([paso 07](paso-07-logs-elk.md)).
- El usuario `admin`/`admin` también existe en el perfil de producción.
- El recorrido automatizado de la app Ionic fue temporal: no hay E2E de Ionic versionado.

### Para retomar

```bash
docker compose -f docker/app.yml up -d --build --wait   # web :8080, Ionic :8100
docker compose -f docker/elk.yml up -d --wait           # Kibana :5601 (opcional, usa unos 4 GB)
```

Los contenedores del proyecto quedaron detenidos; los datos siguen en los volúmenes. La imagen de la app se reconstruye con `./mvnw -Pprod -DskipTests clean package jib:dockerBuild`.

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
| [x] | RN-2 WIP lleno → 400 `"La columna X alcanzó su límite WIP (n)"` (también al crear y editar) | tests UT-1, `TaskWipLimitIT` y E2E-3                                                                                                              |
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
| [x] | `loginByApi` en `support/commands.ts`                        | archivo existe          |
| [x] | E2E-1 login por UI (inválido y válido)                       | `npm run e2e:headless`  |
| [x] | E2E-2 crear tarea, login **por API**                         | idem                    |
| [x] | E2E-3 límite WIP, login **por API**, `cy.intercept` del 400  | idem                    |
| [x] | Los tests crean y limpian sus datos (sin depender del orden) | correr en orden inverso |

### Req. 4 — Docker · paso 6

| ✔  | Ítem                                               | Cómo se valida                           |
| --- | -------------------------------------------------- | ---------------------------------------- |
| [x] | `docker/app.yml` levanta postgres + app + ionic    | `docker compose -f docker/app.yml up -d` |
| [x] | Healthchecks y `depends_on: service_healthy`       | `docker compose ps` → healthy            |
| [x] | `docker/.env.example` versionado, `.env` ignorado  | `git ls-files docker`                    |
| [x] | Imagen construida con Jib                          | `./mvnw -Pprod jib:dockerBuild`          |
| [x] | Imágenes con tag fijo (sin `latest` en el compose) | `grep latest docker/*.yml` vacío         |

### Req. 5 — ELK · paso 7

| ✔  | Ítem                                                               | Cómo se valida                        |
| --- | ------------------------------------------------------------------ | ------------------------------------- |
| [x] | La app emite logs JSON                                             | `docker logs kanban-app`              |
| [x] | `docker/elk.yml` levanta Elasticsearch, Logstash, Kibana, Filebeat | `docker compose -f docker/elk.yml ps` |
| [x] | Índice `kanban-logs-*` con datos                                   | Kibana → Discover                     |
| [x] | Dashboard exportado en `docker/elk/kibana/dashboard.ndjson`        | archivo versionado                    |
| [x] | Mover una tarea → `TASK_MOVED` visible en < 1 min                  | prueba manual                         |

### Req. 6 — App Ionic · paso 8

| ✔  | Ítem                                                        | Cómo se valida                       |
| --- | ----------------------------------------------------------- | ------------------------------------ |
| [x] | Login guarda JWT; interceptor agrega `Bearer`; 401 → login  | prueba manual                        |
| [x] | Pantallas: boards, tablero, detalle, crear tarea            | prueba manual                        |
| [x] | Tablero muestra prioridad, "Vencida" y `n/wipLimit`         | prueba manual                        |
| [x] | "Mover a…" usa `/move` y muestra el error WIP en toast      | prueba manual                        |
| [x] | URL de API por `environment` (dev absoluta / prod relativa) | `environment*.ts`                    |
| [x] | CORS dev para `:8100` y `:4200`                             | request desde el navegador sin error |

### Req. 7 — PWA offline · paso 9

| ✔  | Ítem                                                                              | Cómo se valida                       |
| --- | --------------------------------------------------------------------------------- | ------------------------------------ |
| [x] | Manifest, íconos y service worker                                                 | `ng add @angular/pwa` aplicado       |
| [x] | `ngsw-config.json` con **URLs relativas** (`/api/...`)                            | revisión del archivo                 |
| [x] | Banner "Sin conexión — mostrando datos guardados"                                 | DevTools → Offline                   |
| [x] | **Criterio de defensa:** online → tablero → Offline → recargar → se ve el tablero | prueba manual en build de producción |

### Req. 8 — Jenkins + DockerHub · paso 10

| ✔  | Ítem                                                                            | Cómo se valida                       |
| --- | ------------------------------------------------------------------------------- | ------------------------------------ |
| [x] | `docker/jenkins.yml` levanta Jenkins                                            | UI en `:8081` o puerto definido      |
| [x] | `Jenkinsfile`: checkout, tests + `junit`, build prod, Jib                       | revisión del archivo                 |
| [x] | Credenciales `dockerhub-credentials` en Jenkins, no en el repo                  | `grep -ri dockerhub` sin secretos    |
| [x] | **Criterio:** `git push` dispara el pipeline y publica `usuario/kanban:<build>` | pipeline verde + imagen en DockerHub |

## C. Entregables finales (consigna §11) · paso 11

| ✔  | Ítem                                                                                         |
| --- | -------------------------------------------------------------------------------------------- |
| [x] | `README` con cómo levantar todo, credenciales de prueba y URLs                               |
| [x] | Captura: pipeline verde                                                                      |
| [x] | Captura: imagen en DockerHub                                                                 |
| [x] | Captura: dashboard de Kibana                                                                 |
| [x] | Captura: app Ionic offline                                                                   |
| [x] | Captura: corrida de Cypress                                                                  |
| [x] | Una documentación `docs/paso-NN-*.md` por cada paso, con teoría + práctica                   |
| [x] | Una prueba de punta a punta desde cero: `git clone` → levantar todo siguiendo solo el README |

## D. Reglas transversales (aplican a todos los pasos)

| ✔  | Regla                                                                                                                              |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [x] | Toda decisión se contrasta con la consigna (ver D2/D3 en `PLAN.md`)                                                                |
| [x] | Commits con formato Conventional Commits (desde el paso 02); tag `paso-NN` al cerrar cada paso                                     |
| [x] | El proyecto no copia `referencia/kanban-isa` (consigna §10: modelo, lógica, tests, login por API, offline, compose y logs propios) |
| [x] | Ningún secreto versionado (`git log -p \| grep -iE "password\|secret\|token"` revisado antes de cada push)                         |
