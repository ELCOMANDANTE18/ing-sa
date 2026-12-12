import dayjs from 'dayjs/esm';

import { IComment, NewComment } from './comment.model';

export const sampleWithRequiredData: IComment = {
  id: 20452,
  content: '../fake-data/blob/hipster.txt',
  createdAt: dayjs('2026-12-12T10:53'),
};

export const sampleWithPartialData: IComment = {
  id: 12398,
  content: '../fake-data/blob/hipster.txt',
  createdAt: dayjs('2026-12-11T23:54'),
};

export const sampleWithFullData: IComment = {
  id: 28427,
  content: '../fake-data/blob/hipster.txt',
  createdAt: dayjs('2026-12-12T08:39'),
};

export const sampleWithNewData: NewComment = {
  content: '../fake-data/blob/hipster.txt',
  createdAt: dayjs('2026-12-12T17:39'),
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
