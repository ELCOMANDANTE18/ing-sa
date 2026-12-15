# Consigna del proyecto — Kanban con tableros configurables

Trabajo Final · Ingeniería de Software Aplicada · Universidad de Mendoza

> Consigna propia, derivada de la consigna de la cátedra (8 requerimientos) y del dominio asignado (Kanban).
> El proyecto `referencia/kanban-isa` se usa **solo como guía** de cómo se resolvió cada punto; este proyecto
> cambia el modelo de dominio y corrige los puntos que la referencia dejó incompletos (ver §10).

---

## 1. Descripción del sistema

Aplicación para gestionar trabajo en tableros Kanban. A diferencia de un Kanban con estados fijos, acá **cada
tablero define sus propias columnas**, con orden y **límite WIP** (máximo de tareas en curso). Las tareas tienen
prioridad, vencimiento, responsable, etiquetas y comentarios.

Componentes:

| Componente          | Tecnología                                   | Rol                                                  |
| ------------------- | -------------------------------------------- | ---------------------------------------------------- |
| Backend + admin web | JHipster 8 (Spring Boot + Angular), JWT      | API REST, reglas de negocio, panel de administración |
| App móvil / PWA     | Ionic + Angular                              | Cliente para el usuario final, funciona offline      |
| Base de datos       | PostgreSQL (prod) / H2 (dev)                 | Persistencia                                         |
| Logs                | Elasticsearch + Logstash + Kibana + Filebeat | Centralización de logs de los contenedores           |
| CI                  | Jenkins                                      | Build, tests y publicación de imagen en DockerHub    |

---

## 2. Modelo de dominio (JDL) — Req. 1

Archivo: `kanban.jdl` en la raíz del repo.

```jdl
application {
  config {
    baseName kanban
    applicationType monolith
    packageName com.isa.kanban
    authenticationType jwt
    buildTool maven
    prodDatabaseType postgresql
    devDatabaseType h2Disk
    cacheProvider ehcache
    clientFramework angular
    enableTranslation true
    nativeLanguage es
    languages [es]
    testFrameworks [cypress]
  }
  entities *
}

entity Board {
  name String required minlength(3) maxlength(80)
  description TextBlob
  createdAt Instant
}

/** Columna de un tablero. "Column" es palabra reservada, por eso BoardColumn. */
entity BoardColumn {
  name String required maxlength(40)
  position Integer required min(0)
  wipLimit Integer min(1)
}

entity Task {
  title String required maxlength(120)
  description TextBlob
  priority Priority required
  dueDate LocalDate
  position Integer required min(0)
  createdAt Instant
}

entity Comment {
  content TextBlob required
  createdAt Instant required
}

entity Tag {
  name String required unique maxlength(30)
  color String pattern(/^#[0-9A-Fa-f]{6}$/)
}

enum Priority {
  LOW, MEDIUM, HIGH, URGENT
}

relationship OneToMany {
  Board{column} to BoardColumn{board(name) required}
  BoardColumn{task} to Task{column(name) required}
  Task{comment} to Comment{task(title) required}
}

relationship ManyToOne {
  Board{owner(login)} to User with builtInEntity
  Task{assignee(login)} to User with builtInEntity
  Comment{author(login)} to User with builtInEntity
}

relationship ManyToMany {
  Task{tag(name)} to Tag{task}
}

paginate Board, Task with pagination
dto * with mapstruct
service * with serviceClass
filter Task
```

### Lógica de negocio a agregar sobre lo generado

| ID   | Regla / endpoint                                         | Detalle                                                                                                                                                                      |
| ---- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RN-1 | `PUT /api/tasks/{id}/move` body `{ columnId, position }` | Mueve una tarea a otra columna y/o posición.                                                                                                                                 |
| RN-2 | Límite WIP                                               | Si la columna destino tiene `wipLimit` y ya está llena, responde **400** con mensaje `"La columna X alcanzó su límite WIP (n)"`. Mover dentro de la misma columna no cuenta. |
| RN-3 | Reordenamiento                                           | Al mover, se recalculan las `position` de las tareas de la columna origen y destino (sin huecos ni duplicados).                                                              |
| RN-4 | Tarea vencida                                            | `TaskDTO` expone `overdue: boolean` = `dueDate < hoy` y la tarea no está en la última columna del tablero.                                                                   |
| RN-5 | Log de negocio                                           | Cada movimiento registra `log.info("TASK_MOVED task={} from={} to={} user={}")` (se usa en Kibana, §6).                                                                      |
| RN-6 | Datos de ejemplo                                         | Liquibase con perfil `faker`/seed: 1 tablero "Demo" con columnas _Por hacer_, _En curso (WIP 3)_, _Hecho_.                                                                   |

---

## 3. Tests de unidad — Req. 2

