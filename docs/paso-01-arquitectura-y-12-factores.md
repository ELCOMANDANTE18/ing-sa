# Paso 01 — Arquitectura y 12 factores (Clases 1 y 2)

**Objetivo:** fijar _cómo_ va a estar construido el sistema antes de generar código. Salida: decisiones de arquitectura justificadas con la teoría.
**Fuentes:** `12-factores-software-elastico.pdf` (C1) · `CLASE 2 - ARQUITECTURA FRAMEWORK.pdf` (C2).

---

## 1. Teoría

### 1.1 Clase 2 — Diseño de arquitectura y frameworks

Diseñar una arquitectura es definir:

- **Nodos y configuraciones** (diagrama de despliegue).
- **Subsistemas y sus interfaces.**
- **Mecanismos de diseño genéricos:** persistencia (ORM, concurrencia, transacciones), UI (web, mobile, responsive), rendimiento (optimización, minificación, caché), distribución (build, dependencias, gestión de configuración, CI/CD), seguridad (usuarios, perfiles, recursos), monitoreo (logging, alarmas) y testing (unidad, E2E, arquitectura).

**Framework:** conjunto de herramientas, librerías y procesos probados. Beneficios: reutiliza código testeado, incorpora buenas prácticas, es extensible y evita reinventar la rueda.
**JHipster:** genera, desarrolla y despliega aplicaciones web modernas y arquitecturas de microservicios a partir de un modelo (JDL). Herramientas del taller: Docker, Git, JDL Studio, VS Code con dev container.
La clase muestra además la **evolución monolito → servicios → microservicios** (diapositiva gráfica).

### 1.2 Clase 1 — 12 factores (Wiggins, 2011) + 3 de Hoffman (2016)

Un contrato entre la aplicación y la plataforma que la ejecuta: describe _cómo se comporta_ el software, no qué construir. Busca **elasticidad**: encogerse, multiplicarse y mudarse sin cortar el servicio. No obliga a microservicios: un monolito puede ser cloud native si cumple las reglas.

| #   | Factor                            | Regla en una línea                                                           |
| --- | --------------------------------- | ---------------------------------------------------------------------------- |
| 1   | Código base                       | Un repositorio, múltiples despliegues                                        |
| 2   | Dependencias                      | Declaradas en un manifiesto, aisladas, con versión fija (nada de `latest`)   |
| 3   | Configuración                     | Fuera del código, en variables de entorno                                    |
| 4   | Servicios de respaldo             | BD, caché, colas = recursos adjuntos, intercambiables por URL                |
| 5   | Construir / distribuir / ejecutar | Tres fases separadas; artefacto inmutable (imagen Docker)                    |
| 6   | Procesos sin estado               | Nada crítico en memoria/disco local; el estado va a un servicio externo      |
| 7   | Asignación de puertos             | La app es autocontenida y escucha en un puerto (servidor embebido)           |
| 8   | Concurrencia                      | Escalar horizontalmente con más procesos, por tipo (web, worker, scheduler)  |
| 9   | Desechabilidad                    | Arranque rápido, apagado elegante (_graceful shutdown_)                      |
| 10  | Paridad dev/prod                  | Mismos motores y versiones en todos los entornos                             |
| 11  | Registros                         | Flujo de eventos a stdout; un agente los recolecta                           |
| 12  | Administración                    | Migraciones/tareas puntuales empaquetadas y automatizadas (Liquibase/Flyway) |
| 13  | API primero                       | El contrato (OpenAPI) antes que el código                                    |
| 14  | Telemetría                        | Métricas, registros y trazas diseñadas de antemano                           |
| 15  | Autenticación y autorización      | Identidad en cada llamada, tokens de vida corta, RBAC                        |

Patrones de tolerancia a fallos mencionados (Saga y Outbox) aplican a sistemas distribuidos; **no los necesitamos** en un monolito con una sola base.

---

## 2. Decisiones de arquitectura (práctica)

**D1 — Monolito JHipster (Spring Boot + Angular) + cliente Ionic aparte.** Cumple la consigna (Req. 1, 6) y la C1 aclara que monolito ≠ no cloud native. Un solo backend, una sola BD, sin Saga/Outbox.

**Aplicación de cada factor al proyecto:**

| #   | Cómo lo cumplimos                                                                                                  | Dónde / paso |
| --- | ------------------------------------------------------------------------------------------------------------------ | ------------ |
| 1   | Un único repo (`ing-sa`), ramas + tags `paso-NN`                                                                   | Paso 0 ✅    |
| 2   | `pom.xml` y `package-lock.json` con versiones fijas; imágenes Docker con tag explícito (no `latest` en el compose) | Pasos 2, 6   |
| 3   | `docker/.env` (no versionado) + `.env.example`; JWT secret y credenciales por variable de entorno                  | Pasos 2, 6   |
| 4   | PostgreSQL como recurso adjunto: solo cambia `SPRING_DATASOURCE_URL`                                               | Paso 6       |
| 5   | Jib construye la imagen una vez; Jenkins la distribuye a DockerHub; el compose solo la ejecuta                     | Pasos 6, 10  |
| 6   | Autenticación JWT sin sesión en servidor                                                                           | Paso 2       |
| 7   | Tomcat embebido en `:8080`; nginx (Ionic) hace proxy `/api`                                                        | Pasos 2, 6   |
| 8   | Fuera de alcance (una instancia); queda abierto escalar réplicas del contenedor                                    | —            |
| 9   | Healthcheck `/management/health`, la app espera a Postgres sano                                                    | Paso 6       |
| 10  | Ver **decisión abierta** abajo                                                                                     | Paso 2       |
| 11  | Logs JSON a stdout → Filebeat → Logstash → Elasticsearch → Kibana                                                  | Paso 7       |
| 12  | Liquibase (migraciones y datos semilla RN-6)                                                                       | Pasos 2, 3   |
| 13  | El JDL + endpoints REST definen el contrato (`/api/tasks/{id}/move`)                                               | Pasos 2, 3   |
| 14  | Actuator + logs de negocio `TASK_MOVED`                                                                            | Paso 7       |
| 15  | JWT, roles `ROLE_USER`/`ROLE_ADMIN`, secreto fuera del código (también OWASP, C3)                                  | Paso 2       |

### Decisión abierta (D2) — paridad dev/prod (factor 10)

La consigna fija `devDatabaseType h2Disk` y `prodDatabaseType postgresql`. Es justo el antipatrón que describe la C1 (BD ligera en dev, otro motor en prod).

- **Opción A (consigna tal cual):** H2 en dev, Postgres en prod. Simple, pero hay riesgo de diferencias de dialecto.
- **Opción B (recomendada):** mantener H2 solo para tests rápidos y desarrollar contra Postgres del compose. Cumple mejor la teoría y se puede defender en la presentación.

Se resuelve en el paso 2 antes de generar con JHipster.

---

## 3. Verificación del paso

- [x] Los PDFs de C1 y C2 fueron leídos y resumidos.
- [x] Cada factor está mapeado a un paso del proyecto.
- [x] Decisión D1 tomada; D2 documentada como pendiente.
- [x] D2 resuelta (paso 2): opción B, se desarrolla contra Postgres.

> Nota: el apartado de C2 sobre la evolución arquitectónica es solo gráfico; el resumen se basa en el texto de las diapositivas.
