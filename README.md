# Kanban ISA — Trabajo Final de Ingeniería de Software Aplicada

Kanban con tableros de columnas configurables y límite WIP.
Universidad de Mendoza · JHipster 8 + Ionic/PWA + Docker + ELK + Jenkins.

> Estado: **paso 5** completado (lógica de negocio, tests unitarios y E2E); sigue el paso 6 (Docker). Avance en [`docs/PLAN.md`](docs/PLAN.md). El detalle de cada paso está en [`docs/00-indice.md`](docs/00-indice.md).

## Documentación

- [Consigna del proyecto](docs/CONSIGNA.md)
- [Índice paso a paso (teoría + práctica)](docs/00-indice.md)
- [Plan de acción y avance](docs/PLAN.md)
- [Checklist de validación](docs/CHECKLIST.md)
- Diagramas en [`docs/diagramas/`](docs/diagramas/)

## Cómo levantar el proyecto

Requisitos: Java 21, Node 22 o superior, Docker.

```bash
npm install
cp docker/.env.example docker/.env        # y completar la clave JWT
docker compose -f src/main/docker/postgresql.yml up -d --wait
set -a; . docker/.env; set +a
./mvnw -P-webapp                          # backend en http://localhost:8080
./npmw start                              # frontend en http://localhost:4200 (otra terminal)
```

### Con Docker

```bash
cp docker/.env.example docker/.env      # completar la clave JWT y POSTGRES_PASSWORD
./mvnw -Pprod -DskipTests clean package jib:dockerBuild   # construir la imagen (requiere Java 21)
docker compose -f docker/app.yml up -d --wait             # http://localhost:8080
```

Usuario de prueba: `admin` / `admin`. Detalles en [`docs/paso-02`](docs/paso-02-jhipster-y-seguridad.md) y en el README del generador, [`docs/JHIPSTER.md`](docs/JHIPSTER.md).
