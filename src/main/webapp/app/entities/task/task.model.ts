import dayjs from 'dayjs/esm';
import { IUser } from 'app/entities/user/user.model';
import { ITag } from 'app/entities/tag/tag.model';
import { IBoardColumn } from 'app/entities/board-column/board-column.model';
import { Priority } from 'app/entities/enumerations/priority.model';

export interface ITask {
  id: number;
  title?: string | null;
  description?: string | null;
  priority?: keyof typeof Priority | null;
  dueDate?: dayjs.Dayjs | null;
  position?: number | null;
  createdAt?: dayjs.Dayjs | null;
  assignee?: Pick<IUser, 'id' | 'login'> | null;
  tags?: Pick<ITag, 'id' | 'name'>[] | null;
  column?: Pick<IBoardColumn, 'id' | 'name'> | null;
}

export type NewTask = Omit<ITask, 'id'> & { id: null };
