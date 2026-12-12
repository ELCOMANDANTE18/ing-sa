import type { Routes } from '@angular/router';

import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage) },
  {
    path: 'boards',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/boards/boards.page').then((m) => m.BoardsPage),
  },
  {
    path: 'boards/:boardId',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/board/board.page').then((m) => m.BoardPage),
  },
  {
    path: 'boards/:boardId/new-task',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/new-task/new-task.page').then((m) => m.NewTaskPage),
  },
  {
    path: 'tasks/:taskId',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/task/task.page').then((m) => m.TaskPage),
  },
  { path: '', redirectTo: 'boards', pathMatch: 'full' },
  { path: '**', redirectTo: 'boards' },
];
