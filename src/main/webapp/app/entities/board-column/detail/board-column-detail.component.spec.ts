import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';

import { BoardColumnDetailComponent } from './board-column-detail.component';

describe('BoardColumn Management Detail Component', () => {
  let comp: BoardColumnDetailComponent;
  let fixture: ComponentFixture<BoardColumnDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoardColumnDetailComponent],
      providers: [
        provideRouter(
          [
            {
              path: '**',
              loadComponent: () => import('./board-column-detail.component').then(m => m.BoardColumnDetailComponent),
              resolve: { boardColumn: () => of({ id: 6571 }) },
            },
          ],
          withComponentInputBinding(),
        ),
      ],
    })
      .overrideTemplate(BoardColumnDetailComponent, '')
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BoardColumnDetailComponent);
    comp = fixture.componentInstance;
  });

  describe('OnInit', () => {
    it('should load boardColumn on init', async () => {
      const harness = await RouterTestingHarness.create();
      const instance = await harness.navigateByUrl('/', BoardColumnDetailComponent);

      // THEN
      expect(instance.boardColumn()).toEqual(expect.objectContaining({ id: 6571 }));
    });
  });

  describe('PreviousState', () => {
    it('should navigate to previous state', () => {
      jest.spyOn(window.history, 'back');
      comp.previousState();
      expect(window.history.back).toHaveBeenCalled();
    });
  });
});
