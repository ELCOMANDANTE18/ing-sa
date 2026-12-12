import dayjs from 'dayjs/esm';

import { IBoard, NewBoard } from './board.model';

export const sampleWithRequiredData: IBoard = {
  id: 768,
  name: 'even',
};

export const sampleWithPartialData: IBoard = {
  id: 21244,
  name: 'bogus',
  description: '../fake-data/blob/hipster.txt',
};

export const sampleWithFullData: IBoard = {
  id: 30328,
  name: 'over gloomy necklace',
  description: '../fake-data/blob/hipster.txt',
  createdAt: dayjs('2026-12-12T06:11'),
};

export const sampleWithNewData: NewBoard = {
  name: 'readmit',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
