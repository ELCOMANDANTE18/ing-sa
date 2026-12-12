import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';
import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { IBoard, NewBoard } from '../board.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IBoard for edit and NewBoardFormGroupInput for create.
 */
type BoardFormGroupInput = IBoard | PartialWithRequiredKeyOf<NewBoard>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends IBoard | NewBoard> = Omit<T, 'createdAt'> & {
  createdAt?: string | null;
};

type BoardFormRawValue = FormValueOf<IBoard>;

type NewBoardFormRawValue = FormValueOf<NewBoard>;

type BoardFormDefaults = Pick<NewBoard, 'id' | 'createdAt'>;

type BoardFormGroupContent = {
  id: FormControl<BoardFormRawValue['id'] | NewBoard['id']>;
  name: FormControl<BoardFormRawValue['name']>;
  description: FormControl<BoardFormRawValue['description']>;
  createdAt: FormControl<BoardFormRawValue['createdAt']>;
  owner: FormControl<BoardFormRawValue['owner']>;
};

export type BoardFormGroup = FormGroup<BoardFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class BoardFormService {
  createBoardFormGroup(board: BoardFormGroupInput = { id: null }): BoardFormGroup {
    const boardRawValue = this.convertBoardToBoardRawValue({
      ...this.getFormDefaults(),
      ...board,
    });
    return new FormGroup<BoardFormGroupContent>({
      id: new FormControl(
        { value: boardRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      name: new FormControl(boardRawValue.name, {
        validators: [Validators.required, Validators.minLength(3), Validators.maxLength(80)],
      }),
      description: new FormControl(boardRawValue.description),
      createdAt: new FormControl(boardRawValue.createdAt),
      owner: new FormControl(boardRawValue.owner),
    });
  }

  getBoard(form: BoardFormGroup): IBoard | NewBoard {
    return this.convertBoardRawValueToBoard(form.getRawValue() as BoardFormRawValue | NewBoardFormRawValue);
  }

  resetForm(form: BoardFormGroup, board: BoardFormGroupInput): void {
    const boardRawValue = this.convertBoardToBoardRawValue({ ...this.getFormDefaults(), ...board });
    form.reset(
      {
        ...boardRawValue,
        id: { value: boardRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */,
    );
  }

  private getFormDefaults(): BoardFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      createdAt: currentTime,
    };
  }

  private convertBoardRawValueToBoard(rawBoard: BoardFormRawValue | NewBoardFormRawValue): IBoard | NewBoard {
    return {
      ...rawBoard,
      createdAt: dayjs(rawBoard.createdAt, DATE_TIME_FORMAT),
    };
  }

  private convertBoardToBoardRawValue(
    board: IBoard | (Partial<NewBoard> & BoardFormDefaults),
  ): BoardFormRawValue | PartialWithRequiredKeyOf<NewBoardFormRawValue> {
    return {
      ...board,
      createdAt: board.createdAt ? board.createdAt.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
