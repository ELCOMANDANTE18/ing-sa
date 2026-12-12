package com.isa.kanban.service;

import com.isa.kanban.domain.Comment;
import com.isa.kanban.domain.Task;
import com.isa.kanban.repository.CommentRepository;
import com.isa.kanban.repository.TaskRepository;
import com.isa.kanban.repository.UserRepository;
import com.isa.kanban.security.SecurityUtils;
import com.isa.kanban.service.dto.CommentDTO;
import com.isa.kanban.service.mapper.CommentMapper;
import com.isa.kanban.web.rest.errors.BadRequestAlertException;
import java.time.Instant;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Comentarios de una tarea, para el detalle de la app Ionic. */
@Service
@Transactional
public class TaskCommentService {

    private final CommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final CommentMapper commentMapper;

    public TaskCommentService(
        CommentRepository commentRepository,
        TaskRepository taskRepository,
        UserRepository userRepository,
        CommentMapper commentMapper
    ) {
        this.commentRepository = commentRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.commentMapper = commentMapper;
    }

    @Transactional(readOnly = true)
    public List<CommentDTO> findByTask(Long taskId) {
        return commentRepository.findByTaskIdOrderByCreatedAtAsc(taskId).stream().map(commentMapper::toDto).toList();
    }

    /** Agrega un comentario a nombre del usuario autenticado. */
    public CommentDTO add(Long taskId, String content) {
        Task task = taskRepository
            .findById(taskId)
            .orElseThrow(() -> new BadRequestAlertException("La tarea no existe", "task", "idnotfound"));
        Comment comment = new Comment().content(content).createdAt(Instant.now()).task(task);
        SecurityUtils.getCurrentUserLogin().flatMap(userRepository::findOneByLogin).ifPresent(comment::setAuthor);
        return commentMapper.toDto(commentRepository.save(comment));
    }
}
