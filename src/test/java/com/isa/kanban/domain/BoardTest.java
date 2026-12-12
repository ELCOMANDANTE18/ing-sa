package com.isa.kanban.domain;

import static com.isa.kanban.domain.BoardColumnTestSamples.*;
import static com.isa.kanban.domain.BoardTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.isa.kanban.web.rest.TestUtil;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

class BoardTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Board.class);
        Board board1 = getBoardSample1();
        Board board2 = new Board();
        assertThat(board1).isNotEqualTo(board2);

        board2.setId(board1.getId());
        assertThat(board1).isEqualTo(board2);

        board2 = getBoardSample2();
        assertThat(board1).isNotEqualTo(board2);
    }

    @Test
    void columnTest() {
        Board board = getBoardRandomSampleGenerator();
        BoardColumn boardColumnBack = getBoardColumnRandomSampleGenerator();

        board.addColumn(boardColumnBack);
        assertThat(board.getColumns()).containsOnly(boardColumnBack);
        assertThat(boardColumnBack.getBoard()).isEqualTo(board);

        board.removeColumn(boardColumnBack);
        assertThat(board.getColumns()).doesNotContain(boardColumnBack);
        assertThat(boardColumnBack.getBoard()).isNull();

        board.columns(new HashSet<>(Set.of(boardColumnBack)));
        assertThat(board.getColumns()).containsOnly(boardColumnBack);
        assertThat(boardColumnBack.getBoard()).isEqualTo(board);

        board.setColumns(new HashSet<>());
        assertThat(board.getColumns()).doesNotContain(boardColumnBack);
        assertThat(boardColumnBack.getBoard()).isNull();
    }
}
