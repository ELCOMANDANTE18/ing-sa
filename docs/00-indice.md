# Índice paso a paso

Seguimiento y decisiones: ver [`PLAN.md`](PLAN.md).

Cada paso: **teoría** (resumen de la clase) → **implementación** → **verificación**. Cada uno cierra con un commit y un tag `paso-NN`.

| Paso | Clase / tema                         | Resultado                                                                                 | Req. | Estado   |
| ---- | ------------------------------------ | ----------------------------------------------------------------------------------------- | ---- | -------- |
| 00   | —                                    | Repo, `.gitignore`, README, estructura                                                    | —    | ✅ hecho |
| 01   | C1 (12 factores) y C2 (arquitectura) | [Decisión de monolito JHipster, factores mapeados](paso-01-arquitectura-y-12-factores.md) | —    | ✅ hecho |
| 02   | C3 (JHipster) y OWASP                | [`kanban.jdl` generado, JWT y validaciones](paso-02-jhipster-y-seguridad.md)              | 1    | ✅ hecho |
| 03   | Lógica de negocio                    | [RN-1..RN-6 (`move`, WIP, reordenamiento)](paso-03-logica-de-negocio.md)                  | 1b   | ✅ hecho |
| 04   | C4 (automatización de pruebas)       | [2+ tests unitarios propios](paso-04-pruebas-unitarias.md)                                | 2    | ✅ hecho |
| 05   | C5 (Cypress)                         | [3 E2E, 2 con login por API](paso-05-pruebas-e2e-cypress.md)                              | 3    | ✅ hecho |
| 06   | Docker                               | [Compose separado en `docker/`](paso-06-docker.md)                                        | 4    | ✅ hecho |
| 07   | C7 (gestión de logs)                 | [ELK y dashboard Kibana](paso-07-logs-elk.md)                                             | 5    | ✅ hecho |
| 08   | Ionic                                | [App Ionic consumiendo la API](paso-08-ionic.md)                                          | 6    | ✅ hecho |
| 09   | C6 (PWA)                             | [Service worker y modo offline](paso-09-pwa.md)                                           | 7    | ✅ hecho |
| 10   | C10 (CD y DevSecOps)                 | [Jenkinsfile y publicación en DockerHub](paso-10-jenkins.md)                              | 8    | en curso |
| 11   | —                                    | [README, capturas y prueba desde cero](paso-11-cierre.md)                                 | —    | en curso |

> Asignación de clases por nombre de archivo; se confirma al leer cada PDF.
