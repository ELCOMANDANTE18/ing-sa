package com.isa.kanban.web.rest;

import com.isa.kanban.service.TaskMoveService;
import com.isa.kanban.service.dto.TaskDTO;
import com.isa.kanban.service.dto.TaskMoveDTO;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** RN-1: endpoint para mover tareas. Separado de {@link TaskResource}, que es código generado. */
@RestController
@RequestMapping("/api/tasks")
public class TaskMoveResource {

    private final TaskMoveService taskMoveService;

    public TaskMoveResource(TaskMoveService taskMoveService) {
        this.taskMoveService = taskMoveService;
    }

    /**
     * {@code PUT  /tasks/:id/move} : mueve una tarea a otra columna y/o posición.
     *
     * @return {@code 200 (OK)} con la tarea movida, o {@code 400 (Bad Request)} si no se puede mover.
     */
    @PutMapping("/{id}/move")
    public ResponseEntity<TaskDTO> moveTask(@PathVariable("id") Long id, @Valid @RequestBody TaskMoveDTO move) {
        return ResponseEntity.ok(taskMoveService.move(id, move.columnId(), move.position()));
    }
}
