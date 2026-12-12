# Paso 07 — Logs centralizados con ELK (C7)

**Objetivo:** juntar los logs de los contenedores y ver los eventos de negocio en Kibana (consigna §6, requisito 5).
**Fuente:** `Gestion_de_logs_en_la_nube.pdf`.

---

## 1. Teoría

- Un **log** es el registro, con fecha, de un evento. Junto con las métricas y las trazas forma los tres pilares de la observabilidad.
- En contenedores el log no puede quedar en disco local: desaparece con el contenedor. **Factor 11:** la aplicación escribe a `stdout` y la plataforma recolecta.
- **Log estructurado (JSON):** permite filtrar por campo sin expresiones regulares.
- **Ciclo de vida:** generar → recolectar → transportar → procesar → almacenar → analizar → retener y eliminar.
- **No registrar** contraseñas, tokens ni datos personales innecesarios.
- **Retención:** un plazo por tipo de log, borrado automático con ILM (para logs de aplicación, 90 días).

## 2. Implementación

```
app y postgres ──stdout──> Docker (json-file) ──> Filebeat ──> Logstash ──> Elasticsearch <── Kibana
```

| Archivo                                    | Contenido                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------- |
| `docker/elk.yml`                           | Elasticsearch, Logstash, Kibana, Filebeat (8.19.26) y `elk-setup`                     |
| `docker/elk/filebeat/filebeat.yml`         | Lee los logs de Docker y envía solo los contenedores con `logging=true`               |
| `docker/elk/logstash/pipeline/kanban.conf` | Abre el JSON, normaliza `level` y separa los campos de `TASK_MOVED`                   |
| `docker/elk/kibana/`                       | Plantilla de índice, script de preparación y `dashboard.ndjson` (exportado de Kibana) |
| `docker/app.yml`                           | Etiqueta `logging=true` en la app y en Postgres                                       |
| `application-prod.yml`                     | `use-json-format: true`                                                               |

`elk-setup` corre una vez: crea la retención de 90 días y la plantilla de `kanban-logs-*`, e importa el data view y el dashboard. No hay que configurar nada a mano.

**Falla encontrada:** JHipster incluye el código del log JSON pero no la librería `logstash-logback-encoder`; con `use-json-format: true` la app no arrancaba. Se agregó a `pom.xml` (8.1).

## 3. Cómo levantarlo

```bash
docker compose -f docker/elk.yml up -d --wait   # Kibana en http://localhost:5601
docker compose -f docker/app.yml up -d --wait
```

En Kibana: **Dashboards → Kanban - Logs**. Mover una tarea y ver el evento en la tabla `TASK_MOVED`. Usa unos 4 GB de memoria.

## 4. Verificación (2026-12-12)

| Prueba                                    | Resultado                                                            |
| ----------------------------------------- | -------------------------------------------------------------------- |
| `up` desde cero                           | todos `healthy`; `elk-setup` importa 5 objetos                       |
| Mover una tarea → evento en Elasticsearch | **12 segundos** (la consigna pide menos de 1 minuto)                 |
| Campos del evento                         | `kanban.task`, `kanban.from`, `kanban.to`, `kanban.user`             |
| Contenedores recibidos                    | solo los dos etiquetados; otros contenedores de la máquina no llegan |
| Dashboard                                 | niveles en el tiempo, por contenedor y búsqueda `TASK_MOVED`         |

![Dashboard de Kibana](capturas/kibana-dashboard.png)

## 5. Seguridad: límites de esta configuración

- **Elasticsearch y Kibana sin autenticación** (`xpack.security` desactivado). Los puertos se publican solo en `127.0.0.1`. No sirve para un servidor compartido o público.
- **Filebeat tiene acceso amplio a la máquina:** corre como root, sin confinamiento SELinux y con el socket de Docker (aunque se monte `:ro`, permite usar la API de Docker). Lee los archivos de log de todos los contenedores y descarta los que no tienen la etiqueta.
- El tráfico entre los servicios va sin TLS.
- Las líneas que no son JSON (Postgres, arranque de Java) reciben el nivel según su texto, e `INFO` por defecto.
