#!/usr/bin/env bash
# Modo desarrollo: Postgres en Docker + backend, web e Ionic en esta terminal. Ctrl+C los corta.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/comun.sh

requiere_env
requiere_docker
usar_java_21

for puerto in 8080 4200 8100; do
  if [ -n "$(ss -Hltn "sport = :$puerto")" ]; then
    error "el puerto $puerto está ocupado. Si es el sistema en Docker, correr antes: scripts/detener.sh"
  fi
done

[ -d node_modules ] || { paso "Instalando dependencias de la web"; npm install; }
[ -d kanban-ionic/node_modules ] || { paso "Instalando dependencias de Ionic"; npm --prefix kanban-ionic install; }

paso "Levantando Postgres de desarrollo"
docker compose -f src/main/docker/postgresql.yml up -d --wait

set -a
. docker/.env
set +a

paso "Backend :8080 · Web :4200 · Ionic :8100  (Ctrl+C para cortar)"
exec node_modules/.bin/concurrently -k -n backend,web,ionic -c red,yellow,blue \
  "./mvnw -P-webapp" \
  "./npmw start" \
  "npm --prefix kanban-ionic start"
