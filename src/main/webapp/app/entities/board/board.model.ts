import dayjs from 'dayjs/esm';
import { IUser } from 'app/entities/user/user.model';

export interface IBoard {
  id: number;
  name?: string | null;
  description?: string | null;
  createdAt?: dayjs.Dayjs | null;
  owner?: Pick<IUser, 'id' | 'login'> | null;
}

export type NewBoard = Omit<IBoard, 'id'> & { id: null };