Mínimo **2 tests propios** (no cuentan los que genera JHipster), con JUnit 5 + Mockito, sobre la lógica de RN-1..RN-4.
Ubicación: `src/test/java/com/isa/kanban/service/TaskMoveServiceTest.java` (o similar).

| Test                                                | Qué verifica                                                                                                                                   |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| UT-1 `moverTarea_columnaConWipLleno_lanzaExcepcion` | Con columna destino `wipLimit=2` y 2 tareas, `move()` lanza `BadRequestAlertException` y no persiste nada (`verify(repo, never()).save(...)`). |
| UT-2 `moverTarea_reordenaPosiciones`                | Al mover la tarea de posición 0 a otra columna en posición 1, las posiciones resultantes de ambas columnas son consecutivas desde 0.           |
| UT-3 _(opcional)_ `taskOverdue_segunFechaYColumna`  | `overdue` es `true` solo si venció y no está en la última columna.                                                                             |

Criterio: `./mvnw test` los ejecuta y aparecen en el reporte JUnit de Jenkins.

---

## 4. Tests E2E en Cypress — Req. 3

**3 tests** en el frontend Angular de JHipster (`src/test/javascript/cypress/e2e/`).
**Al menos 2 deben loguearse por API** (requisito explícito de la cátedra).

Comando custom en `support/commands.ts`:

```ts
Cypress.Commands.add('loginByApi', (username = 'admin', password = 'admin') => {
  cy.request('POST', '/api/authenticate', { username, password }).then(({ body }) => {
    window.localStorage.setItem('jhi-authenticationToken', JSON.stringify(body.id_token));
  });
});
```

| Test                      | Login   | Escenario                                                                                                                                                                      |
| ------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| E2E-1 `login.cy.ts`       | UI      | Credenciales inválidas → mensaje de error; válidas → se ve el menú de usuario.                                                                                                 |
| E2E-2 `task-create.cy.ts` | **API** | Crea un tablero por API (`cy.request`), entra a la UI, crea una tarea con prioridad HIGH y verifica que aparece en la lista filtrada por ese tablero. Limpia por API al final. |
| E2E-3 `task-wip.cy.ts`    | **API** | Prepara por API una columna con `wipLimit=1` ya llena; intenta mover otra tarea ahí y verifica el mensaje de error de RN-2 (`cy.intercept` espera el 400).                     |

Criterio: `npm run e2e:headless` pasa con la app levantada. Los tests crean y limpian sus propios datos (no dependen del orden).

---

## 5. Deploy en Docker — Req. 4

Compose **separado por responsabilidad** en `docker/`:

| Archivo              | Servicios                                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| `docker/app.yml`     | `postgres`, `kanban-app` (imagen de DockerHub o build local), `kanban-ionic` (nginx con proxy `/api` → app) |
| `docker/elk.yml`     | `elasticsearch`, `logstash`, `kibana`, `filebeat`                                                           |
| `docker/jenkins.yml` | `jenkins`                                                                                                   |

Criterios:

- `docker compose -f docker/app.yml up -d` levanta la app completa en un comando.
- Healthchecks en postgres y app (`/management/health`); la app espera a postgres sano.
- Credenciales en `docker/.env` (con `.env.example` versionado, el `.env` real **no**).
- La imagen de la app se construye con **Jib** (`./mvnw -Pprod jib:dockerBuild`), igual que la publica Jenkins.

---

## 6. Servidor de logs ELK — Req. 5

- La app emite logs en **JSON** (`jhipster.logging.use-json-format: true` en `application-prod.yml`).
- **Filebeat** lee `/var/lib/docker/containers/*/*.log` y agrega metadata de Docker; solo envía contenedores con label `logging=true`.
- **Logstash** parsea el JSON, normaliza `level`, `logger_name`, `container.name` y envía a Elasticsearch, índice `kanban-logs-%{+YYYY.MM.dd}`.
- **Kibana**: data view `kanban-logs-*` y un dashboard guardado (exportado a `docker/elk/kibana/dashboard.ndjson`) con:
  - logs por nivel (INFO/WARN/ERROR) en el tiempo,
  - logs por contenedor,
  - búsqueda guardada `TASK_MOVED` (eventos de negocio de RN-5).

Criterio de aceptación: mover una tarea en la app → el evento `TASK_MOVED` aparece en Kibana en < 1 minuto.

---

## 7. App Ionic — Req. 6

Proyecto `kanban-ionic/` (Ionic + Angular standalone) que consume la API de JHipster.

Pantallas:

