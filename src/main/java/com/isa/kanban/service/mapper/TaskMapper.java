package com.isa.kanban.service.mapper;

import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.domain.Tag;
import com.isa.kanban.domain.Task;
import com.isa.kanban.domain.User;
import com.isa.kanban.service.TaskOverdue;
import com.isa.kanban.service.dto.BoardColumnDTO;
import com.isa.kanban.service.dto.TagDTO;
import com.isa.kanban.service.dto.TaskDTO;
import com.isa.kanban.service.dto.UserDTO;
import java.util.Set;
import java.util.stream.Collectors;
import org.mapstruct.*;

/**
 * Mapper for the entity {@link Task} and its DTO {@link TaskDTO}.
 */
@Mapper(componentModel = "spring", uses = TaskOverdue.class)
public interface TaskMapper extends EntityMapper<TaskDTO, Task> {
    @Mapping(target = "assignee", source = "assignee", qualifiedByName = "userLogin")
    @Mapping(target = "tags", source = "tags", qualifiedByName = "tagNameSet")
    @Mapping(target = "column", source = "column", qualifiedByName = "boardColumnName")
    @Mapping(target = "overdue", source = "s", qualifiedByName = "overdue")
    TaskDTO toDto(Task s);

    @Mapping(target = "removeTag", ignore = true)
    Task toEntity(TaskDTO taskDTO);

    @Named("userLogin")
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "id", source = "id")
    @Mapping(target = "login", source = "login")
    UserDTO toDtoUserLogin(User user);

    @Named("tagName")
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "id", source = "id")
    @Mapping(target = "name", source = "name")
    TagDTO toDtoTagName(Tag tag);

    @Named("tagNameSet")
    default Set<TagDTO> toDtoTagNameSet(Set<Tag> tag) {
        return tag.stream().map(this::toDtoTagName).collect(Collectors.toSet());
    }

    @Named("boardColumnName")
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "id", source = "id")
    @Mapping(target = "name", source = "name")
    BoardColumnDTO toDtoBoardColumnName(BoardColumn boardColumn);
}
