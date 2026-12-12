import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { isPresent } from 'app/core/util/operators';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { IBoardColumn, NewBoardColumn } from '../board-column.model';

export type PartialUpdateBoardColumn = Partial<IBoardColumn> & Pick<IBoardColumn, 'id'>;

export type EntityResponseType = HttpResponse<IBoardColumn>;
export type EntityArrayResponseType = HttpResponse<IBoardColumn[]>;

@Injectable({ providedIn: 'root' })
export class BoardColumnService {
  protected readonly http = inject(HttpClient);
  protected readonly applicationConfigService = inject(ApplicationConfigService);

  protected resourceUrl = this.applicationConfigService.getEndpointFor('api/board-columns');

  create(boardColumn: NewBoardColumn): Observable<EntityResponseType> {
    return this.http.post<IBoardColumn>(this.resourceUrl, boardColumn, { observe: 'response' });
  }

  update(boardColumn: IBoardColumn): Observable<EntityResponseType> {
    return this.http.put<IBoardColumn>(`${this.resourceUrl}/${this.getBoardColumnIdentifier(boardColumn)}`, boardColumn, {
      observe: 'response',
    });
  }

  partialUpdate(boardColumn: PartialUpdateBoardColumn): Observable<EntityResponseType> {
    return this.http.patch<IBoardColumn>(`${this.resourceUrl}/${this.getBoardColumnIdentifier(boardColumn)}`, boardColumn, {
      observe: 'response',
    });
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http.get<IBoardColumn>(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  query(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http.get<IBoardColumn[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getBoardColumnIdentifier(boardColumn: Pick<IBoardColumn, 'id'>): number {
    return boardColumn.id;
  }

  compareBoardColumn(o1: Pick<IBoardColumn, 'id'> | null, o2: Pick<IBoardColumn, 'id'> | null): boolean {
    return o1 && o2 ? this.getBoardColumnIdentifier(o1) === this.getBoardColumnIdentifier(o2) : o1 === o2;
  }

  addBoardColumnToCollectionIfMissing<Type extends Pick<IBoardColumn, 'id'>>(
    boardColumnCollection: Type[],
    ...boardColumnsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const boardColumns: Type[] = boardColumnsToCheck.filter(isPresent);
    if (boardColumns.length > 0) {
      const boardColumnCollectionIdentifiers = boardColumnCollection.map(boardColumnItem => this.getBoardColumnIdentifier(boardColumnItem));
      const boardColumnsToAdd = boardColumns.filter(boardColumnItem => {
        const boardColumnIdentifier = this.getBoardColumnIdentifier(boardColumnItem);
        if (boardColumnCollectionIdentifiers.includes(boardColumnIdentifier)) {
          return false;
        }
        boardColumnCollectionIdentifiers.push(boardColumnIdentifier);
        return true;
      });
      return [...boardColumnsToAdd, ...boardColumnCollection];
    }
    return boardColumnCollection;
  }
}
