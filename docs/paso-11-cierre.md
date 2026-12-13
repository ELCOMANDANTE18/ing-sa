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
