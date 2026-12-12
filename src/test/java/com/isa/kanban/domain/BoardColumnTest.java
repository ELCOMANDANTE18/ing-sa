package com.isa.kanban.domain;

import static com.isa.kanban.domain.BoardColumnTestSamples.*;
import static com.isa.kanban.domain.BoardTestSamples.*;
import static com.isa.kanban.domain.TaskTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.isa.kanban.web.rest.TestUtil;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

class BoardColumnTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(BoardColumn.class);
        BoardColumn boardColumn1 = getBoardColumnSample1();
        BoardColumn boardColumn2 = new BoardColumn();
        assertThat(boardColumn1).isNotEqualTo(boardColumn2);

        boardColumn2.setId(boardColumn1.getId());
        assertThat(boardColumn1).isEqualTo(boardColumn2);

        boardColumn2 = getBoardColumnSample2();
        assertThat(boardColumn1).isNotEqualTo(boardColumn2);
    }

    @Test
    void taskTest() {
        BoardColumn boardColumn = getBoardColumnRandomSampleGenerator();
        Task taskBack = getTaskRandomSampleGenerator();

        boardColumn.addTask(taskBack);
        assertThat(boardColumn.getTasks()).containsOnly(taskBack);
        assertThat(taskBack.getColumn()).isEqualTo(boardColumn);

        boardColumn.removeTask(taskBack);
        assertThat(boardColumn.getTasks()).doesNotContain(taskBack);
        assertThat(taskBack.getColumn()).isNull();

        boardColumn.tasks(new HashSet<>(Set.of(taskBack)));
        assertThat(boardColumn.getTasks()).containsOnly(taskBack);
        assertThat(taskBack.getColumn()).isEqualTo(boardColumn);

        boardColumn.setTasks(new HashSet<>());
        assertThat(boardColumn.getTasks()).doesNotContain(taskBack);
        assertThat(taskBack.getColumn()).isNull();
    }

    @Test
    void boardTest() {
        BoardColumn boardColumn = getBoardColumnRandomSampleGenerator();
        Board boardBack = getBoardRandomSampleGenerator();

        boardColumn.setBoard(boardBack);
        assertThat(boardColumn.getBoard()).isEqualTo(boardBack);

        boardColumn.board(null);
        assertThat(boardColumn.getBoard()).isNull();
    }
}
