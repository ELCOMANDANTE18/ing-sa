import { Component, inject, input, numberAttribute, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import type { ViewWillEnter } from '@ionic/angular';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { switchMap } from 'rxjs';

import { Connection } from '../../core/connection.service';
import { KanbanApi } from '../../core/kanban-api.service';
import type { BoardColumn, Priority } from '../../core/models';
import { PRIORITIES } from '../../core/models';
import { Notify } from '../../core/notify.service';
import { OfflineBannerComponent } from '../../core/offline-banner.component';

@Component({
  selector: 'app-new-task',
  templateUrl: './new-task.page.html',
  imports: [
    OfflineBannerComponent,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonList,
    IonItem,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonButton,
  ],
})
export class NewTaskPage implements ViewWillEnter {
  readonly connection = inject(Connection);
  readonly boardId = input.required({ transform: numberAttribute });

  private readonly api = inject(KanbanApi);
  private readonly notify = inject(Notify);
  private readonly nav = inject(NavController);

  readonly priorities = Object.entries(PRIORITIES) as [Priority, { label: string }][];
  readonly columns = signal<BoardColumn[]>([]);
  readonly saving = signal(false);
  readonly form = inject(FormBuilder).group({
    title: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(120)]],
    description: [''],
    priority: [null as Priority | null, Validators.required],
    columnId: [null as number | null, Validators.required],
    dueDate: [''],
  });

  ionViewWillEnter(): void {
    this.form.reset();
    this.api.columns(this.boardId()).subscribe({
      next: (columns) => {
        this.columns.set(columns);
        this.form.controls.columnId.setValue(columns[0]?.id ?? null);
      },
      error: (error) => this.notify.error(error),
    });
  }

  save(): void {
    const { title, description, priority, columnId, dueDate } = this.form.getRawValue();
    if (!this.connection.online() || this.form.invalid || !title || !priority || columnId === null) {
      return;
    }
    this.saving.set(true);
    // La tarea nueva va al final de su columna
    this.api
      .tasks(this.boardId())
      .pipe(
        switchMap((tasks) =>
          this.api.createTask({
            title: title.trim(),
            description: description || null,
            priority,
            dueDate: dueDate || null,
            position: tasks.filter((task) => task.column.id === columnId).length,
            createdAt: new Date().toISOString(),
            column: { id: columnId },
          }),
        ),
      )
      .subscribe({
        next: () => {
          this.saving.set(false);
          void this.notify.success('Tarea creada');
          void this.nav.navigateBack(['/boards', this.boardId()]);
        },
        error: (error) => {
          this.saving.set(false);
          void this.notify.error(error);
        },
      });
  }
}
