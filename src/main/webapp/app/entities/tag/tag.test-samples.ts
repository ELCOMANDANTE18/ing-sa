import { ITag, NewTag } from './tag.model';

export const sampleWithRequiredData: ITag = {
  id: 17364,
  name: 'perp loosely into',
};

export const sampleWithPartialData: ITag = {
  id: 24238,
  name: 'oil in coliseum',
};

export const sampleWithFullData: ITag = {
  id: 28385,
  name: 'unhappy yummy beyond',
  color: '#A9BF5f',
};

export const sampleWithNewData: NewTag = {
  name: 'silk eek so',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
