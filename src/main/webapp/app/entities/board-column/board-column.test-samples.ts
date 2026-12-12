import { IBoardColumn, NewBoardColumn } from './board-column.model';

export const sampleWithRequiredData: IBoardColumn = {
  id: 3301,
  name: 'as after',
  position: 1805,
};

export const sampleWithPartialData: IBoardColumn = {
  id: 9549,
  name: 'whereas ha serenade',
  position: 31094,
  wipLimit: 11889,
};

export const sampleWithFullData: IBoardColumn = {
  id: 21452,
  name: 'boohoo what as',
  position: 11948,
  wipLimit: 24674,
};

export const sampleWithNewData: NewBoardColumn = {
  name: 'for up er',
  position: 21561,
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
