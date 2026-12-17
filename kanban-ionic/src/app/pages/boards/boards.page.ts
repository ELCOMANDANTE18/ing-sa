import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';

import { AuthService } from '../../core/auth.service';
import { Connection } from '../../core/connection.service';
import { KanbanApi } from '../../core/kanban-api.service';
import type { Board } from '../../core/models';
import { Notify } from '../../core/notify.service';
import { OfflineBannerComponent } from '../../core/offline-banner.component';

@Component({
  selector: 'app-boards',
  templateUrl: './boards.page.html',
  imports: [
    OfflineBannerComponent,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonFab,
    IonFabButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
  ],
})
export class BoardsPage implements ViewWillEnter {
  private readonly api = inject(KanbanApi);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(Notify);
  private readonly alerts = inject(AlertController);

  readonly connection = inject(Connection);
  readonly boards = signal<Board[] | null>(null);

  constructor() {
    addIcons({ add });
  }

  ionViewWillEnter(): void {
    this.load();
  }

  async newBoard(): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Nuevo tablero',
      inputs: [
        { name: 'name', type: 'text', placeholder: 'Nombre (mínimo 3 letras)', attributes: { maxlength: 80 } },
        { name: 'description', type: 'textarea', placeholder: 'Descripción (opcional)' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Crear',
          handler: (value: { name: string; description: string }) => {
            const name = value.name.trim();
            if (name.length < 3) {
              void this.notify.warning('El nombre necesita al menos 3 letras');
              return false; // deja el diálogo abierto
            }
            this.createBoard(name, value.description.trim());
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  logout(): void {
    this.auth.logout();
    this.boards.set(null);
    void this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  private createBoard(name: string, description: string): void {
    this.api.createBoard({ name, description: description || null, createdAt: new Date().toISOString() }).subscribe({
      next: (board) => {
        void this.notify.success('Tablero creado');
        void this.router.navigate(['/boards', board.id]);
      },
      error: (error) => this.notify.error(error),
    });
  }

  private load(): void {
    this.api
      .boards()
      .subscribe({ next: (boards) => this.boards.set(boards), error: (error) => this.notify.error(error) });
  }
}
