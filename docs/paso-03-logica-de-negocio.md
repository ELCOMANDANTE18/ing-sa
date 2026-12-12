# Paso 03 — Lógica de negocio (RN-1 a RN-6)

**Objetivo:** agregar sobre lo generado las reglas propias del Kanban (consigna §2) y sus tests.

---

## 1. Reglas y dónde están

| Regla               | Qué hace                                                              | Código                                                   |
| ------------------- | --------------------------------------------------------------------- | -------------------------------------------------------- |
| RN-1 mover          | `PUT /api/tasks/{id}/move` con `{ "columnId": 102, "position": 0 }`   | `web/rest/TaskMoveResource`                              |
| RN-2 límite WIP     | Destino lleno → 400. Mover dentro de la misma columna no cuenta       | `service/TaskMoveService`                                |
| RN-3 reordenamiento | Renumera origen y destino desde 0, sin huecos                         | `service/TaskMoveService`                                |
| RN-4 vencida        | `overdue` en `TaskDTO`: fecha pasada y fuera de la última columna     | `service/TaskOverdue`                                    |
| RN-5 log            | `TASK_MOVED task= from= to= user=` (`from` y `to` son ids de columna) | `service/TaskMoveService`                                |
| RN-6 datos          | Tablero "Demo": _Por hacer_, _En curso_ (WIP 3), _Hecho_              | `liquibase/changelog/20261212200000_seed_demo_board.xml` |

## 2. Decisiones

- **Clases nuevas, no editar lo generado:** la lógica propia se distingue del CRUD y sobrevive mejor a una regeneración.
- **Bloqueo del tablero** (`PESSIMISTIC_WRITE`) durante el movimiento: sin él, dos pedidos simultáneos podrían superar el límite WIP.
- **Columna de otro tablero:** se rechaza con 400. La consigna no lo dice, pero mover entre tableros no tiene sentido.
- **Posición mayor al final:** la tarea queda última.
- **Mensaje de error:** viaja en `detail`; `message` vale `error.wiplimit`. El `ExceptionTranslator` de JHipster reemplaza `title` por "Bad Request".
- **Arquitectura:** `TechnicalStructureTest` prohíbe que un servicio use clases de `web`. Se agregó una excepción solo para `BadRequestAlertException`, porque la consigna (UT-1) pide que `move()` la lance.
- **Datos semilla:** contexto `faker or seed`. En desarrollo se cargan solos; en producción hay que agregar `seed` a `spring.liquibase.contexts`.

## 3. Tests

`service/TaskMoveServiceTest` (JUnit 5 + Mockito, sin base de datos):

| Test                                                       | Verifica                                           |
| ---------------------------------------------------------- | -------------------------------------------------- |
| `moverTarea_columnaConWipLleno_lanzaExcepcion` (UT-1)      | Lanza la excepción y no guarda (`verify(never())`) |
| `moverTarea_reordenaPosiciones` (UT-2)                     | Origen y destino quedan consecutivos desde 0       |
| `taskOverdue_segunFechaYColumna` (UT-3)                    | `overdue` según fecha y columna, con reloj fijo    |
| `moverTarea_dentroDeLaMismaColumnaLlena_noCuentaParaElWip` | La misma columna no cuenta para el WIP             |
| `moverTarea_aColumnaDeOtroTablero_lanzaExcepcion`          | Rechaza otro tablero                               |

`web/rest/TaskMoveResourceIT` (4 casos) prueba el endpoint contra la base de test: reordenamiento, 400 por WIP, cuerpo inválido y `overdue`.

```bash
./mvnw test                  # unitarios
./mvnw -P-webapp verify      # unitarios + integración
```

## 4. Verificación (2026-12-12)

| Prueba                          | Resultado                                                   |
| ------------------------------- | ----------------------------------------------------------- |
| `./mvnw -P-webapp verify`       | 73 unitarios y 234 de integración, sin fallos               |
| App en Postgres: tablero "Demo" | cargado, con WIP 3 en _En curso_                            |
| Mover a _En curso_ con 3 tareas | 400, `La columna En curso alcanzó su límite WIP (3)`        |
| Mover a _Hecho_                 | 200; la tarea deja de estar vencida y el origen se renumera |
| Log                             | `TASK_MOVED task=1001 from=101 to=103 user=admin`           |

## 5. Limitaciones conocidas

- Crear o borrar tareas no renumera; los huecos se corrigen en el siguiente movimiento de esa columna.
- "Hoy" se calcula con la zona horaria del servidor.

## 6. Ampliación: WIP también al crear y editar

La consigna define el límite WIP como el máximo de tareas en la columna, así que además de `move` se controla en el CRUD (`POST`, `PUT` y `PATCH /api/tasks`). Editar una tarea sin cambiarla de columna no cuenta. La regla está en `service/WipLimit` y la prueban 5 casos en `web/rest/TaskWipLimitIT`.

De paso se corrigió un fallo del código generado: un `PATCH` que cambiaba de columna intentaba cambiar el id de la columna anterior en vez de reasignar la tarea.
