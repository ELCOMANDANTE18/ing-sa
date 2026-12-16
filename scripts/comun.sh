# Funciones compartidas por los scripts. Se carga con `source`, no se ejecuta.

paso() { printf '\n==> %s\n' "$*"; }
error() {
  printf 'Error: %s\n' "$*" >&2
  exit 1
}

requiere_env() {
  [ -f docker/.env ] || error "falta docker/.env (ver 'Preparar' en el README)"
}

requiere_docker() {
  docker info > /dev/null 2>&1 || error "Docker no responde. ¿Está iniciado? (sudo systemctl start docker)"
}

# El proyecto compila con Java 21; si el activo es otro, se busca en SDKMAN.
usar_java_21() {
  if java -version 2>&1 | grep -q 'version "21'; then return; fi
  local dir
  for dir in "${SDKMAN_DIR:-$HOME/.sdkman}"/candidates/java/21*/; do
    if [ -x "${dir}bin/java" ]; then
      export JAVA_HOME="${dir%/}"
      export PATH="$JAVA_HOME/bin:$PATH"
      return
    fi
  done
  error "se necesita Java 21 (con SDKMAN: sdk env install)"
}
