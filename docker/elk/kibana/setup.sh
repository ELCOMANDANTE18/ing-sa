#!/bin/bash
# Prepara Elasticsearch y Kibana. Es idempotente: se puede ejecutar varias veces.
set -euo pipefail
ES=http://elasticsearch:9200
KIBANA=http://kibana:5601

# Retención: los índices se borran a los 90 días
curl -fsS -X PUT "$ES/_ilm/policy/kanban-logs" -H 'Content-Type: application/json' \
  -d '{"policy":{"phases":{"delete":{"min_age":"90d","actions":{"delete":{}}}}}}'
echo

curl -fsS -X PUT "$ES/_index_template/kanban-logs" -H 'Content-Type: application/json' -d @/setup/index-template.json
echo

# La importación responde 200 aunque falle algún objeto: se revisa "success"
respuesta=$(curl -fsS -X POST "$KIBANA/api/saved_objects/_import?overwrite=true" -H 'kbn-xsrf: true' --form file=@/setup/dashboard.ndjson)
echo "$respuesta"
echo "$respuesta" | grep -q '"success":true'
