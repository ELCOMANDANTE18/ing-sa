import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, from, of } from 'rxjs';

import { IUser } from 'app/entities/user/user.model';
import { UserService } from 'app/entities/user/service/user.service';
import { BoardService } from '../service/board.service';
import { IBoard } from '../board.model';
import { BoardFormService } from './board-form.service';

import { BoardUpdateComponent } from './board-update.component';

describe('Board Management Update Component', () => {
  let comp: BoardUpdateComponent;
  let fixture: ComponentFixture<BoardUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let boardFormService: BoardFormService;
  let boardService: BoardService;
  let userService: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BoardUpdateComponent],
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
      .overrideTemplate(BoardUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(BoardUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    boardFormService = TestBed.inject(BoardFormService);
    boardService = TestBed.inject(BoardService);
    userService = TestBed.inject(UserService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should call User query and add missing value', () => {
      const board: IBoard = { id: 22306 };
      const owner: IUser = { id: 3944 };
      board.owner = owner;

      const userCollection: IUser[] = [{ id: 3944 }];
      jest.spyOn(userService, 'query').mockReturnValue(of(new HttpResponse({ body: userCollection })));
      const additionalUsers = [owner];
      const expectedCollection: IUser[] = [...additionalUsers, ...userCollection];
      jest.spyOn(userService, 'addUserToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ board });
      comp.ngOnInit();

      expect(userService.query).toHaveBeenCalled();
      expect(userService.addUserToCollectionIfMissing).toHaveBeenCalledWith(
        userCollection,
        ...additionalUsers.map(expect.objectContaining),
      );
      expect(comp.usersSharedCollection).toEqual(expectedCollection);
    });

    it('should update editForm', () => {
      const board: IBoard = { id: 22306 };
      const owner: IUser = { id: 3944 };
      board.owner = owner;

      activatedRoute.data = of({ board });
      comp.ngOnInit();

      expect(comp.usersSharedCollection).toContainEqual(owner);
      expect(comp.board).toEqual(board);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IBoard>>();
      const board = { id: 2036 };
      jest.spyOn(boardFormService, 'getBoard').mockReturnValue(board);
      jest.spyOn(boardService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ board });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: board }));
      saveSubject.complete();

      // THEN
      expect(boardFormService.getBoard).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(boardService.update).toHaveBeenCalledWith(expect.objectContaining(board));
      expect(comp.isSaving).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IBoard>>();
      const board = { id: 2036 };
      jest.spyOn(boardFormService, 'getBoard').mockReturnValue({ id: null });
      jest.spyOn(boardService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ board: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: board }));
      saveSubject.complete();

      // THEN
      expect(boardFormService.getBoard).toHaveBeenCalled();
      expect(boardService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IBoard>>();
      const board = { id: 2036 };
      jest.spyOn(boardService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ board });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(boardService.update).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareUser', () => {
      it('should forward to userService', () => {
        const entity = { id: 3944 };
        const entity2 = { id: 6275 };
        jest.spyOn(userService, 'compareUser');
        comp.compareUser(entity, entity2);
        expect(userService.compareUser).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
