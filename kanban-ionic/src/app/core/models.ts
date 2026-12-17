export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export const PRIORITIES: Record<Priority, { label: string; color: string }> = {
  LOW: { label: 'Baja', color: 'medium' },
  MEDIUM: { label: 'Media', color: 'primary' },
  HIGH: { label: 'Alta', color: 'warning' },
  URGENT: { label: 'Urgente', color: 'danger' },
};

export interface Board {
  id: number;
  name: string;
  description?: string | null;
}

export interface NewBoard {
  name: string;
  description?: string | null;
  createdAt: string;
}

export interface BoardColumn {
  id: number;
  name: string;
  position: number;
  wipLimit?: number | null;
  board?: { id: number; name?: string };
}

export interface NewColumn {
  name: string;
  position: number;
  wipLimit?: number | null;
  board: { id: number };
}

export interface Task {
  id: number;
  title: string;
  description?: string | null;
  priority: Priority;
  dueDate?: string | null;
  position: number;
  createdAt?: string | null;
  overdue?: boolean;
  column: { id: number; name?: string };
  assignee?: { id: number; login?: string } | null;
  tags?: { id: number; name?: string }[];
}

export type NewTask = Omit<Task, 'id'>;

export interface TaskComment {
  id: number;
  content: string;
  createdAt: string;
  author?: { login?: string } | null;
}
