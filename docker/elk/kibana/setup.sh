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

# Alerta de logins fallidos. Se borra y se vuelve a crear para que los cambios se apliquen.
CONECTOR=6f1c9a52-3b7e-4d1a-9c55-0a6f2b8e4d11
REGLA=b2a4d7e0-8c13-4f6b-a1d9-5e70c3f94a22
curl -sS -o /dev/null -X DELETE "$KIBANA/api/alerting/rule/$REGLA" -H 'kbn-xsrf: true'
curl -sS -o /dev/null -X DELETE "$KIBANA/api/actions/connector/$CONECTOR" -H 'kbn-xsrf: true'
curl -fsS -o /dev/null -X POST "$KIBANA/api/actions/connector/$CONECTOR" -H 'kbn-xsrf: true' -H 'Content-Type: application/json' \
  -d '{"name":"Log de Kibana","connector_type_id":".server-log","config":{},"secrets":{}}'
curl -fsS -o /dev/null -X POST "$KIBANA/api/alerting/rule/$REGLA" -H 'kbn-xsrf: true' -H 'Content-Type: application/json' \
  -d @/setup/alert-login-failed.json
echo "Alerta de logins fallidos creada"
