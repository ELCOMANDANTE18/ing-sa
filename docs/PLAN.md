# Plan de acción y avance

Leyenda: ✅ hecho · 🔄 en curso · ⬜ pendiente. Commits con Conventional Commits; cada paso cierra con el tag `paso-NN`.

## Seguimiento

| Paso | Tema                                   | Req. consigna | Estado | Entregable                                                             |
| ---- | -------------------------------------- | ------------- | ------ | ---------------------------------------------------------------------- |
| 00   | Repositorio y estructura base          | —             | ✅     | tag `paso-00`                                                          |
| 01   | Arquitectura y 12 factores (C1, C2)    | —             | ✅     | `docs/paso-01-arquitectura-y-12-factores.md`                           |
| 02   | JHipster + JDL + seguridad (C3, OWASP) | 1             | ✅     | [`paso-02`](paso-02-jhipster-y-seguridad.md), tag `paso-02`            |
| 03   | Lógica de negocio RN-1..RN-6           | 1b            | ✅     | [`paso-03`](paso-03-logica-de-negocio.md), tag `paso-03`               |
| 04   | Tests unitarios (C4)                   | 2             | ✅     | [`paso-04`](paso-04-pruebas-unitarias.md), tag `paso-04`               |
| 05   | Tests E2E Cypress (C5)                 | 3             | ✅     | [`paso-05`](paso-05-pruebas-e2e-cypress.md), tag `paso-05`             |
| 06   | Docker compose                         | 4             | ✅     | [`paso-06`](paso-06-docker.md), tag `paso-06`                          |
| 07   | Logs ELK (C7)                          | 5             | ✅     | [`paso-07`](paso-07-logs-elk.md), tag `paso-07`                        |
| 08   | App Ionic                              | 6             | ✅     | [`paso-08`](paso-08-ionic.md), tag `paso-08`                           |
| 09   | PWA offline (C6)                       | 7             | ✅     | [`paso-09`](paso-09-pwa.md), tag `paso-09`                             |
| 10   | Jenkins + DockerHub (C10)              | 8             | 🔄     | [`paso-10`](paso-10-jenkins.md); falta publicar en DockerHub           |
| 11   | Cierre: README, capturas, defensa      | —             | 🔄     | [`paso-11`](paso-11-cierre.md); faltan capturas de Jenkins y DockerHub |

## Detalle de lo que sigue

**Paso 01 (hecho)**

- [x] Leer C1 y C2 y resumir
- [x] Mapear los 15 factores al proyecto
- [x] Revisar y cerrar con commit + tag `paso-01`

**Paso 02 (hecho)**

- [x] Resolver decisión D2 (paridad dev/prod) → Postgres en dev, JDL intacto
- [x] Resolver D3: JDK 21 instalado; JHipster 8.11.0 verificado (se instala local en el proyecto al generar)
- [x] Leer C3 (JHipster) y las clases de OWASP
- [x] Verificar e instalar herramientas (ver abajo)
- [x] Crear `kanban.jdl` según `docs/CONSIGNA.md` §2
- [x] `jhipster jdl kanban.jdl` y primer arranque
- [x] Documentar `docs/paso-02-*.md`

## Decisiones

| ID  | Decisión                                                                                                                                                                                                                                                           | Estado                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------- |
| D1  | Monolito JHipster + cliente Ionic                                                                                                                                                                                                                                  | ✅ tomada             |
| D2  | BD de desarrollo: **Postgres** (paridad, factor 10). El JDL sigue literal a la consigna (`devDatabaseType h2Disk`); en desarrollo se sobreescribe el datasource por variables de entorno hacia el Postgres del compose. H2 queda para el perfil por defecto/tests. | ✅ tomada             |
| D3  | Versión de herramientas: la consigna pide **JHipster 8** y Java 17/21. Se usa **Temurin 21.0.13** (SDKMAN, activado con `.sdkmanrc`) y **`generator-jhipster@8.11.0` local al proyecto** (el global 9.2.0 no se toca)                                              | ✅ tomada e instalada |

## Riesgos / puntos a vigilar

- Clases sin PDF propio: **Docker** (paso 6) e **Ionic** (paso 8); se cubren con la consigna y documentación oficial.
- Los hallazgos de la referencia (login por API no usado, caché PWA con URL absoluta) deben evitarse (consigna §10).

## Herramientas verificadas (2026-12-12)

| Herramienta             | Instalada                                                 | Requerida                               | Estado                                                  |
| ----------------------- | --------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------- |
| Java                    | OpenJDK 25.0.4 (default) + **Temurin 21.0.13** vía SDKMAN | 17 o 21 (JHipster 8 / Spring Boot 3)    | ✅ usar 21 con `sdk env`                                |
| Maven                   | 3.9.16                                                    | (el proyecto usa `./mvnw`)              | ✅                                                      |
| Node / npm              | 24.19.0 / 11.17.0                                         | LTS reciente                            | ✅                                                      |
| Docker / Compose        | 29.9.3 / 5.7.0                                            | cualquiera reciente                     | ✅                                                      |
| Git                     | 2.56.1                                                    | —                                       | ✅                                                      |
| JHipster                | 9.2.0 (global, no se usa)                                 | **8.x** (consigna: JHipster 8)          | ✅ `generator-jhipster@8.11.0` instalado en el proyecto |
| Ionic CLI / Angular CLI | no instalados                                             | paso 8                                  | ⬜ más adelante                                         |
| Cypress                 | no instalado                                              | viene con el proyecto JHipster (paso 5) | ⬜ más adelante                                         |

Notas: hay otros contenedores Postgres del usuario (`cronos-db`, `atlas-db`) sin puertos publicados; los puertos 5432, 8080, 9200, 5601, 4200 y 8100 están libres. No tocar esos contenedores.

## Cómo activar el entorno del proyecto

```bash
cd ing-sa
source ~/.sdkman/bin/sdkman-init.sh && sdk env   # activa Java 21 (lee .sdkmanrc)
java -version                                    # debe decir 21.0.13
```

JHipster 8.11.0 se instala dentro del proyecto (`npm i -D generator-jhipster@8.11.0`) y se invoca con `npx jhipster`, nunca con el `jhipster` global (9.x).
