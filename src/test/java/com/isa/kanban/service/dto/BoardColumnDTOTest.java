package com.isa.kanban.service.dto;

import static org.assertj.core.api.Assertions.assertThat;

import com.isa.kanban.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class BoardColumnDTOTest {

    @Test
    void dtoEqualsVerifier() throws Exception {
        TestUtil.equalsVerifier(BoardColumnDTO.class);
        BoardColumnDTO boardColumnDTO1 = new BoardColumnDTO();
        boardColumnDTO1.setId(1L);
        BoardColumnDTO boardColumnDTO2 = new BoardColumnDTO();
        assertThat(boardColumnDTO1).isNotEqualTo(boardColumnDTO2);
        boardColumnDTO2.setId(boardColumnDTO1.getId());
        assertThat(boardColumnDTO1).isEqualTo(boardColumnDTO2);
        boardColumnDTO2.setId(2L);
        assertThat(boardColumnDTO1).isNotEqualTo(boardColumnDTO2);
        boardColumnDTO1.setId(null);
        assertThat(boardColumnDTO1).isNotEqualTo(boardColumnDTO2);
    }
}
