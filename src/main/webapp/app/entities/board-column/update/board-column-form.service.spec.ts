import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../board-column.test-samples';

import { BoardColumnFormService } from './board-column-form.service';

describe('BoardColumn Form Service', () => {
  let service: BoardColumnFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BoardColumnFormService);
  });

  describe('Service methods', () => {
    describe('createBoardColumnFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createBoardColumnFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            name: expect.any(Object),
            position: expect.any(Object),
            wipLimit: expect.any(Object),
            board: expect.any(Object),
          }),
        );
      });

      it('passing IBoardColumn should create a new form with FormGroup', () => {
        const formGroup = service.createBoardColumnFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            name: expect.any(Object),
            position: expect.any(Object),
            wipLimit: expect.any(Object),
            board: expect.any(Object),
          }),
        );
      });
    });

    describe('getBoardColumn', () => {
      it('should return NewBoardColumn for default BoardColumn initial value', () => {
        const formGroup = service.createBoardColumnFormGroup(sampleWithNewData);

        const boardColumn = service.getBoardColumn(formGroup) as any;

        expect(boardColumn).toMatchObject(sampleWithNewData);
      });

      it('should return NewBoardColumn for empty BoardColumn initial value', () => {
        const formGroup = service.createBoardColumnFormGroup();

        const boardColumn = service.getBoardColumn(formGroup) as any;

        expect(boardColumn).toMatchObject({});
      });

      it('should return IBoardColumn', () => {
        const formGroup = service.createBoardColumnFormGroup(sampleWithRequiredData);

        const boardColumn = service.getBoardColumn(formGroup) as any;

        expect(boardColumn).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing IBoardColumn should not enable id FormControl', () => {
        const formGroup = service.createBoardColumnFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewBoardColumn should disable id FormControl', () => {
        const formGroup = service.createBoardColumnFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
