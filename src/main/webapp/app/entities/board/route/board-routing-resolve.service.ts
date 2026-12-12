import { inject } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

import { IBoard } from '../board.model';
import { BoardService } from '../service/board.service';

const boardResolve = (route: ActivatedRouteSnapshot): Observable<null | IBoard> => {
  const id = route.params.id;
  if (id) {
    return inject(BoardService)
      .find(id)
      .pipe(
        mergeMap((board: HttpResponse<IBoard>) => {
          if (board.body) {
            return of(board.body);
          }
          inject(Router).navigate(['404']);
          return EMPTY;
        }),
      );
  }
  return of(null);
};

export default boardResolve;
