import { HttpErrorResponse } from '@angular/common/http';

/** Texto para mostrar al usuario a partir de un error de la API (RFC 7807). */
export function errorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Ocurrió un error inesperado';
  }
  // Sin red, el service worker responde 504 si no tiene una copia guardada
  if (error.status === 0 || error.status === 504) {
    return 'No hay conexión con el servidor';
  }
  // Las reglas propias (límite WIP, mover a otro tablero) explican el motivo en "detail"
  const { message, detail } = error.error ?? {};
  if (
    error.status === 400 &&
    typeof detail === 'string' &&
    !detail.startsWith('400 ') &&
    message !== 'error.validation'
  ) {
    return detail;
  }
  return error.status === 400 ? 'Revisá los datos ingresados' : `No se pudo completar la operación (${error.status})`;
}
