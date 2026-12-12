import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, from, of } from 'rxjs';

import { IBoard } from 'app/entities/board/board.model';
import { BoardService } from 'app/entities/board/service/board.service';
import { BoardColumnService } from '../service/board-column.service';
import { IBoardColumn } from '../board-column.model';
import { BoardColumnFormService } from './board-column-form.service';

import { BoardColumnUpdateComponent } from './board-column-update.component';

describe('BoardColumn Management Update Component', () => {
  let comp: BoardColumnUpdateComponent;
  let fixture: ComponentFixture<BoardColumnUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let boardColumnFormService: BoardColumnFormService;
  let boardColumnService: BoardColumnService;
  let boardService: BoardService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BoardColumnUpdateComponent],
      providers: [
        provideHttpClient(),
        FormBuilder,
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    })
      .overrideTemplate(BoardColumnUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(BoardColumnUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    boardColumnFormService = TestBed.inject(BoardColumnFormService);
    boardColumnService = TestBed.inject(BoardColumnService);
    boardService = TestBed.inject(BoardService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should call Board query and add missing value', () => {
      const boardColumn: IBoardColumn = { id: 2869 };
      const board: IBoard = { id: 2036 };
      boardColumn.board = board;

      const boardCollection: IBoard[] = [{ id: 2036 }];
      jest.spyOn(boardService, 'query').mockReturnValue(of(new HttpResponse({ body: boardCollection })));
      const additionalBoards = [board];
      const expectedCollection: IBoard[] = [...additionalBoards, ...boardCollection];
      jest.spyOn(boardService, 'addBoardToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ boardColumn });
      comp.ngOnInit();

      expect(boardService.query).toHaveBeenCalled();
      expect(boardService.addBoardToCollectionIfMissing).toHaveBeenCalledWith(
        boardCollection,
        ...additionalBoards.map(expect.objectContaining),
      );
      expect(comp.boardsSharedCollection).toEqual(expectedCollection);
    });

    it('should update editForm', () => {
      const boardColumn: IBoardColumn = { id: 2869 };
      const board: IBoard = { id: 2036 };
      boardColumn.board = board;

      activatedRoute.data = of({ boardColumn });
      comp.ngOnInit();

      expect(comp.boardsSharedCollection).toContainEqual(board);
      expect(comp.boardColumn).toEqual(boardColumn);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IBoardColumn>>();
      const boardColumn = { id: 6571 };
      jest.spyOn(boardColumnFormService, 'getBoardColumn').mockReturnValue(boardColumn);
      jest.spyOn(boardColumnService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ boardColumn });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: boardColumn }));
      saveSubject.complete();

      // THEN
      expect(boardColumnFormService.getBoardColumn).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(boardColumnService.update).toHaveBeenCalledWith(expect.objectContaining(boardColumn));
      expect(comp.isSaving).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IBoardColumn>>();
      const boardColumn = { id: 6571 };
      jest.spyOn(boardColumnFormService, 'getBoardColumn').mockReturnValue({ id: null });
      jest.spyOn(boardColumnService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ boardColumn: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: boardColumn }));
      saveSubject.complete();

      // THEN
      expect(boardColumnFormService.getBoardColumn).toHaveBeenCalled();
      expect(boardColumnService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IBoardColumn>>();
      const boardColumn = { id: 6571 };
      jest.spyOn(boardColumnService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ boardColumn });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(boardColumnService.update).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareBoard', () => {
      it('should forward to boardService', () => {
        const entity = { id: 2036 };
        const entity2 = { id: 22306 };
        jest.spyOn(boardService, 'compareBoard');
        comp.compareBoard(entity, entity2);
        expect(boardService.compareBoard).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
