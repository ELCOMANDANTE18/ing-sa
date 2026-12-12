# Paso 05 — Pruebas E2E con Cypress (C5)

**Objetivo:** tres tests de punta a punta sobre el frontend Angular, al menos dos con login por API (consigna §4, requisito 3).
**Fuente:** `Clase 5 - Cypress.pdf`.

---

## 1. Teoría

- Un test **E2E** recorre la aplicación como lo haría una persona: navegador, frontend, API y base de datos juntos.
- **Cypress** espera solo a que aparezcan los elementos, muestra la ejecución paso a paso y guarda capturas.
- Estructura: `e2e/` (tests), `support/` (comandos propios), `fixtures/` (datos).
- Comandos básicos: `cy.visit`, `cy.get`, `cy.contains`, `.click()`, `.type()`, `.should()`.
- `cy.request` llama a la API sin pasar por la interfaz; `cy.intercept` observa los pedidos que hace **el navegador**.
- **Buenas prácticas:** usar la API para crear y limpiar los datos de prueba, y comandos propios para no repetir código (por ejemplo, el login).

## 2. Implementación

Todo está en `src/test/javascript/cypress/`.

| Archivo                         | Contenido                                                                          |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| `e2e/login.cy.ts` (E2E-1)       | Login por la interfaz: credenciales inválidas y válidas                            |
| `e2e/task-create.cy.ts` (E2E-2) | Login **por API**, crea una tarea HIGH y la busca en la lista filtrada por tablero |
| `e2e/task-wip.cy.ts` (E2E-3)    | Login **por API**, intenta mover a una columna llena y espera el 400               |
| `support/commands.ts`           | `loginByApi`: pide el JWT y lo guarda en `localStorage`                            |
| `support/kanban.ts`             | Crear tableros, columnas y tareas, y borrarlos al terminar                         |

Cada test crea sus datos con un sufijo único y los borra en `afterEach`, así no dependen del orden.

### 2.1 Cambios en la aplicación que necesitaron los tests

| Cambio                                                                    | Motivo                                                                                |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Filtro `boardId` en `GET /api/tasks` (`TaskCriteria`, `TaskQueryService`) | E2E-2 pide la lista filtrada por tablero; solo se podía filtrar por columna           |
| Control "Mover a" en el detalle de la tarea (`entities/task/move/`)       | La interfaz generada no usaba `/move`, y `cy.intercept` solo ve pedidos del navegador |
| `alert-error.component.ts` muestra el `detail` del error WIP              | Se veía la clave `error.wiplimit` en vez del mensaje                                  |
| Script `e2e:cypress` sin `--browser chrome`                               | Chrome no está instalado; se usa Electron, que viene con Cypress                      |

## 3. Cómo ejecutarlos

```bash
docker compose -f src/main/docker/postgresql.yml up -d --wait
npm run webapp:build                      # compila Angular
set -a; . docker/.env; set +a
./mvnw -P-webapp                          # app en :8080
npm run e2e:headless                      # en otra terminal
npm run cypress                           # o con interfaz gráfica
```

## 4. Verificación (2026-12-12)

| Prueba                                                           | Resultado                                                           |
| ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| `npm run e2e:headless` (suite completa)                          | 79 tests: 75 pasan, 4 omitidos por JHipster, 0 fallos, 0 reintentos |
| La misma suite en Firefox 162 (`-- --browser firefox`)           | 75 pasan, 4 omitidos, 0 fallos                                      |
| Cada test propio por separado, en orden inverso y sin reintentos | pasan                                                               |
| Datos que quedan en la base                                      | ningún tablero de prueba                                            |
| `npm test` (unitarios de Angular)                                | 499 tests, sin fallos                                               |
| `./mvnw -P-webapp verify`                                        | 73 unitarios y 234 de integración, sin fallos                       |

## 5. Limitaciones conocidas

- "Mover a" deja la tarea primera en la columna de destino; no permite elegir posición.
- El filtro por tablero se usa desde la URL (`/task?filter[boardId.equals]=ID`); la lista no tiene un selector.
- `cypress.config.ts` reintenta hasta 2 veces (valor de JHipster), lo que puede ocultar un test inestable.
