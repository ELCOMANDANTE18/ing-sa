#!/usr/bin/env bash
# Detiene todos los contenedores del proyecto. No borra contenedores ni datos.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/comun.sh

requiere_env
requiere_docker

for archivo in docker/app.yml docker/elk.yml docker/jenkins.yml src/main/docker/postgresql.yml; do
  paso "Deteniendo $archivo"
  docker compose -f "$archivo" stop
done
