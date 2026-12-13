import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonCard,
  IonCardContent,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';
import { forkJoin } from 'rxjs';

import { Connection } from '../../core/connection.service';
import { KanbanApi } from '../../core/kanban-api.service';
import type { BoardColumn, Task } from '../../core/models';
import { PRIORITIES } from '../../core/models';
import { Notify } from '../../core/notify.service';
import { OfflineBannerComponent } from '../../core/offline-banner.component';

@Component({
  selector: 'app-board',
  templateUrl: './board.page.html',
  styleUrls: ['./board.page.scss'],
  imports: [
    OfflineBannerComponent,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonCard,
    IonCardContent,
    IonChip,
    IonBadge,
    IonFab,
    IonFabButton,
    IonIcon,
  ],
})
export class BoardPage implements ViewWillEnter {
  readonly connection = inject(Connection);
  readonly boardId = input.required({ transform: numberAttribute });

  private readonly api = inject(KanbanApi);
  private readonly notify = inject(Notify);

  readonly priorities = PRIORITIES;
  readonly name = signal('');
  private readonly columns = signal<BoardColumn[]>([]);
  private readonly tasks = signal<Task[]>([]);
  readonly lanes = computed(() =>
    this.columns().map((column) => {
      const tasks = this.tasks()
        .filter((task) => task.column.id === column.id)
        .sort((a, b) => a.position - b.position);
      return { column, tasks, full: !!column.wipLimit && tasks.length >= column.wipLimit };
    }),
  );

  constructor() {
    addIcons({ add });
  }

  ionViewWillEnter(): void {
    const id = this.boardId();
    forkJoin({ board: this.api.board(id), columns: this.api.columns(id), tasks: this.api.tasks(id) }).subscribe({
      next: ({ board, columns, tasks }) => {
        this.name.set(board.name);
        this.columns.set(columns);
        this.tasks.set(tasks);
      },
      error: (error) => this.notify.error(error),
    });
  }
}
