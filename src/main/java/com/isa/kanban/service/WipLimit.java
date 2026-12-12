package com.isa.kanban.service;

import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.web.rest.errors.BadRequestAlertException;

/** RN-2: una columna con {@code wipLimit} no admite más tareas que ese límite. */
final class WipLimit {

    private WipLimit() {}

    /**
     * @param destination columna a la que va a entrar una tarea.
     * @param tasksInDestination tareas que ya tiene, sin contar la que entra.
     */
    static void check(BoardColumn destination, long tasksInDestination) {
        Integer limit = destination.getWipLimit();
        if (limit != null && tasksInDestination >= limit) {
            String message = "La columna " + destination.getName() + " alcanzó su límite WIP (" + limit + ")";
            BadRequestAlertException exception = new BadRequestAlertException(message, "task", "wiplimit");
            // El ExceptionTranslator reemplaza el título por "Bad Request": el mensaje viaja en "detail"
            exception.getProblemDetailWithCause().setDetail(message);
            throw exception;
        }
    }
}
