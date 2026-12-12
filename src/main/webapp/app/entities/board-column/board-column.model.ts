import { IBoard } from 'app/entities/board/board.model';

export interface IBoardColumn {
  id: number;
  name?: string | null;
  position?: number | null;
  wipLimit?: number | null;
  board?: Pick<IBoard, 'id' | 'name'> | null;
}

export type NewBoardColumn = Omit<IBoardColumn, 'id'> & { id: null };
