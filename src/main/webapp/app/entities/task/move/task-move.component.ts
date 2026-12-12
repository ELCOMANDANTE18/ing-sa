import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import SharedModule from 'app/shared/shared.module';
import { IBoardColumn } from 'app/entities/board-column/board-column.model';
import { BoardColumnService } from 'app/entities/board-column/service/board-column.service';
import { TaskService } from '../service/task.service';
import { ITask } from '../task.model';

/** RN-1: mueve la tarea a otra columna de su tablero. Los errores (RN-2) los muestra jhi-alert-error. */
@Component({
  selector: 'jhi-task-move',
  templateUrl: './task-move.component.html',
  imports: [FormsModule, SharedModule],
})
export default class TaskMoveComponent implements OnInit {
  task = input.required<ITask>();
  moved = output<ITask>();

  columns = signal<IBoardColumn[]>([]);
  destinations = computed(() => {
    const current = this.columns().find(column => column.id === this.task().column?.id);
    return this.columns()
      .filter(column => column.board?.id === current?.board?.id && column.id !== current?.id)
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  });
  selected: number | null = null;

  private readonly boardColumnService = inject(BoardColumnService);
  private readonly taskService = inject(TaskService);

  ngOnInit(): void {
    this.boardColumnService.query().subscribe(response => this.columns.set(response.body ?? []));
  }

  move(): void {
    if (this.selected === null) {
      return;
    }
    // Queda primera en la columna de destino
    this.taskService.move(this.task().id, this.selected, 0).subscribe({
      next: response => {
        this.selected = null;
        this.moved.emit(response.body!);
      },
      // El interceptor de errores ya publica la alerta
      error: () => (this.selected = null),
    });
  }
}
