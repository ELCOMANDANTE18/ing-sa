import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import dayjs from 'dayjs/esm';

import { isPresent } from 'app/core/util/operators';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { IBoard, NewBoard } from '../board.model';

export type PartialUpdateBoard = Partial<IBoard> & Pick<IBoard, 'id'>;

type RestOf<T extends IBoard | NewBoard> = Omit<T, 'createdAt'> & {
  createdAt?: string | null;
};

export type RestBoard = RestOf<IBoard>;

export type NewRestBoard = RestOf<NewBoard>;

export type PartialUpdateRestBoard = RestOf<PartialUpdateBoard>;

export type EntityResponseType = HttpResponse<IBoard>;
export type EntityArrayResponseType = HttpResponse<IBoard[]>;

@Injectable({ providedIn: 'root' })
export class BoardService {
  protected readonly http = inject(HttpClient);
  protected readonly applicationConfigService = inject(ApplicationConfigService);

  protected resourceUrl = this.applicationConfigService.getEndpointFor('api/boards');

  create(board: NewBoard): Observable<EntityResponseType> {
    const copy = this.convertDateFromClient(board);
    return this.http.post<RestBoard>(this.resourceUrl, copy, { observe: 'response' }).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(board: IBoard): Observable<EntityResponseType> {
    const copy = this.convertDateFromClient(board);
    return this.http
      .put<RestBoard>(`${this.resourceUrl}/${this.getBoardIdentifier(board)}`, copy, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(board: PartialUpdateBoard): Observable<EntityResponseType> {
    const copy = this.convertDateFromClient(board);
    return this.http
      .patch<RestBoard>(`${this.resourceUrl}/${this.getBoardIdentifier(board)}`, copy, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http
      .get<RestBoard>(`${this.resourceUrl}/${id}`, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http
      .get<RestBoard[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => this.convertResponseArrayFromServer(res)));
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getBoardIdentifier(board: Pick<IBoard, 'id'>): number {
    return board.id;
  }

  compareBoard(o1: Pick<IBoard, 'id'> | null, o2: Pick<IBoard, 'id'> | null): boolean {
    return o1 && o2 ? this.getBoardIdentifier(o1) === this.getBoardIdentifier(o2) : o1 === o2;
  }

  addBoardToCollectionIfMissing<Type extends Pick<IBoard, 'id'>>(
    boardCollection: Type[],
    ...boardsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const boards: Type[] = boardsToCheck.filter(isPresent);
    if (boards.length > 0) {
      const boardCollectionIdentifiers = boardCollection.map(boardItem => this.getBoardIdentifier(boardItem));
      const boardsToAdd = boards.filter(boardItem => {
        const boardIdentifier = this.getBoardIdentifier(boardItem);
        if (boardCollectionIdentifiers.includes(boardIdentifier)) {
          return false;
        }
        boardCollectionIdentifiers.push(boardIdentifier);
        return true;
      });
      return [...boardsToAdd, ...boardCollection];
    }
    return boardCollection;
  }

  protected convertDateFromClient<T extends IBoard | NewBoard | PartialUpdateBoard>(board: T): RestOf<T> {
    return {
      ...board,
      createdAt: board.createdAt?.toJSON() ?? null,
    };
  }

  protected convertDateFromServer(restBoard: RestBoard): IBoard {
    return {
      ...restBoard,
      createdAt: restBoard.createdAt ? dayjs(restBoard.createdAt) : undefined,
    };
  }

  protected convertResponseFromServer(res: HttpResponse<RestBoard>): HttpResponse<IBoard> {
    return res.clone({
      body: res.body ? this.convertDateFromServer(res.body) : null,
    });
  }

  protected convertResponseArrayFromServer(res: HttpResponse<RestBoard[]>): HttpResponse<IBoard[]> {
    return res.clone({
      body: res.body ? res.body.map(item => this.convertDateFromServer(item)) : null,
    });
  }
}
