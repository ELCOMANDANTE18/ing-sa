# Paso 02 — JHipster, JDL y seguridad (C3, OWASP)

**Objetivo:** generar el backend y el cliente Angular desde el modelo de la consigna y dejarlo corriendo con JWT.
**Fuentes:** `CLASE 3 - JHIPSTER APP.pdf` · `Codificacion_Segura_OWASP.pdf` · `OWASP_Top10_2025_Presentacion.pdf`.

---

## 1. Teoría

### 1.1 JHipster

- Se define el dominio en **JDL** y `jhipster jdl <archivo>` genera la configuración, el backend Java (Spring Boot), el frontend Angular e instala dependencias.
- Las opciones elegidas quedan en `.yo-rc.json`.
- La configuración por entorno está en `src/main/resources/config/` (`application.yml`, `application-dev.yml`, `application-prod.yml`); las dependencias, en `pom.xml` y `package.json`.
- Backend y frontend se ejecutan por separado: `./mvnw` y `./npmw start`.

### 1.2 Codificación segura (OWASP)

| Principio                       | Cómo queda en este proyecto                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| Validar entradas en el servidor | Las restricciones del JDL generan Bean Validation (`@NotNull`, `@Size`, `@Min`, `@Pattern`) |
| Consultas parametrizadas        | Spring Data JPA                                                                             |
| Contraseñas con hash            | BCrypt (generado)                                                                           |
| Sesiones                        | JWT sin estado en el servidor (`STATELESS`)                                                 |
| Control de acceso               | `/api/**` exige autenticación; `/api/admin/**` exige `ROLE_ADMIN`                           |
| No fijar claves en el código    | La clave JWT se lee de una variable de entorno                                              |

Del **Top 10 2025** interesan sobre todo A01 (control de acceso), A02 (configuración), A03 (cadena de suministro) y A09 (registro y monitoreo, paso 07).

## 2. Implementación

### 2.1 Generación

```bash
source ~/.sdkman/bin/sdkman-init.sh && sdk env      # Java 21
npm i -D generator-jhipster@8.11.0
npx jhipster jdl kanban.jdl --force --skip-git --no-insight
./npmw install
```

`kanban.jdl` es copia literal de la consigna §2. JHipster lo aceptó sin cambios.

### 2.2 Cambios hechos sobre lo generado

| Cambio                                                                                                  | Motivo                                                                              |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Driver `postgresql` agregado al perfil `dev` de `pom.xml`                                               | Decisión D2: desarrollar contra Postgres. El perfil solo traía H2                   |
| `@JdbcTypeCode(SqlTypes.LONGVARCHAR)` en los tres campos `TextBlob`                                     | Con Postgres, `@Lob String` se lee como _large object_ y los listados devolvían 500 |
| `base64-secret` pasado a variable de entorno en `dev` y `prod`; `jwtSecretKey` quitado de `.yo-rc.json` | No versionar secretos (factor 3)                                                    |
| `keystore.p12` ignorado por git                                                                         | Certificado de desarrollo del perfil `tls`, que no se usa                           |
| `.gitignore`: repuestas las reglas propias                                                              | El generador lo sobrescribió y quitó `.env`                                         |
| `README.md` del generador movido a `docs/JHIPSTER.md`                                                   | Conservar el README del proyecto                                                    |

> Si se vuelve a ejecutar el generador con `--force`, pisa estos cambios: revisar `git diff` antes de commitear.

### 2.3 Cómo levantarlo

```bash
cp docker/.env.example docker/.env        # y completar la clave JWT
docker compose -f src/main/docker/postgresql.yml up -d --wait
set -a; . docker/.env; set +a
./mvnw -P-webapp                          # backend en :8080
./npmw start                              # frontend en :4200 (otra terminal)
```

## 3. Verificación (2026-12-12)

| Prueba                                                                    | Resultado                                     |
| ------------------------------------------------------------------------- | --------------------------------------------- |
| `GET /management/health`                                                  | `UP`                                          |
| `POST /api/authenticate` con `admin`                                      | devuelve `id_token`                           |
| `GET` de `boards`, `board-columns`, `tasks`, `comments`, `tags` con token | 200                                           |
| `GET /api/boards` sin token                                               | 401                                           |
| Tablas en Postgres                                                        | creadas por Liquibase                         |
| `./mvnw -P-webapp verify` (perfil de test, sin Postgres)                  | 68 unitarios y 225 de integración, sin fallos |
| `./npmw run webapp:build`                                                 | compila                                       |

No se probó todavía la interfaz Angular en el navegador ni el perfil `prod`.

## 4. Pendientes de seguridad

- **Usuarios por defecto** (`admin`/`admin`, `user`/`user`): sirven para pruebas; hay que cambiarlos antes de cualquier despliegue público.
- **Control de acceso por dueño:** la API generada deja que cualquier usuario autenticado vea y modifique cualquier tablero (A01). La consigna no lo pide.
- **`/management/prometheus`** queda público (configuración por defecto).
- **Dependencias npm:** `npm install` informa vulnerabilidades; revisar con `npm audit` (A03).
- Quedan claves JWT en `src/test/` (configuración y `AuthenticationIntegrationTest`): son de uso exclusivo de los tests.
