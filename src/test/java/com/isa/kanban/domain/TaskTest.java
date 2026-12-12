package com.isa.kanban.domain;

import static com.isa.kanban.domain.BoardColumnTestSamples.*;
import static com.isa.kanban.domain.CommentTestSamples.*;
import static com.isa.kanban.domain.TagTestSamples.*;
import static com.isa.kanban.domain.TaskTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.isa.kanban.web.rest.TestUtil;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

class TaskTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Task.class);
        Task task1 = getTaskSample1();
        Task task2 = new Task();
        assertThat(task1).isNotEqualTo(task2);

        task2.setId(task1.getId());
        assertThat(task1).isEqualTo(task2);

        task2 = getTaskSample2();
        assertThat(task1).isNotEqualTo(task2);
    }

    @Test
    void commentTest() {
        Task task = getTaskRandomSampleGenerator();
        Comment commentBack = getCommentRandomSampleGenerator();

        task.addComment(commentBack);
        assertThat(task.getComments()).containsOnly(commentBack);
        assertThat(commentBack.getTask()).isEqualTo(task);

        task.removeComment(commentBack);
        assertThat(task.getComments()).doesNotContain(commentBack);
        assertThat(commentBack.getTask()).isNull();

        task.comments(new HashSet<>(Set.of(commentBack)));
        assertThat(task.getComments()).containsOnly(commentBack);
        assertThat(commentBack.getTask()).isEqualTo(task);

        task.setComments(new HashSet<>());
        assertThat(task.getComments()).doesNotContain(commentBack);
        assertThat(commentBack.getTask()).isNull();
    }

    @Test
    void tagTest() {
        Task task = getTaskRandomSampleGenerator();
        Tag tagBack = getTagRandomSampleGenerator();

        task.addTag(tagBack);
        assertThat(task.getTags()).containsOnly(tagBack);

        task.removeTag(tagBack);
        assertThat(task.getTags()).doesNotContain(tagBack);

        task.tags(new HashSet<>(Set.of(tagBack)));
        assertThat(task.getTags()).containsOnly(tagBack);

        task.setTags(new HashSet<>());
        assertThat(task.getTags()).doesNotContain(tagBack);
    }

    @Test
    void columnTest() {
        Task task = getTaskRandomSampleGenerator();
        BoardColumn boardColumnBack = getBoardColumnRandomSampleGenerator();

        task.setColumn(boardColumnBack);
        assertThat(task.getColumn()).isEqualTo(boardColumnBack);

        task.column(null);
        assertThat(task.getColumn()).isNull();
    }
}