| Pantalla         | Funcionalidad                                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Login            | `POST /api/authenticate`, guarda el JWT; interceptor HTTP agrega `Authorization: Bearer`. 401 → vuelve al login.                   |
| Mis tableros     | `GET /api/boards`                                                                                                                  |
| Tablero          | Columnas en scroll horizontal, tareas ordenadas por `position`, chip de prioridad, badge "Vencida" (RN-4), indicador `n/wipLimit`. |
| Detalle de tarea | Ver/editar, comentarios, botón "Mover a…" que usa `PUT /api/tasks/{id}/move` y muestra el error WIP en un toast.                   |
| Crear tarea      | Formulario con validaciones (título requerido, prioridad).                                                                         |

Requisitos técnicos:

- URL de la API configurable por `environment` (dev: `http://localhost:8080`; prod: relativa `/api`, vía proxy de nginx).
- CORS habilitado en JHipster para `http://localhost:8100` / `4200` en dev.

---

## 8. PWA offline — Req. 7

- `ng add @angular/pwa`: manifest, íconos, service worker.
- `ngsw-config.json`:
  - `assetGroups` → shell de la app en `prefetch`.
  - `dataGroups` → `/api/boards/**`, `/api/board-columns/**`, `/api/tasks/**` con estrategia `freshness` (timeout 3 s). **Usar URLs relativas** (`/api/...`) para que coincidan con las del build de producción.
- Banner "Sin conexión — mostrando datos guardados" cuando `navigator.onLine === false`.
- Acciones de escritura sin conexión: deshabilitadas con aviso. _(Extra opcional: cola de movimientos que se sincroniza al volver la conexión.)_

Criterio de aceptación (demostrable en la defensa): abrir la app online, entrar a un tablero, DevTools → Network → _Offline_, recargar → la app abre y el tablero se ve con los datos cacheados.

---

## 9. Integración continua con Jenkins — Req. 8

- Jenkins corriendo en Docker (`docker/jenkins.yml`), job tipo **Pipeline from SCM** apuntando al repo de GitHub, con _Poll SCM_ (`H/5 * * * *`) o webhook.
- `Jenkinsfile` en la raíz:

| Etapa                    | Acción                                                                        |
| ------------------------ | ----------------------------------------------------------------------------- |
| Checkout                 | `checkout scm`                                                                |
| Unit tests               | `./mvnw -ntp test` + publicar reporte `junit`                                 |
| Build prod               | `./mvnw -ntp -Pprod clean package -DskipTests`                                |
| Docker image             | `./mvnw -ntp -Pprod jib:build` → `usuario/kanban:${BUILD_NUMBER}` y `:latest` |
| _(opcional)_ Ionic image | `docker build` + push de `usuario/kanban-ionic`                               |

- Credenciales de DockerHub guardadas en Jenkins (`dockerhub-credentials`), nunca en el repo.
- Criterio: un `git push` dispara el pipeline y la imagen nueva aparece en DockerHub con el número de build.

---

## 10. Diferencias con la referencia (`kanban-isa`)

| Tema                  | Referencia                                                                 | Este proyecto                                                                       |
| --------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Modelo                | Estados fijos (`OPEN/IN_PROGRESS/CLOSED`), Project/Issue/Label             | Columnas configurables por tablero, límite WIP, prioridad, vencimiento, comentarios |
| Lógica propia         | Solo CRUD generado                                                         | Endpoint `move` con reglas WIP y reordenamiento                                     |
| Tests unitarios       | Solo los generados por JHipster                                            | 2+ tests propios sobre la lógica de negocio                                         |
| Cypress login por API | Comando definido pero **no usado**                                         | 2 de 3 tests usan `loginByApi`                                                      |
| Offline PWA           | `dataGroups` con `http://localhost:8080` que no coincide con el build prod | URLs relativas + banner offline + criterio verificable                              |
| Docker                | Un compose monolítico                                                      | Compose separado (app / elk / jenkins) + `.env`                                     |
| Logs                  | Texto plano                                                                | JSON + dashboard Kibana exportado + evento de negocio                               |

---

## 11. Entregables

1. Repositorio GitHub con: `kanban.jdl`, backend, `kanban-ionic/`, `docker/`, `Jenkinsfile`, `README.md`.
2. `README.md` con cómo levantar todo, credenciales de prueba y URLs (app, Ionic, Kibana, Jenkins).
3. Imagen publicada en DockerHub.
4. Capturas (o video corto) de: pipeline verde, DockerHub, dashboard Kibana, app Ionic offline, corrida de Cypress.

## 12. Checklist

- [x] 1. JDL propio importado con `jhipster jdl kanban.jdl`
- [x] 1b. Lógica de negocio RN-1..RN-6
- [x] 2. Dos tests unitarios propios
- [x] 3. Tres tests Cypress (≥2 con login por API)
- [x] 4. Docker compose de la app funcionando
- [x] 5. ELK recibiendo logs + dashboard
- [x] 6. App Ionic consumiendo la API
- [x] 7. PWA funcionando offline
- [x] 8. Jenkins publicando en DockerHub
