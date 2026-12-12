# Plan de acción y avance

Leyenda: ✅ hecho · 🔄 en curso · ⬜ pendiente. Cada paso cierra con commit + tag `paso-NN`.

## Seguimiento

| Paso | Tema | Req. consigna | Estado | Entregable |
|---|---|---|---|---|
| 00 | Repositorio y estructura base | — | ✅ | tag `paso-00` |
| 01 | Arquitectura y 12 factores (C1, C2) | — | ✅ | `docs/paso-01-arquitectura-y-12-factores.md` |
| 02 | JHipster + JDL + seguridad (C3, OWASP) | 1 | ⬜ | `kanban.jdl`, backend generado |
| 03 | Lógica de negocio RN-1..RN-6 | 1b | ⬜ | endpoint `move`, WIP, seed |
| 04 | Tests unitarios (C4) | 2 | ⬜ | ≥2 tests propios |
| 05 | Tests E2E Cypress (C5) | 3 | ⬜ | 3 tests, 2 con login por API |
| 06 | Docker compose | 4 | ⬜ | `docker/app.yml` + `.env.example` |
| 07 | Logs ELK (C7) | 5 | ⬜ | `docker/elk.yml`, dashboard Kibana |
| 08 | App Ionic | 6 | ⬜ | `kanban-ionic/` |
| 09 | PWA offline (C6) | 7 | ⬜ | service worker + `ngsw-config.json` |
| 10 | Jenkins + DockerHub (C10) | 8 | ⬜ | `Jenkinsfile`, imagen publicada |
| 11 | Cierre: README, capturas, defensa | — | ⬜ | entregables del punto 11 de la consigna |

## Detalle de lo que sigue

**Paso 01 (hecho)**
- [x] Leer C1 y C2 y resumir
- [x] Mapear los 15 factores al proyecto
- [x] Revisar y cerrar con commit + tag `paso-01`

**Paso 02 — próximo**
- [ ] Resolver decisión D2 (paridad dev/prod)
- [ ] Leer C3 (JHipster) y las clases de OWASP
- [ ] Instalar/verificar herramientas: Java 17+, Node, `generator-jhipster` 8, Docker
- [ ] Crear `kanban.jdl` según `docs/CONSIGNA.md` §2
- [ ] `jhipster jdl kanban.jdl` y primer arranque
- [ ] Documentar `docs/paso-02-*.md`

## Decisiones
| ID | Decisión | Estado |
|---|---|---|
| D1 | Monolito JHipster + cliente Ionic | ✅ tomada |
| D2 | BD de desarrollo: H2 (consigna) vs Postgres (paridad, factor 10) | ⬜ pendiente |

## Riesgos / puntos a vigilar
- Clases sin PDF propio: **Docker** (paso 6) e **Ionic** (paso 8); se cubren con la consigna y documentación oficial.
- Los hallazgos de la referencia (login por API no usado, caché PWA con URL absoluta) deben evitarse (consigna §10).
