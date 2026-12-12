package com.isa.kanban.service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Cuerpo de {@code POST /api/tasks/{id}/comments}: el autor y la fecha los pone el servidor. */
public record NewCommentDTO(@NotBlank @Size(max = 2000) String content) {}
