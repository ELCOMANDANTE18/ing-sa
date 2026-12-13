# Paso 00 — Repositorio y estructura base

**Objetivo:** tener dónde trabajar, con la consigna escrita y los secretos fuera del repositorio desde el primer commit.
**Fuentes:** consigna de la cátedra.

---

## 1. Teoría

- **Una base de código** por aplicación, versionada en Git: de ella salen todos los despliegues.
- La **configuración que cambia entre entornos** (claves, contraseñas) no va en el código.
- Un secreto commiteado queda en el historial aunque después se borre: por eso el `.gitignore` se escribe primero.
- Los **tags** marcan puntos del historial a los que se puede volver.

El mapeo completo de los factores está en el [paso 01](paso-01-arquitectura-y-12-factores.md).

## 2. Implementación

| Archivo             | Contenido                                                     |
| ------------------- | ------------------------------------------------------------- |
| `.gitignore`        | `.env`, `target/`, `node_modules/` y archivos de los editores |
| `README.md`         | descripción del proyecto                                      |
| `docs/CONSIGNA.md`  | consigna propia: dominio Kanban y los 8 requisitos            |
| `docs/00-indice.md` | un renglón por paso                                           |
| `docs/diagramas/`   | arquitectura, plan y dominio                                  |
| `docker/`           | carpeta reservada para los compose                            |

Reglas de trabajo: un paso por vez, cada uno con su documento y su tag `paso-NN`. Desde el paso 02 los commits siguen _Conventional Commits_ (`tipo(alcance): descripción`).

## 3. Verificación

```bash
git show --stat paso-00
git check-ignore docker/.env node_modules target
```

![Arquitectura](diagramas/fig1-arquitectura.png)
