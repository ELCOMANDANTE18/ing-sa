package com.isa.kanban.web.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.isa.kanban.IntegrationTest;
import com.isa.kanban.domain.Board;
import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.domain.Comment;
import com.isa.kanban.domain.Tag;
import com.isa.kanban.domain.Task;
import com.isa.kanban.domain.User;
import com.isa.kanban.domain.enumeration.Priority;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

/** Un PATCH que cambia una relación debe apuntar a la otra fila, no cambiarle el id a la actual. */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
@Transactional
class PatchRelationshipIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EntityManager em;

    private User first;
    private User second;
    private Board board;
    private BoardColumn column;
    private Task task;

    @BeforeEach
    void setUp() {
        first = user("primero");
        second = user("segundo");
        board = board("Tablero", first);
        column = new BoardColumn().name("Por hacer").position(0).board(board);
        em.persist(column);
        task = task("Tarea", 0);
        task.setAssignee(first);
        em.persist(task);
        flushAndClear();
    }

    @Test
    void cambiaElAsignado() throws Exception {
        merge("/api/tasks/{id}", task.getId(), "\"assignee\":{\"id\":" + second.getId() + "}")
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.assignee.login").value("segundo"));
        flushAndClear();

        assertThat(em.find(Task.class, task.getId()).getAssignee().getLogin()).isEqualTo("segundo");
        assertThat(em.find(User.class, first.getId()).getLogin()).isEqualTo("primero");
    }

    @Test
    void asignaUnaTareaSinAsignado() throws Exception {
        Task unassigned = task("Libre", 1);
        em.persist(unassigned);
        flushAndClear();

        merge("/api/tasks/{id}", unassigned.getId(), "\"assignee\":{\"id\":" + second.getId() + "}")
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.assignee.login").value("segundo"));
        flushAndClear();

        assertThat(em.find(Task.class, unassigned.getId()).getAssignee().getId()).isEqualTo(second.getId());
    }

    @Test
    void sinAsignadoEnElPedidoLoConserva() throws Exception {
        merge("/api/tasks/{id}", task.getId(), "\"title\":\"Otro título\"").andExpect(status().isOk());
        flushAndClear();

        assertThat(em.find(Task.class, task.getId()).getAssignee().getId()).isEqualTo(first.getId());
    }

    @Test
    void cambiaLasEtiquetas() throws Exception {
        Tag old = new Tag().name("vieja");
        Tag fresh = new Tag().name("nueva");
        em.persist(old);
        em.persist(fresh);
        em.find(Task.class, task.getId()).addTag(old);
        flushAndClear();

        merge("/api/tasks/{id}", task.getId(), "\"tags\":[{\"id\":" + fresh.getId() + "}]").andExpect(status().isOk());
        flushAndClear();

        assertThat(em.find(Task.class, task.getId()).getTags()).extracting(Tag::getName).containsExactly("nueva");
    }

    @Test
    void cambiaElDuenoDelTablero() throws Exception {
        merge("/api/boards/{id}", board.getId(), "\"owner\":{\"id\":" + second.getId() + "}").andExpect(status().isOk());
        flushAndClear();

        assertThat(em.find(Board.class, board.getId()).getOwner().getLogin()).isEqualTo("segundo");
    }

    @Test
    void cambiaElTableroDeUnaColumna() throws Exception {
        Board other = board("Otro", first);
        flushAndClear();

        merge("/api/board-columns/{id}", column.getId(), "\"board\":{\"id\":" + other.getId() + "}").andExpect(status().isOk());
        flushAndClear();

        assertThat(em.find(BoardColumn.class, column.getId()).getBoard().getId()).isEqualTo(other.getId());
    }

    @Test
    void cambiaLaTareaYElAutorDeUnComentario() throws Exception {
        Comment comment = new Comment().content("hola").createdAt(Instant.now()).task(em.find(Task.class, task.getId()));
        comment.setAuthor(em.find(User.class, first.getId()));
        em.persist(comment);
        Task other = task("Otra", 1);
        em.persist(other);
        flushAndClear();

        merge(
            "/api/comments/{id}",
            comment.getId(),
            "\"task\":{\"id\":" + other.getId() + "},\"author\":{\"id\":" + second.getId() + "}"
        ).andExpect(status().isOk());
        flushAndClear();

        Comment saved = em.find(Comment.class, comment.getId());
        assertThat(saved.getTask().getId()).isEqualTo(other.getId());
        assertThat(saved.getAuthor().getLogin()).isEqualTo("segundo");
    }

    private ResultActions merge(String url, Long id, String fields) throws Exception {
        return mockMvc.perform(patch(url, id).contentType("application/merge-patch+json").content("{\"id\":" + id + "," + fields + "}"));
    }

    private void flushAndClear() {
        em.flush();
        em.clear();
    }

    private User user(String login) {
        User user = new User();
        user.setLogin(login);
        user.setPassword("x".repeat(60));
        user.setActivated(true);
        em.persist(user);
        return user;
    }

    private Board board(String name, User owner) {
        Board entity = new Board().name(name);
        entity.setOwner(em.contains(owner) ? owner : em.find(User.class, owner.getId()));
        em.persist(entity);
        return entity;
    }

    private Task task(String title, int position) {
        return new Task().title(title).priority(Priority.LOW).position(position).column(em.getReference(BoardColumn.class, column.getId()));
    }
}
