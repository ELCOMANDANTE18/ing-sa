package com.isa.kanban.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyIterable;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.isa.kanban.domain.Board;
import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.domain.Task;
import com.isa.kanban.repository.BoardColumnRepository;
import com.isa.kanban.repository.BoardRepository;
import com.isa.kanban.repository.TaskRepository;
import com.isa.kanban.service.mapper.TaskMapper;
import com.isa.kanban.web.rest.errors.BadRequestAlertException;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TaskMoveServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private BoardColumnRepository boardColumnRepository;

    @Mock
    private BoardRepository boardRepository;

    @Mock
    private TaskMapper taskMapper;

    @InjectMocks
    private TaskMoveService taskMoveService;

    private Board board;
    private BoardColumn todo;
    private BoardColumn doing;

    @BeforeEach
    void setUp() {
        board = new Board().id(1L).name("Tablero");
        todo = column(10L, "Por hacer", null, board);
        doing = column(20L, "En curso", 2, board);
    }

    @Test
    void moverTarea_columnaConWipLleno_lanzaExcepcion() {
        Task moving = task(1L, 0, todo);
        givenColumn(doing);
        givenTask(moving);
        givenTasks(todo, moving);
        givenTasks(doing, task(2L, 0, doing), task(3L, 1, doing));

        assertThatThrownBy(() -> taskMoveService.move(1L, 20L, 0))
            .isInstanceOf(BadRequestAlertException.class)
            .hasMessageContaining("La columna En curso alcanzó su límite WIP (2)");

        verify(taskRepository, never()).save(any());
        verify(taskRepository, never()).saveAll(anyIterable());
        assertThat(moving.getColumn()).isEqualTo(todo);
    }

    @Test
    void moverTarea_reordenaPosiciones() {
        Task moving = task(1L, 0, todo);
        Task second = task(2L, 1, todo);
        Task third = task(3L, 2, todo);
        Task first = task(4L, 0, doing);
        givenColumn(doing);
        givenTask(moving);
        givenTasks(todo, moving, second, third);
        givenTasks(doing, first);

        taskMoveService.move(1L, 20L, 1);

        assertThat(moving.getColumn()).isEqualTo(doing);
        assertThat(List.of(first, moving)).extracting(Task::getPosition).containsExactly(0, 1);
        assertThat(List.of(second, third)).extracting(Task::getPosition).containsExactly(0, 1);
    }

    @Test
    void moverTarea_dentroDeLaMismaColumnaLlena_noCuentaParaElWip() {
        Task first = task(1L, 0, doing);
        Task second = task(2L, 1, doing);
        givenColumn(doing);
        givenTask(first);
        givenTasks(doing, first, second);

        // Una posición más allá del final deja la tarea última
        taskMoveService.move(1L, 20L, 99);

        assertThat(List.of(second, first)).extracting(Task::getPosition).containsExactly(0, 1);
    }

    @Test
    void moverTarea_aColumnaDeOtroTablero_lanzaExcepcion() {
        BoardColumn foreign = column(30L, "Ajena", null, new Board().id(2L).name("Otro"));
        givenColumn(foreign);
        givenTask(task(1L, 0, todo));

        assertThatThrownBy(() -> taskMoveService.move(1L, 30L, 0))
            .isInstanceOf(BadRequestAlertException.class)
            .hasMessageContaining("otro tablero");

        verify(taskRepository, never()).saveAll(anyIterable());
    }

    @Test
    void taskOverdue_segunFechaYColumna() {
        Clock clock = Clock.fixed(Instant.parse("2026-12-12T12:00:00Z"), ZoneOffset.UTC);
        TaskOverdue taskOverdue = new TaskOverdue(boardColumnRepository, clock);
        LocalDate today = LocalDate.now(clock);
        when(boardColumnRepository.isLastColumn(10L)).thenReturn(false);
        when(boardColumnRepository.isLastColumn(20L)).thenReturn(true);

        assertThat(taskOverdue.isOverdue(task(1L, 0, todo).dueDate(today.minusDays(1)))).isTrue();
        assertThat(taskOverdue.isOverdue(task(2L, 0, doing).dueDate(today.minusDays(1)))).isFalse();
        assertThat(taskOverdue.isOverdue(task(3L, 0, todo).dueDate(today))).isFalse();
        assertThat(taskOverdue.isOverdue(task(4L, 0, todo))).isFalse();
    }

    private static BoardColumn column(Long id, String name, Integer wipLimit, Board board) {
        return new BoardColumn().id(id).name(name).wipLimit(wipLimit).board(board);
    }

    private static Task task(Long id, int position, BoardColumn column) {
        return new Task().id(id).title("Tarea " + id).position(position).column(column);
    }

    private void givenColumn(BoardColumn column) {
        when(boardColumnRepository.findById(column.getId())).thenReturn(Optional.of(column));
    }

    private void givenTask(Task task) {
        when(taskRepository.findById(task.getId())).thenReturn(Optional.of(task));
    }

    private void givenTasks(BoardColumn column, Task... tasks) {
        when(taskRepository.findByColumnIdOrderByPositionAscIdAsc(column.getId())).thenReturn(List.of(tasks));
    }
}
