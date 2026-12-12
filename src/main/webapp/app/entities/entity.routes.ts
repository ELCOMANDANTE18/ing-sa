import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'authority',
    data: { pageTitle: 'kanbanApp.adminAuthority.home.title' },
    loadChildren: () => import('./admin/authority/authority.routes'),
  },
  {
    path: 'board',
    data: { pageTitle: 'kanbanApp.board.home.title' },
    loadChildren: () => import('./board/board.routes'),
  },
  {
    path: 'board-column',
    data: { pageTitle: 'kanbanApp.boardColumn.home.title' },
    loadChildren: () => import('./board-column/board-column.routes'),
  },
  {
    path: 'task',
    data: { pageTitle: 'kanbanApp.task.home.title' },
    loadChildren: () => import('./task/task.routes'),
  },
  {
    path: 'comment',
    data: { pageTitle: 'kanbanApp.comment.home.title' },
    loadChildren: () => import('./comment/comment.routes'),
  },
  {
    path: 'tag',
    data: { pageTitle: 'kanbanApp.tag.home.title' },
    loadChildren: () => import('./tag/tag.routes'),
  },
  /* jhipster-needle-add-entity-route - JHipster will add entity modules routes here */
];

export default routes;
