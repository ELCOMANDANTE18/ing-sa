import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

import { errorMessage } from './errors';

@Injectable({ providedIn: 'root' })
export class Notify {
  private readonly toasts = inject(ToastController);
  private current?: HTMLIonToastElement;

  async success(message: string): Promise<void> {
    await this.show(message, 'success', 2000);
  }

  /** Aviso de validación del formulario, con el texto ya armado. */
  async warning(message: string): Promise<void> {
    await this.show(message, 'warning', 3000);
  }

  async error(error: unknown): Promise<void> {
    await this.show(errorMessage(error), 'danger', 4000);
  }

  private async show(message: string, color: string, duration: number): Promise<void> {
    // Un solo aviso a la vez: dos superpuestos no se pueden leer
    await this.current?.dismiss();
    this.current = await this.toasts.create({ message, color, duration, position: 'bottom' });
    await this.current.present();
  }
}
