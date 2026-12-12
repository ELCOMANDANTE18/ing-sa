import dayjs from 'dayjs/esm';

import { ITask, NewTask } from './task.model';

export const sampleWithRequiredData: ITask = {
  id: 9181,
  title: 'or consequently',
  priority: 'HIGH',
  position: 31519,
};

export const sampleWithPartialData: ITask = {
  id: 15218,
  title: 'gah worth',
  description: '../fake-data/blob/hipster.txt',
  priority: 'LOW',
  position: 19876,
};

export const sampleWithFullData: ITask = {
  id: 13396,
  title: 'where wherever',
  description: '../fake-data/blob/hipster.txt',
  priority: 'MEDIUM',
  dueDate: dayjs('2026-12-12'),
  position: 18372,
  createdAt: dayjs('2026-12-12T17:12'),
};

export const sampleWithNewData: NewTask = {
  title: 'expostulate',
  priority: 'MEDIUM',
  position: 17948,
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
