import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';

import { environment } from '../../environments/environment';

import type { Board, BoardColumn, NewBoard, NewColumn, NewTask, Task, TaskComment } from './models';

@Injectable({ providedIn: 'root' })
export class KanbanApi {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/api`;

  boards(): Observable<Board[]> {
    return this.http.get<Board[]>(`${this.api}/boards?size=200&sort=name,asc`);
  }

  board(id: number): Observable<Board> {
    return this.http.get<Board>(`${this.api}/boards/${id}`);
  }

  createBoard(board: NewBoard): Observable<Board> {
    return this.http.post<Board>(`${this.api}/boards`, board);
  }

  createColumn(column: NewColumn): Observable<BoardColumn> {
    return this.http.post<BoardColumn>(`${this.api}/board-columns`, column);
  }

  /** La API no filtra columnas por tablero: se filtran acá. */
  columns(boardId: number): Observable<BoardColumn[]> {
    return this.http
      .get<BoardColumn[]>(`${this.api}/board-columns`)
      .pipe(
        map((columns) =>
          columns.filter((column) => column.board?.id === boardId).sort((a, b) => a.position - b.position),
        ),
      );
  }

  column(id: number): Observable<BoardColumn> {
    return this.http.get<BoardColumn>(`${this.api}/board-columns/${id}`);
  }

  tasks(boardId: number): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.api}/tasks?boardId.equals=${boardId}&size=500&sort=position,asc`);
  }

  task(id: number): Observable<Task> {
    return this.http.get<Task>(`${this.api}/tasks/${id}`);
  }

  createTask(task: NewTask): Observable<Task> {
    return this.http.post<Task>(`${this.api}/tasks`, task);
  }

  /** PUT reemplaza la tarea: hay que enviarla completa para no perder etiquetas ni asignado. */
  updateTask(task: Task): Observable<Task> {
    return this.http.put<Task>(`${this.api}/tasks/${task.id}`, task);
  }

  moveTask(id: number, columnId: number, position: number): Observable<Task> {
    return this.http.put<Task>(`${this.api}/tasks/${id}/move`, { columnId, position });
  }

  comments(taskId: number): Observable<TaskComment[]> {
    return this.http.get<TaskComment[]>(`${this.api}/tasks/${taskId}/comments`);
  }

  addComment(taskId: number, content: string): Observable<TaskComment> {
    return this.http.post<TaskComment>(`${this.api}/tasks/${taskId}/comments`, { content });
  }
}
