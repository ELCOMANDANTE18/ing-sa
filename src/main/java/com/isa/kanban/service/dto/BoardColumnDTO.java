package com.isa.kanban.service.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.Objects;

/**
 * A DTO for the {@link com.isa.kanban.domain.BoardColumn} entity.
 */
@Schema(description = "Columna de un tablero. \"Column\" es palabra reservada, por eso BoardColumn.")
@SuppressWarnings("common-java:DuplicatedBlocks")
public class BoardColumnDTO implements Serializable {

    private Long id;

    @NotNull
    @Size(max = 40)
    private String name;

    @NotNull
    @Min(value = 0)
    private Integer position;

    @Min(value = 1)
    private Integer wipLimit;

    @NotNull
    private BoardDTO board;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getPosition() {
        return position;
    }

    public void setPosition(Integer position) {
        this.position = position;
    }

    public Integer getWipLimit() {
        return wipLimit;
    }

    public void setWipLimit(Integer wipLimit) {
        this.wipLimit = wipLimit;
    }

    public BoardDTO getBoard() {
        return board;
    }

    public void setBoard(BoardDTO board) {
        this.board = board;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof BoardColumnDTO)) {
            return false;
        }

        BoardColumnDTO boardColumnDTO = (BoardColumnDTO) o;
        if (this.id == null) {
            return false;
        }
        return Objects.equals(this.id, boardColumnDTO.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(this.id);
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "BoardColumnDTO{" +
            "id=" + getId() +
            ", name='" + getName() + "'" +
            ", position=" + getPosition() +
            ", wipLimit=" + getWipLimit() +
            ", board=" + getBoard() +
            "}";
    }
}
