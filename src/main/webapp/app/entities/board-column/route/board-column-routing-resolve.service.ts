import { inject } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

import { IBoardColumn } from '../board-column.model';
import { BoardColumnService } from '../service/board-column.service';

const boardColumnResolve = (route: ActivatedRouteSnapshot): Observable<null | IBoardColumn> => {
  const id = route.params.id;
  if (id) {
    return inject(BoardColumnService)
      .find(id)
      .pipe(
        mergeMap((boardColumn: HttpResponse<IBoardColumn>) => {
          if (boardColumn.body) {
            return of(boardColumn.body);
          }
          inject(Router).navigate(['404']);
          return EMPTY;
        }),
      );
  }
  return of(null);
};

export default boardColumnResolve;
