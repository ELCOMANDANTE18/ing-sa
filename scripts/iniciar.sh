#!/usr/bin/env bash
# Levanta el sistema en Docker. Ver opciones con: scripts/iniciar.sh --help
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/comun.sh

construir=false elk=false jenkins=false
for arg in "$@"; do
  case "$arg" in
    --construir) construir=true ;;
    --elk) elk=true ;;
    --jenkins) jenkins=true ;;
    --todo) elk=true jenkins=true ;;
    -h | --help)
      cat <<'AYUDA'
Uso: scripts/iniciar.sh [opciones]

  (sin opciones)  Postgres, app (:8080) e Ionic (:8100)
  --construir     compila el código actual y levanta esa imagen
  --elk           suma ELK; Kibana en :5601 (usa unos 4 GB de memoria)
  --jenkins       suma Jenkins en :8081
  --todo          equivale a --elk --jenkins

La imagen de la app es la de KANBAN_IMAGE en docker/.env. Para usar otra, por ejemplo la publicada:
  KANBAN_IMAGE=elvictorbgimenez/kanban:2 scripts/iniciar.sh

Para detener: scripts/detener.sh
AYUDA
      exit
      ;;
    *) error "opción desconocida: $arg (ver --help)" ;;
  esac
done

requiere_env
requiere_docker

if $construir; then
  usar_java_21
  paso "Compilando la app y construyendo la imagen"
  ./mvnw -ntp -Pprod -DskipTests clean package jib:dockerBuild
  # Tiene prioridad sobre el KANBAN_IMAGE de docker/.env
  export KANBAN_IMAGE=kanban:0.0.1-SNAPSHOT
  docker compose -f docker/app.yml build kanban-ionic
fi

paso "Levantando Postgres, app e Ionic"
docker compose -f docker/app.yml up -d --wait

if $elk; then
  paso "Levantando ELK"
  docker compose -f docker/elk.yml up -d --wait
fi

if $jenkins; then
  paso "Levantando Jenkins"
  docker compose -f docker/jenkins.yml up -d --build --wait
fi

paso "Listo"
echo "  Web      http://localhost:8080   (admin / admin)"
echo "  Ionic    http://localhost:8100"
if $elk; then echo "  Kibana   http://localhost:5601"; fi
if $jenkins; then echo "  Jenkins  http://localhost:8081"; fi
