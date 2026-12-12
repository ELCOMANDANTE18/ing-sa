import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import SharedModule from 'app/shared/shared.module';
import { ITEM_DELETED_EVENT } from 'app/config/navigation.constants';
import { IBoardColumn } from '../board-column.model';
import { BoardColumnService } from '../service/board-column.service';

@Component({
  templateUrl: './board-column-delete-dialog.component.html',
  imports: [SharedModule, FormsModule],
})
export class BoardColumnDeleteDialogComponent {
  boardColumn?: IBoardColumn;

  protected boardColumnService = inject(BoardColumnService);
  protected activeModal = inject(NgbActiveModal);

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.boardColumnService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
