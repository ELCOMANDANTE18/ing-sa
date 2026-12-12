package com.isa.kanban.service.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Cuerpo de {@code PUT /api/tasks/{id}/move}: columna de destino y posición dentro de ella (desde 0). */
public record TaskMoveDTO(@NotNull Long columnId, @NotNull @Min(0) Integer position) {}
