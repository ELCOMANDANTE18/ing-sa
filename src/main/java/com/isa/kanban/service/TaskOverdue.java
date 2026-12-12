package com.isa.kanban.service;

import com.isa.kanban.domain.Task;
import com.isa.kanban.repository.BoardColumnRepository;
import java.time.Clock;
import java.time.LocalDate;
import org.mapstruct.Named;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/** RN-4: una tarea está vencida si su fecha límite ya pasó y no está en la última columna del tablero. */
@Component
public class TaskOverdue {

    private final BoardColumnRepository boardColumnRepository;
    private final Clock clock;

    @Autowired
    public TaskOverdue(BoardColumnRepository boardColumnRepository) {
        this(boardColumnRepository, Clock.systemDefaultZone());
    }

    TaskOverdue(BoardColumnRepository boardColumnRepository, Clock clock) {
        this.boardColumnRepository = boardColumnRepository;
        this.clock = clock;
    }

    @Named("overdue")
    public boolean isOverdue(Task task) {
        LocalDate dueDate = task.getDueDate();
        if (dueDate == null || !dueDate.isBefore(LocalDate.now(clock)) || task.getColumn() == null) {
            return false;
        }
        return !boardColumnRepository.isLastColumn(task.getColumn().getId());
    }
}
