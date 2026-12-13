import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AuthService } from '../../core/auth.service';
import { Connection } from '../../core/connection.service';
import { errorMessage } from '../../core/errors';
import { OfflineBannerComponent } from '../../core/offline-banner.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  imports: [
    OfflineBannerComponent,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonInput,
    IonButton,
    IonText,
  ],
})
export class LoginPage {
  readonly connection = inject(Connection);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = inject(FormBuilder).nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });
  readonly error = signal('');

  login(): void {
    if (this.form.invalid || !this.connection.online()) {
      return;
    }
    const { username, password } = this.form.getRawValue();
    this.error.set('');
    this.auth.login(username, password).subscribe({
      next: () => {
        this.form.reset();
        void this.router.navigateByUrl('/boards', { replaceUrl: true });
      },
      error: (error) => this.error.set(error.status === 401 ? 'Usuario o contraseña incorrectos' : errorMessage(error)),
    });
  }
}
