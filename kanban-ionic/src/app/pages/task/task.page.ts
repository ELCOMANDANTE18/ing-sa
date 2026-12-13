import { DatePipe } from '@angular/common';
import { Component, inject, input, numberAttribute, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import type { ViewWillEnter } from '@ionic/angular';
import {
  ActionSheetController,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { switchMap } from 'rxjs';

import { Connection } from '../../core/connection.service';
import { KanbanApi } from '../../core/kanban-api.service';
import type { BoardColumn, Priority, Task, TaskComment } from '../../core/models';
import { PRIORITIES } from '../../core/models';
import { Notify } from '../../core/notify.service';
import { OfflineBannerComponent } from '../../core/offline-banner.component';

@Component({
  selector: 'app-task',
  templateUrl: './task.page.html',
  imports: [
    OfflineBannerComponent,
    DatePipe,
    FormsModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonBadge,
  ],
})
export class TaskPage implements ViewWillEnter {
  readonly connection = inject(Connection);
  readonly taskId = input.required({ transform: numberAttribute });

  private readonly api = inject(KanbanApi);
  private readonly notify = inject(Notify);
  private readonly actionSheets = inject(ActionSheetController);

  readonly priorities = Object.entries(PRIORITIES) as [Priority, { label: string }][];
  readonly task = signal<Task | null>(null);
  readonly boardId = signal<number | null>(null);
  readonly columns = signal<BoardColumn[]>([]);
  readonly comments = signal<TaskComment[]>([]);
  readonly newComment = signal('');

  readonly form = inject(FormBuilder).group({
    title: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(120)]],
    description: [''],
    priority: [null as Priority | null, Validators.required],
    dueDate: [''],
  });

  ionViewWillEnter(): void {
    this.load();
  }

  save(): void {
    const task = this.task();
    const { title, description, priority, dueDate } = this.form.getRawValue();
    if (!this.connection.online() || !task || this.form.invalid || !title || !priority) {
      return;
    }
    this.api
      .updateTask({
        ...task,
        title: title.trim(),
        description: description || null,
        priority,
        dueDate: dueDate || null,
      })
      .subscribe({
        next: () => {
          void this.notify.success('Cambios guardados');
          this.load();
        },
        error: (error) => this.notify.error(error),
      });
  }

  /** "Mover a…": ofrece las otras columnas del tablero y usa PUT /api/tasks/{id}/move. */
  async chooseColumn(): Promise<void> {
    const current = this.task()?.column.id;
    const sheet = await this.actionSheets.create({
      header: 'Mover a…',
      buttons: [
        ...this.columns()
          .filter((column) => column.id !== current)
          .map((column) => ({ text: column.name, handler: () => this.move(column.id) })),
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  addComment(): void {
    const content = this.newComment().trim();
    if (!content || !this.connection.online()) {
      return;
    }
    this.api.addComment(this.taskId(), content).subscribe({
      next: (comment) => {
        this.comments.update((comments) => [...comments, comment]);
        this.newComment.set('');
      },
      error: (error) => this.notify.error(error),
    });
  }

  private move(columnId: number): void {
    // Una posición mayor que la cantidad de tareas la deja al final
    this.api.moveTask(this.taskId(), columnId, 100000).subscribe({
      next: (task) => {
        void this.notify.success(`Movida a ${task.column.name}`);
        this.load();
      },
      error: (error) => this.notify.error(error),
    });
  }

  private load(): void {
    this.api
      .task(this.taskId())
      .pipe(
        switchMap((task) => {
          this.task.set(task);
          this.form.reset({
            title: task.title,
            description: task.description ?? '',
            priority: task.priority,
            dueDate: task.dueDate ?? '',
          });
          return this.api.column(task.column.id);
        }),
        switchMap((column) => {
          this.boardId.set(column.board!.id);
          return this.api.columns(column.board!.id);
        }),
      )
      .subscribe({ next: (columns) => this.columns.set(columns), error: (error) => this.notify.error(error) });
    this.api
      .comments(this.taskId())
      .subscribe({ next: (comments) => this.comments.set(comments), error: (error) => this.notify.error(error) });
  }
}
