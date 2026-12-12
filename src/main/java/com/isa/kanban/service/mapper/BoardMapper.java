package com.isa.kanban.service.mapper;

import com.isa.kanban.domain.Board;
import com.isa.kanban.domain.User;
import com.isa.kanban.service.dto.BoardDTO;
import com.isa.kanban.service.dto.UserDTO;
import org.mapstruct.*;

/**
 * Mapper for the entity {@link Board} and its DTO {@link BoardDTO}.
 */
@Mapper(componentModel = "spring")
public interface BoardMapper extends EntityMapper<BoardDTO, Board> {
    @Mapping(target = "owner", source = "owner", qualifiedByName = "userLogin")
    BoardDTO toDto(Board s);

    @Named("userLogin")
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "id", source = "id")
    @Mapping(target = "login", source = "login")
    UserDTO toDtoUserLogin(User user);
}
