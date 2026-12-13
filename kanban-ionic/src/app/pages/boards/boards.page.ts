import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AuthService } from '../../core/auth.service';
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

  readonly boards = signal<Board[] | null>(null);

  ionViewWillEnter(): void {
    this.api
      .boards()
      .subscribe({ next: (boards) => this.boards.set(boards), error: (error) => this.notify.error(error) });
  }

  logout(): void {
    this.auth.logout();
    this.boards.set(null);
    void this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
