import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
import {
  AlertController,
  IonBackButton,
  IonBadge,
  IonButton,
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
    IonButton,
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
  private readonly alerts = inject(AlertController);

  readonly priorities = PRIORITIES;
  readonly name = signal('');
  readonly columns = signal<BoardColumn[]>([]);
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
    this.load();
  }

  async newColumn(): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Nueva columna',
      inputs: [
        { name: 'name', type: 'text', placeholder: 'Nombre', attributes: { maxlength: 40 } },
        { name: 'wipLimit', type: 'number', placeholder: 'Límite WIP (opcional)', min: 1 },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Crear',
          handler: (value: { name: string; wipLimit: string }) => {
            const name = value.name.trim();
            const wipLimit = value.wipLimit ? Number(value.wipLimit) : null;
            if (!name) {
              void this.notify.warning('Escribí un nombre para la columna');
              return false; // deja el diálogo abierto
            }
            if (wipLimit !== null && (!Number.isInteger(wipLimit) || wipLimit < 1)) {
              void this.notify.warning('El límite WIP debe ser un entero de 1 o más');
              return false;
            }
            this.createColumn(name, wipLimit);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  private createColumn(name: string, wipLimit: number | null): void {
    // La columna nueva va al final del tablero
    this.api
      .createColumn({ name, wipLimit, position: this.columns().length, board: { id: this.boardId() } })
      .subscribe({
        next: () => {
          void this.notify.success('Columna creada');
          this.load();
        },
        error: (error) => this.notify.error(error),
      });
  }

  private load(): void {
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
