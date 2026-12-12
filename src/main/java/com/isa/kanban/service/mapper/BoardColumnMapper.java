package com.isa.kanban.service.mapper;

import com.isa.kanban.domain.Board;
import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.service.dto.BoardColumnDTO;
import com.isa.kanban.service.dto.BoardDTO;
import org.mapstruct.*;

/**
 * Mapper for the entity {@link BoardColumn} and its DTO {@link BoardColumnDTO}.
 */
@Mapper(componentModel = "spring")
public interface BoardColumnMapper extends EntityMapper<BoardColumnDTO, BoardColumn> {
    @Mapping(target = "board", source = "board", qualifiedByName = "boardName")
    BoardColumnDTO toDto(BoardColumn s);

    @Named("boardName")
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "id", source = "id")
    @Mapping(target = "name", source = "name")
    BoardDTO toDtoBoardName(Board board);
}
