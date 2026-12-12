import { Component, input } from '@angular/core';
import { RouterModule } from '@angular/router';

import SharedModule from 'app/shared/shared.module';
import { IBoardColumn } from '../board-column.model';

@Component({
  selector: 'jhi-board-column-detail',
  templateUrl: './board-column-detail.component.html',
  imports: [SharedModule, RouterModule],
})
export class BoardColumnDetailComponent {
  boardColumn = input<IBoardColumn | null>(null);

  previousState(): void {
    window.history.back();
  }
}
