# Kanban ISA — Trabajo Final de Ingeniería de Software Aplicada

Kanban con tableros de columnas configurables y límite WIP.
Universidad de Mendoza · JHipster 8 + Ionic/PWA + Docker + ELK + Jenkins.

> Estado: entrega completa. Imagen publicada en [`elvictorbgimenez/kanban`](https://hub.docker.com/r/elvictorbgimenez/kanban). Avance en [`docs/PLAN.md`](docs/PLAN.md).

| Componente            | Dónde                                                        |
| --------------------- | ------------------------------------------------------------ |
| API y web de JHipster | [`src/`](src/) · <http://localhost:8080>                     |
| App Ionic (PWA)       | [`kanban-ionic/`](kanban-ionic/) · <http://localhost:8100>   |
| Logs (Kibana)         | [`docker/elk.yml`](docker/elk.yml) · <http://localhost:5601> |
| Integración continua  | [`Jenkinsfile`](Jenkinsfile) · <http://localhost:8081>       |

## Requisitos

- **Java 21**. Con SDKMAN: `sdk env` en la raíz del proyecto (Java 25 no sirve).
- **Node 24.15** o superior (o 22.22.3 o superior); la app Ionic no acepta versiones anteriores.
- **Docker** con Compose.

## 1. Preparar (una sola vez)

```bash
git clone https://github.com/ELCOMANDANTE18/ing-sa.git
cd ing-sa
cp docker/.env.example docker/.env
```

Completar en `docker/.env` (no se versiona):

| Variable                                             | Cómo generarla                          |
| ---------------------------------------------------- | --------------------------------------- |
| `JHIPSTER_SECURITY_AUTHENTICATION_JWT_BASE64_SECRET` | `openssl rand -base64 64 \| tr -d '\n'` |
| `POSTGRES_PASSWORD`                                  | `openssl rand -hex 24`                  |
| `JENKINS_ADMIN_PASSWORD`                             | `openssl rand -hex 16`                  |
| `KIBANA_ENCRYPTION_KEY`                              | `openssl rand -hex 32`                  |

## 2. Levantar con Docker

Atajos, con `docker/.env` ya completo:

```bash
scripts/iniciar.sh                # Postgres, app e Ionic (--construir, --elk, --jenkins, --todo)
scripts/dev.sh                    # modo desarrollo: Postgres, backend, web e Ionic
scripts/detener.sh                # detiene todo, sin borrar datos
```

A mano:

```bash
./mvnw -Pprod -DskipTests clean package jib:dockerBuild   # construir la imagen de la app
docker compose -f docker/app.yml up -d --wait             # Postgres, app e Ionic
```

Para usar la imagen publicada en lugar de construirla:

```bash
KANBAN_IMAGE=elvictorbgimenez/kanban docker compose -f docker/app.yml up -d --wait
```

Web en <http://localhost:8080> y app móvil en <http://localhost:8100>. Usuario de prueba: `admin` / `admin`.
Arranca con el tablero "Demo" (Por hacer, En curso con límite 3, Hecho).

La app Ionic funciona sin conexión: abrir un tablero, DevTools → Network → _Offline_ y recargar ([paso 09](docs/paso-09-pwa.md)).

Para detener: `docker compose -f docker/app.yml stop`.

### Logs (ELK)

```bash
docker compose -f docker/elk.yml up -d --wait             # usa unos 4 GB de memoria
```

Kibana en <http://localhost:5601> → _Dashboards_ → "Kanban - Logs". No pide contraseña: solo para uso local ([paso 07](docs/paso-07-logs-elk.md)).

### Jenkins

```bash
docker compose -f docker/jenkins.yml up -d --build --wait
```

<http://localhost:8081>, usuario `admin`, clave `JENKINS_ADMIN_PASSWORD`. Para publicar hay que cargar la credencial de DockerHub ([paso 10](docs/paso-10-jenkins.md)).

## 3. Desarrollo

Usa los puertos 5432, 8080, 4200 y 8100: antes, detener los contenedores de la sección 2.

```bash
npm install
docker compose -f src/main/docker/postgresql.yml up -d --wait
set -a; . docker/.env; set +a
./mvnw -P-webapp                          # backend en http://localhost:8080
./npmw start                              # web en http://localhost:4200 (otra terminal)
```

App Ionic, con el backend corriendo (otra terminal):

```bash
cd kanban-ionic && npm install && npm start   # http://localhost:8100
```

En desarrollo se cargan además datos ficticios (10 tableros).

## 4. Tests

| Qué                                  | Comando                       |
| ------------------------------------ | ----------------------------- |
| Unitarios del backend                | `./mvnw test`                 |
| Unitarios e integración (usa Docker) | `./mvnw -P-webapp verify`     |
| Unitarios de la web                  | `npm test`                    |
| Unitarios de Ionic                   | `cd kanban-ionic && npm test` |

E2E con Cypress, sobre la web compilada y servida por el backend:

```bash
docker compose -f src/main/docker/postgresql.yml up -d --wait
npm run webapp:build
set -a; . docker/.env; set +a
./mvnw -P-webapp                          # app en :8080
npm run e2e:headless                      # en otra terminal
```

## Documentación

- [Consigna del proyecto](docs/CONSIGNA.md)
- [Índice paso a paso (teoría + práctica)](docs/00-indice.md)
- [Plan de acción y avance](docs/PLAN.md)
- [Checklist de validación](docs/CHECKLIST.md)
- [Capturas](docs/capturas/) y [diagramas](docs/diagramas/)
- [README del generador](docs/JHIPSTER.md)
