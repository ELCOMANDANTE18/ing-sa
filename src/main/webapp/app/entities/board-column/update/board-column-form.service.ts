import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { IBoardColumn, NewBoardColumn } from '../board-column.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IBoardColumn for edit and NewBoardColumnFormGroupInput for create.
 */
type BoardColumnFormGroupInput = IBoardColumn | PartialWithRequiredKeyOf<NewBoardColumn>;

type BoardColumnFormDefaults = Pick<NewBoardColumn, 'id'>;

type BoardColumnFormGroupContent = {
  id: FormControl<IBoardColumn['id'] | NewBoardColumn['id']>;
  name: FormControl<IBoardColumn['name']>;
  position: FormControl<IBoardColumn['position']>;
  wipLimit: FormControl<IBoardColumn['wipLimit']>;
  board: FormControl<IBoardColumn['board']>;
};

export type BoardColumnFormGroup = FormGroup<BoardColumnFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class BoardColumnFormService {
  createBoardColumnFormGroup(boardColumn: BoardColumnFormGroupInput = { id: null }): BoardColumnFormGroup {
    const boardColumnRawValue = {
      ...this.getFormDefaults(),
      ...boardColumn,
    };
    return new FormGroup<BoardColumnFormGroupContent>({
      id: new FormControl(
        { value: boardColumnRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      name: new FormControl(boardColumnRawValue.name, {
        validators: [Validators.required, Validators.maxLength(40)],
      }),
      position: new FormControl(boardColumnRawValue.position, {
        validators: [Validators.required, Validators.min(0)],
      }),
      wipLimit: new FormControl(boardColumnRawValue.wipLimit, {
        validators: [Validators.min(1)],
      }),
      board: new FormControl(boardColumnRawValue.board, {
        validators: [Validators.required],
      }),
    });
  }

  getBoardColumn(form: BoardColumnFormGroup): IBoardColumn | NewBoardColumn {
    return form.getRawValue() as IBoardColumn | NewBoardColumn;
  }

  resetForm(form: BoardColumnFormGroup, boardColumn: BoardColumnFormGroupInput): void {
    const boardColumnRawValue = { ...this.getFormDefaults(), ...boardColumn };
    form.reset(
      {
        ...boardColumnRawValue,
        id: { value: boardColumnRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */,
    );
  }

  private getFormDefaults(): BoardColumnFormDefaults {
    return {
      id: null,
    };
  }
}
