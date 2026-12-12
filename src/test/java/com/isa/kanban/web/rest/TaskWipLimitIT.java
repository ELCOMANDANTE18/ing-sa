package com.isa.kanban.web.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.isa.kanban.IntegrationTest;
import com.isa.kanban.domain.Board;
import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.domain.Task;
import com.isa.kanban.domain.enumeration.Priority;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

/** RN-2 en el CRUD de tareas: crear y editar respetan el límite WIP igual que mover. */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
@Transactional
class TaskWipLimitIT {

    private static final String WIP_MESSAGE = "La columna En curso alcanzó su límite WIP (1)";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EntityManager em;

    private BoardColumn todo;
    private BoardColumn full;
    private BoardColumn done;
    private Task inFull;
    private Task waiting;

    @BeforeEach
    void setUp() {
        Board board = new Board().name("Tablero WIP");
        em.persist(board);
        todo = column(board, "Por hacer", 0, null);
        full = column(board, "En curso", 1, 1);
        done = column(board, "Hecho", 2, null);
        inFull = task(full);
        waiting = task(todo);
        em.flush();
    }

    @Test
    void crearEnColumnaLlenaResponde400() throws Exception {
        send(post("/api/tasks"), body(null, full)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.detail").value(WIP_MESSAGE));
    }

    @Test
    void editarHaciaColumnaLlenaResponde400() throws Exception {
        send(put("/api/tasks/{id}", waiting.getId()), body(waiting.getId(), full))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.detail").value(WIP_MESSAGE));
    }

    @Test
    void modificarParcialmenteHaciaColumnaLlenaResponde400() throws Exception {
        send(patch("/api/tasks/{id}", waiting.getId()), body(waiting.getId(), full))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.detail").value(WIP_MESSAGE));
    }

    @Test
    void editarSinCambiarDeColumnaLlenaEstaPermitido() throws Exception {
        send(put("/api/tasks/{id}", inFull.getId()), body(inFull.getId(), full)).andExpect(status().isOk());
    }

    @Test
    void modificarParcialmenteCambiaDeColumna() throws Exception {
        send(patch("/api/tasks/{id}", waiting.getId()), body(waiting.getId(), done))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.column.name").value("Hecho"));
        em.flush();

        assertThat(waiting.getColumn()).isEqualTo(done);
        assertThat(em.find(BoardColumn.class, todo.getId()).getName()).isEqualTo("Por hacer");
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String body) throws Exception {
        return mockMvc.perform(request.contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private static String body(Long id, BoardColumn column) {
        return "{\"id\":" + id + ",\"title\":\"Tarea\",\"priority\":\"LOW\",\"position\":0,\"column\":{\"id\":" + column.getId() + "}}";
    }

    private BoardColumn column(Board board, String name, int position, Integer wipLimit) {
        BoardColumn column = new BoardColumn().name(name).position(position).wipLimit(wipLimit).board(board);
        em.persist(column);
        return column;
    }

    private Task task(BoardColumn column) {
        Task task = new Task().title("Tarea").priority(Priority.MEDIUM).position(0).column(column);
        em.persist(task);
        return task;
    }
}
