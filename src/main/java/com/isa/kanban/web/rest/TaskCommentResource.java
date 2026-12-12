package com.isa.kanban.web.rest;

import com.isa.kanban.service.TaskCommentService;
import com.isa.kanban.service.dto.CommentDTO;
import com.isa.kanban.service.dto.NewCommentDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tasks/{taskId}/comments")
public class TaskCommentResource {

    private final TaskCommentService taskCommentService;

    public TaskCommentResource(TaskCommentService taskCommentService) {
        this.taskCommentService = taskCommentService;
    }

    /** {@code GET} : comentarios de la tarea, del más viejo al más nuevo. */
    @GetMapping("")
    public List<CommentDTO> getComments(@PathVariable("taskId") Long taskId) {
        return taskCommentService.findByTask(taskId);
    }

    /** {@code POST} : agrega un comentario. Responde {@code 201 (Created)}. */
    @PostMapping("")
    public ResponseEntity<CommentDTO> addComment(@PathVariable("taskId") Long taskId, @Valid @RequestBody NewCommentDTO comment) {
        return ResponseEntity.status(HttpStatus.CREATED).body(taskCommentService.add(taskId, comment.content()));
    }
}
