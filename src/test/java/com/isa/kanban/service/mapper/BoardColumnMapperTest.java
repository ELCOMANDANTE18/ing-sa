package com.isa.kanban.service.mapper;

import static com.isa.kanban.domain.BoardColumnAsserts.*;
import static com.isa.kanban.domain.BoardColumnTestSamples.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class BoardColumnMapperTest {

    private BoardColumnMapper boardColumnMapper;

    @BeforeEach
    void setUp() {
        boardColumnMapper = new BoardColumnMapperImpl();
    }

    @Test
    void shouldConvertToDtoAndBack() {
        var expected = getBoardColumnSample1();
        var actual = boardColumnMapper.toEntity(boardColumnMapper.toDto(expected));
        assertBoardColumnAllPropertiesEquals(expected, actual);
    }
}
