package com.isa.kanban.web.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.isa.kanban.IntegrationTest;
import com.isa.kanban.domain.Board;
import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.domain.Task;
import com.isa.kanban.domain.enumeration.Priority;
import jakarta.persistence.EntityManager;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

/** Integración de {@code PUT /api/tasks/{id}/move} contra la base de datos de test. */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
@Transactional
class TaskMoveResourceIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EntityManager em;

    private BoardColumn todo;
    private BoardColumn doing;
    private BoardColumn done;

    @BeforeEach
    void setUp() {
        Board board = new Board().name("Tablero IT");
        em.persist(board);
        todo = column(board, "Por hacer", 0, null);
        doing = column(board, "En curso", 1, 1);
        done = column(board, "Hecho", 2, null);
    }

    @Test
    void mueveLaTareaYReordenaElOrigen() throws Exception {
        Task first = task(todo, 0);
        Task second = task(todo, 1);

        move(first, doing, 0).andExpect(status().isOk()).andExpect(jsonPath("$.column.id").value(doing.getId()));

        assertThat(second.getPosition()).isZero();
    }

    @Test
    void conElWipLlenoResponde400ConElMensaje() throws Exception {
        task(doing, 0);
        Task waiting = task(todo, 0);

        move(waiting, doing, 0)
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.detail").value("La columna En curso alcanzó su límite WIP (1)"))
            .andExpect(jsonPath("$.message").value("error.wiplimit"));
    }

    @Test
    void sinColumnaDeDestinoResponde400() throws Exception {
        Task any = task(todo, 0);

        mockMvc
            .perform(put("/api/tasks/{id}/move", any.getId()).contentType(MediaType.APPLICATION_JSON).content("{\"position\":0}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void overdueDependeDeLaColumna() throws Exception {
        Task late = task(todo, 0).dueDate(LocalDate.now().minusDays(1));
        Task finished = task(done, 0).dueDate(LocalDate.now().minusDays(1));
        em.flush();

        mockMvc.perform(get("/api/tasks/{id}", late.getId())).andExpect(jsonPath("$.overdue").value(true));
        mockMvc.perform(get("/api/tasks/{id}", finished.getId())).andExpect(jsonPath("$.overdue").value(false));
    }

    private ResultActions move(Task task, BoardColumn target, int position) throws Exception {
        em.flush();
        String body = "{\"columnId\":" + target.getId() + ",\"position\":" + position + "}";
        return mockMvc.perform(put("/api/tasks/{id}/move", task.getId()).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private BoardColumn column(Board board, String name, int position, Integer wipLimit) {
        BoardColumn column = new BoardColumn().name(name).position(position).wipLimit(wipLimit).board(board);
        em.persist(column);
        return column;
    }

    private Task task(BoardColumn column, int position) {
        Task task = new Task().title("Tarea").priority(Priority.MEDIUM).position(position).column(column);
        em.persist(task);
        return task;
    }
}
