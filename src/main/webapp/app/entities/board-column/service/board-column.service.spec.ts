import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { IBoardColumn } from '../board-column.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../board-column.test-samples';

import { BoardColumnService } from './board-column.service';

const requireRestSample: IBoardColumn = {
  ...sampleWithRequiredData,
};

describe('BoardColumn Service', () => {
  let service: BoardColumnService;
  let httpMock: HttpTestingController;
  let expectedResult: IBoardColumn | IBoardColumn[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(BoardColumnService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Service methods', () => {
    it('should find an element', () => {
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.find(123).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should create a BoardColumn', () => {
      const boardColumn = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(boardColumn).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a BoardColumn', () => {
      const boardColumn = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(boardColumn).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a BoardColumn', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of BoardColumn', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a BoardColumn', () => {
      const expected = true;

      service.delete(123).subscribe(resp => (expectedResult = resp.ok));

      const req = httpMock.expectOne({ method: 'DELETE' });
      req.flush({ status: 200 });
      expect(expectedResult).toBe(expected);
    });

    describe('addBoardColumnToCollectionIfMissing', () => {
      it('should add a BoardColumn to an empty array', () => {
        const boardColumn: IBoardColumn = sampleWithRequiredData;
        expectedResult = service.addBoardColumnToCollectionIfMissing([], boardColumn);
        expect(expectedResult).toHaveLength(1);
        expect(expectedResult).toContain(boardColumn);
      });

      it('should not add a BoardColumn to an array that contains it', () => {
        const boardColumn: IBoardColumn = sampleWithRequiredData;
        const boardColumnCollection: IBoardColumn[] = [
          {
            ...boardColumn,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addBoardColumnToCollectionIfMissing(boardColumnCollection, boardColumn);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a BoardColumn to an array that doesn't contain it", () => {
        const boardColumn: IBoardColumn = sampleWithRequiredData;
        const boardColumnCollection: IBoardColumn[] = [sampleWithPartialData];
        expectedResult = service.addBoardColumnToCollectionIfMissing(boardColumnCollection, boardColumn);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(boardColumn);
      });

      it('should add only unique BoardColumn to an array', () => {
        const boardColumnArray: IBoardColumn[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const boardColumnCollection: IBoardColumn[] = [sampleWithRequiredData];
        expectedResult = service.addBoardColumnToCollectionIfMissing(boardColumnCollection, ...boardColumnArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const boardColumn: IBoardColumn = sampleWithRequiredData;
        const boardColumn2: IBoardColumn = sampleWithPartialData;
        expectedResult = service.addBoardColumnToCollectionIfMissing([], boardColumn, boardColumn2);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(boardColumn);
        expect(expectedResult).toContain(boardColumn2);
      });

      it('should accept null and undefined values', () => {
        const boardColumn: IBoardColumn = sampleWithRequiredData;
        expectedResult = service.addBoardColumnToCollectionIfMissing([], null, boardColumn, undefined);
        expect(expectedResult).toHaveLength(1);
        expect(expectedResult).toContain(boardColumn);
      });

      it('should return initial array if no BoardColumn is added', () => {
        const boardColumnCollection: IBoardColumn[] = [sampleWithRequiredData];
        expectedResult = service.addBoardColumnToCollectionIfMissing(boardColumnCollection, undefined, null);
        expect(expectedResult).toEqual(boardColumnCollection);
      });
    });

    describe('compareBoardColumn', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareBoardColumn(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 6571 };
        const entity2 = null;

        const compareResult1 = service.compareBoardColumn(entity1, entity2);
        const compareResult2 = service.compareBoardColumn(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 6571 };
        const entity2 = { id: 2869 };

        const compareResult1 = service.compareBoardColumn(entity1, entity2);
        const compareResult2 = service.compareBoardColumn(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 6571 };
        const entity2 = { id: 6571 };

        const compareResult1 = service.compareBoardColumn(entity1, entity2);
        const compareResult2 = service.compareBoardColumn(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});
