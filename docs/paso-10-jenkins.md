# Paso 10 — Integración continua con Jenkins

**Objetivo:** que un `git push` pruebe, compile y publique la imagen en DockerHub (consigna §9, requisito 8).
**Fuentes:** consigna y clase de entrega continua y DevSecOps (C10).

---

## 1. Teoría

| Concepto             | Qué significa                                          |
| -------------------- | ------------------------------------------------------ |
| Integración continua | cada cambio se integra y se prueba solo                |
| Entrega continua     | queda un paquete listo; una persona decide cuándo sale |
| Despliegue continuo  | si todo pasa, llega solo a producción                  |

Este proyecto llega a la **entrega continua**: publica una imagen versionada, pero no la despliega.
Un **pipeline** son etapas en orden; si una falla, se detiene y no se publica nada.

## 2. Implementación

| Archivo                      | Contenido                                                   |
| ---------------------------- | ----------------------------------------------------------- |
| `Jenkinsfile`                | las etapas, y revisión del repo cada 5 minutos (_Poll SCM_) |
| `docker/jenkins.yml`         | Jenkins en `127.0.0.1:8081`, con sus datos en un volumen    |
| `docker/jenkins/Dockerfile`  | Jenkins LTS 2.580.3 con Java 21 y los plugins               |
| `docker/jenkins/plugins.txt` | plugins con versión fija                                    |
| `docker/jenkins/casc.yaml`   | usuario `admin` y el job `kanban`, definidos como código    |

| Etapa        | Comando                                                                       |
| ------------ | ----------------------------------------------------------------------------- |
| Checkout     | `checkout scm`                                                                |
| Unit tests   | `./mvnw -ntp -Dskip.installnodenpm -Dskip.npm clean test` y reporte JUnit     |
| Build prod   | `./mvnw -ntp -Pprod clean package -DskipTests`                                |
| Docker image | `./mvnw -ntp -Pprod jib:build` → `elvictorbgimenez/kanban:<build>` y `latest` |

Los tests unitarios no necesitan el frontend, por eso esa etapa lo saltea.

### Seguridad

- **Jib** publica en el registro sin Docker: Jenkins **no** monta el socket de Docker, que le daría control de la máquina.
- El token de DockerHub se guarda como credencial de Jenkins; no está en el repo y en el log aparece como `****`.
- La clave de `admin` se toma de `docker/.env`, que no se versiona.
- Jenkins no permite acceso anónimo y solo escucha en `127.0.0.1`.

Por lo mismo no se publica la imagen de Ionic, que la consigna marca como opcional.

## 3. Cómo levantarlo

1. En `docker/.env`, completar `JENKINS_ADMIN_PASSWORD`.
2. Levantar Jenkins:

   ```bash
   docker compose -f docker/jenkins.yml up -d --build --wait   # http://localhost:8081
   ```

3. En DockerHub: _Account settings → Personal access tokens_, crear un token con permiso _Read & Write_.
4. En Jenkins: _Manage Jenkins → Credentials → System → Global → Add Credentials_, tipo _Username with password_:

   | Campo    | Valor                   |
   | -------- | ----------------------- |
   | Username | `elvictorbgimenez`      |
   | Password | el token                |
   | ID       | `dockerhub-credentials` |

5. En el job `kanban`, _Build Now_. Desde ahí, cada `git push` a `main` se detecta en menos de 5 minutos.

Para publicar con otra cuenta, definir la variable `KANBAN_IMAGE_REPO` en Jenkins.

## 4. Verificación (2026-12-13)

Con una instancia de prueba de Jenkins, una copia local del repo y un registro local **en lugar de DockerHub**:

| Prueba                                  | Resultado                                               |
| --------------------------------------- | ------------------------------------------------------- |
| Acceso anónimo al job                   | rechazado (403)                                         |
| Primer build, las cuatro etapas         | sin fallos; 73 tests en el reporte JUnit                |
| Imagen publicada                        | etiquetas `1` y `latest`                                |
| Levantar la app con esa imagen          | `/management/health` → `UP`                             |
| Commit nuevo en el repo, sin tocar nada | build 2 solo (_Started by an SCM change_), etiqueta `2` |
| Token en el log                         | no aparece                                              |
| Reiniciar Jenkins                       | la revisión cada 5 minutos se mantiene                  |

### Contra GitHub y DockerHub (2026-12-14)

| Prueba                                       | Resultado                                                        |
| -------------------------------------------- | ---------------------------------------------------------------- |
| Build sin la credencial cargada (#1)         | falla en _Docker image_; no publica                              |
| `git push` a `main`, sin tocar Jenkins       | build #2 solo, en menos de 5 minutos; las cuatro etapas en verde |
| Tests en el reporte JUnit                    | 73, sin fallos                                                   |
| Imagen en DockerHub                          | `elvictorbgimenez/kanban` pública, etiquetas `2` y `latest`      |
| Bajar la imagen sin sesión y levantar la app | `/management/health` → `UP` y login 200                          |

![Pipeline en Jenkins](capturas/jenkins-pipeline.png)

![Imagen en DockerHub](capturas/dockerhub.png)

## 5. Límites

- El build corre en el propio Jenkins, sin agentes separados.
- El pipeline corre tests unitarios; no los de integración, Cypress ni los de la app Ionic.
- No hay escaneo de seguridad (SAST, DAST, dependencias, secretos), que la clase recomienda y la consigna no pide.
- Publica la imagen pero no la despliega.
