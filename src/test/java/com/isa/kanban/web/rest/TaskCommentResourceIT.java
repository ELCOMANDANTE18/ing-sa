package com.isa.kanban.web.rest;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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
import org.springframework.transaction.annotation.Transactional;

@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser(username = "admin")
@Transactional
class TaskCommentResourceIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EntityManager em;

    private Task task;

    @BeforeEach
    void setUp() {
        Board board = new Board().name("Tablero comentarios");
        em.persist(board);
        BoardColumn column = new BoardColumn().name("Por hacer").position(0).board(board);
        em.persist(column);
        task = new Task().title("Tarea").priority(Priority.LOW).position(0).column(column);
        em.persist(task);
        em.flush();
    }

    @Test
    void agregaElComentarioConElUsuarioAutenticadoYLoLista() throws Exception {
        add(task.getId(), "{\"content\":\"Primero\",\"author\":{\"login\":\"otro\"}}")
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.author.login").value("admin"))
            .andExpect(jsonPath("$.createdAt").isNotEmpty());

        mockMvc
            .perform(get("/api/tasks/{id}/comments", task.getId()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].content").value("Primero"));
    }

    @Test
    void unComentarioVacioResponde400() throws Exception {
        add(task.getId(), "{\"content\":\"  \"}").andExpect(status().isBadRequest());
    }

    @Test
    void unaTareaInexistenteResponde400() throws Exception {
        add(Long.MAX_VALUE, "{\"content\":\"Hola\"}").andExpect(status().isBadRequest());
    }

    private ResultActions add(Long taskId, String body) throws Exception {
        return mockMvc.perform(post("/api/tasks/{id}/comments", taskId).contentType(MediaType.APPLICATION_JSON).content(body));
    }
}
