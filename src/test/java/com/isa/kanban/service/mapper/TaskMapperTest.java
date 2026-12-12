package com.isa.kanban.service.mapper;

import static com.isa.kanban.domain.TaskAsserts.*;
import static com.isa.kanban.domain.TaskTestSamples.*;
import static org.mockito.Mockito.mock;

import com.isa.kanban.service.TaskOverdue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class TaskMapperTest {

    private TaskMapper taskMapper;

    @BeforeEach
    void setUp() {
        taskMapper = new TaskMapperImpl();
        ReflectionTestUtils.setField(taskMapper, "taskOverdue", mock(TaskOverdue.class));
    }

    @Test
    void shouldConvertToDtoAndBack() {
        var expected = getTaskSample1();
        var actual = taskMapper.toEntity(taskMapper.toDto(expected));
        assertTaskAllPropertiesEquals(expected, actual);
    }
}
