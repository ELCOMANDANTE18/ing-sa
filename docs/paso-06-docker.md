# Paso 06 — Docker y Compose

**Objetivo:** levantar la aplicación completa con un solo comando (consigna §5, requisito 4).
**Fuentes:** consigna y documentación de Docker, Compose y Jib (no hay PDF de cátedra para este tema).

> **Estado: completo.** El servicio `kanban-ionic` se sumó en el [paso 08](paso-08-ionic.md).

---

## 1. Teoría

- Una **imagen** es el artefacto inmutable con la aplicación y todo lo que necesita; un **contenedor** es esa imagen en ejecución.
- Factor 5 (construir, distribuir, ejecutar): la imagen se construye una vez y la misma se ejecuta en cualquier entorno.
- Factor 3 (configuración): lo que cambia entre entornos (contraseñas, claves, URL de la base) entra por variables de entorno.
- **Compose** describe varios contenedores, su red, sus volúmenes y el orden de arranque.
- Un **healthcheck** dice si el servicio responde, no solo si el proceso existe. Con `condition: service_healthy` la app espera a que Postgres esté listo.
- Un **volumen** guarda los datos fuera del contenedor.
- **Jib** construye la imagen desde Maven, sin escribir un `Dockerfile`.

## 2. Implementación

| Archivo               | Contenido                                                                        |
| --------------------- | -------------------------------------------------------------------------------- |
| `docker/app.yml`      | `postgres`, `kanban-app` y `kanban-ionic`, con healthchecks, volumen y variables |
| `docker/.env.example` | Variables a completar en `docker/.env` (que no se versiona)                      |
| `pom.xml`             | Jib: imagen `kanban:<versión>` sobre `eclipse-temurin:21-jre-noble`              |

Decisiones:

- **Tags fijos**, sin `latest`. La versión sale de `pom.xml`.
- **Base 21 sobre Ubuntu 24.04**, el mismo Java que en desarrollo; la generada usaba Java 17 sobre Ubuntu 20.04.
- **Postgres no publica puerto:** solo la app lo ve, por la red de Compose. La app se publica en `127.0.0.1:8080`.
- **Contextos `prod,seed`:** carga el tablero "Demo" sin datos aleatorios. Desde 2026-12-17 también trae 9 tareas, 4 etiquetas y 5 comentarios de ejemplo (`20261217120000_seed_demo_tasks.xml`, solo PostgreSQL, con fechas relativas a hoy), para ver la app con contenido; "En curso" queda en su límite WIP.
- `src/main/docker/` es lo generado por JHipster; se sigue usando su `postgresql.yml` para desarrollar.

## 3. Cómo levantarlo

```bash
cp docker/.env.example docker/.env      # completar la clave JWT y POSTGRES_PASSWORD
./mvnw -Pprod -DskipTests clean package jib:dockerBuild
docker compose -f docker/app.yml up -d --wait
```

La app queda en <http://localhost:8080> y la de Ionic en <http://localhost:8100> (`admin` / `admin`). Para bajarlo: `docker compose -f docker/app.yml down` (con `-v` además borra los datos).

La consigna nombra `./mvnw -Pprod jib:dockerBuild`. Se antepone `clean package` porque ese objetivo solo no compila, y armaría la imagen con lo que hubiera en `target/`.

## 4. Verificación (2026-12-12)

| Prueba                                         | Resultado                            |
| ---------------------------------------------- | ------------------------------------ |
| Construcción con Jib                           | `kanban:0.0.1-SNAPSHOT`              |
| `up -d --wait`                                 | ambos servicios `healthy`            |
| `/management/health`, frontend y login         | `UP`, 200, devuelve token            |
| Datos                                          | solo el tablero "Demo"               |
| Tres tests E2E propios contra los contenedores | 4 casos, sin fallos ni reintentos    |
| `down` y `up`                                  | la tarea creada y movida se conserva |
| `grep latest docker/*.yml`                     | sin resultados                       |

## 5. Pendientes

- `admin`/`admin` también existe en este perfil: cambiarlo antes de exponer la aplicación.
- Si se cambia `POSTGRES_PASSWORD` con el volumen ya creado, Postgres sigue con la anterior.
