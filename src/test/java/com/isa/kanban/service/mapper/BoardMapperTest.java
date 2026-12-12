package com.isa.kanban.service.mapper;

import static com.isa.kanban.domain.BoardAsserts.*;
import static com.isa.kanban.domain.BoardTestSamples.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class BoardMapperTest {

    private BoardMapper boardMapper;

    @BeforeEach
    void setUp() {
        boardMapper = new BoardMapperImpl();
    }

    @Test
    void shouldConvertToDtoAndBack() {
        var expected = getBoardSample1();
        var actual = boardMapper.toEntity(boardMapper.toDto(expected));
        assertBoardAllPropertiesEquals(expected, actual);
    }
}
