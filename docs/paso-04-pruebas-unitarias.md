# Paso 04 — Automatización de pruebas (C4)

**Objetivo:** cubrir la lógica propia con tests unitarios automatizados (consigna §3, requisito 2).
**Fuentes:** `Clase 4 - Automatización de Pruebas.pdf` · `Clase 4 - Automatización de Pruebas-Selenium.pdf`.

---

## 1. Teoría

### 1.1 Para qué se prueba

La prueba de software es una investigación que da información sobre la calidad del producto. Reduce riesgos y es una inversión, aunque automatizar tiene un costo.

### 1.2 Tipos de prueba

| Tipo                    | Qué mira                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------- |
| Unitarias               | Una pieza aislada. Deben ser automatizables, completas, repetibles e independientes |
| Integración             | Las piezas de un proceso trabajando juntas                                          |
| Sistema                 | Comportamiento global (seguridad, rendimiento), en general de caja negra            |
| Validación y aceptación | Que se cumpla la especificación y que el cliente acepte el entregable               |
| Rendimiento             | Carga, estrés, estabilidad y picos                                                  |
| E2E                     | El recorrido completo del usuario (paso 05)                                         |

### 1.3 TDD y automatización

- **TDD:** escribir primero la prueba, después el código que la hace pasar, y por último refactorizar.
- **Beneficios:** pruebas de regresión, más casos y más seguido, versiones más rápidas.
- **Problemas:** expectativas poco realistas, falsa seguridad, costo de mantenimiento, dependencia de las herramientas.

La clase muestra **TestNG** y **Selenium** (con Page Object Model y esperas en lugar de `sleep`). La consigna pide JUnit 5 + Mockito para los unitarios y Cypress para E2E, así que se usan esos.

## 2. Implementación

Herramientas: **JUnit 5**, **Mockito** y AssertJ. El test está en `src/test/java/com/isa/kanban/service/TaskMoveServiceTest.java`: reemplaza los repositorios por dobles (_mocks_), así que no necesita base de datos ni levantar Spring.

| Pedido por la consigna                  | Test                                                                       |
| --------------------------------------- | -------------------------------------------------------------------------- |
| UT-1 WIP lleno: excepción y no persiste | `moverTarea_columnaConWipLleno_lanzaExcepcion`                             |
| UT-2 posiciones consecutivas desde 0    | `moverTarea_reordenaPosiciones`                                            |
| UT-3 (opcional) `overdue`               | `taskOverdue_segunFechaYColumna` (reloj fijo, para que no dependa del día) |

Hay dos casos más (misma columna y columna de otro tablero). Además, `TaskMoveResourceIT` y `TaskWipLimitIT` son pruebas de **integración** propias; no cuentan para el mínimo de unitarios.

Los tests se escribieron junto con el código, **no** siguiendo TDD.

```bash
./mvnw test                                   # todos los unitarios
./mvnw test -Dtest=TaskMoveServiceTest        # solo los de movimiento
```

El reporte JUnit queda en `target/surefire-reports/` y es el que leerá Jenkins (paso 10).

## 3. Verificación (2026-12-12)

| Prueba                            | Resultado                                             |
| --------------------------------- | ----------------------------------------------------- |
| `./mvnw test`                     | 73 unitarios (68 generados y 5 propios), sin fallos   |
| Regla WIP desactivada a propósito | UT-1 falla; vuelve a pasar al restaurarla             |
| Reporte                           | `TEST-com.isa.kanban.service.TaskMoveServiceTest.xml` |
