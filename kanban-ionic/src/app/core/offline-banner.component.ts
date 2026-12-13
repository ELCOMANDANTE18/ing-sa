import { Component, inject } from '@angular/core';
import { IonNote, IonToolbar } from '@ionic/angular';

import { Connection } from './connection.service';

/** Aviso bajo la barra de título mientras no hay conexión. */
@Component({
  selector: 'app-offline-banner',
  template: `@if (!connection.online()) {
    <ion-toolbar color="warning" role="status" data-test="offline">
      <ion-note>
        <strong>Sin conexión — mostrando datos guardados</strong><br />
        Los cambios están deshabilitados
      </ion-note>
    </ion-toolbar>
  }`,
  styles: `
    ion-note {
      display: block;
      padding: 0 16px;
      text-align: center;
      color: inherit;
      font-size: 0.875rem;
    }
  `,
  imports: [IonToolbar, IonNote],
})
export class OfflineBannerComponent {
  readonly connection = inject(Connection);
}
