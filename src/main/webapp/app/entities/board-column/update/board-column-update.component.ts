import { Component, OnInit, inject } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';

import SharedModule from 'app/shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IBoard } from 'app/entities/board/board.model';
import { BoardService } from 'app/entities/board/service/board.service';
import { IBoardColumn } from '../board-column.model';
import { BoardColumnService } from '../service/board-column.service';
import { BoardColumnFormGroup, BoardColumnFormService } from './board-column-form.service';

@Component({
  selector: 'jhi-board-column-update',
  templateUrl: './board-column-update.component.html',
  imports: [SharedModule, FormsModule, ReactiveFormsModule],
})
export class BoardColumnUpdateComponent implements OnInit {
  isSaving = false;
  boardColumn: IBoardColumn | null = null;

  boardsSharedCollection: IBoard[] = [];

  protected boardColumnService = inject(BoardColumnService);
  protected boardColumnFormService = inject(BoardColumnFormService);
  protected boardService = inject(BoardService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: BoardColumnFormGroup = this.boardColumnFormService.createBoardColumnFormGroup();

  compareBoard = (o1: IBoard | null, o2: IBoard | null): boolean => this.boardService.compareBoard(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ boardColumn }) => {
      this.boardColumn = boardColumn;
      if (boardColumn) {
        this.updateForm(boardColumn);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    window.history.back();
  }

  save(): void {
    this.isSaving = true;
    const boardColumn = this.boardColumnFormService.getBoardColumn(this.editForm);
    if (boardColumn.id !== null) {
      this.subscribeToSaveResponse(this.boardColumnService.update(boardColumn));
    } else {
      this.subscribeToSaveResponse(this.boardColumnService.create(boardColumn));
    }
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<IBoardColumn>>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    // Api for inheritance.
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }

  protected updateForm(boardColumn: IBoardColumn): void {
    this.boardColumn = boardColumn;
    this.boardColumnFormService.resetForm(this.editForm, boardColumn);

    this.boardsSharedCollection = this.boardService.addBoardToCollectionIfMissing<IBoard>(this.boardsSharedCollection, boardColumn.board);
  }

  protected loadRelationshipsOptions(): void {
    this.boardService
      .query()
      .pipe(map((res: HttpResponse<IBoard[]>) => res.body ?? []))
      .pipe(map((boards: IBoard[]) => this.boardService.addBoardToCollectionIfMissing<IBoard>(boards, this.boardColumn?.board)))
      .subscribe((boards: IBoard[]) => (this.boardsSharedCollection = boards));
  }
}
