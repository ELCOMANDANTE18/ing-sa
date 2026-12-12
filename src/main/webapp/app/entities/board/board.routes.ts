import { Routes } from '@angular/router';

import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';
import { ASC } from 'app/config/navigation.constants';
import BoardResolve from './route/board-routing-resolve.service';

const boardRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/board.component').then(m => m.BoardComponent),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/board-detail.component').then(m => m.BoardDetailComponent),
    resolve: {
      board: BoardResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/board-update.component').then(m => m.BoardUpdateComponent),
    resolve: {
      board: BoardResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/board-update.component').then(m => m.BoardUpdateComponent),
    resolve: {
      board: BoardResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default boardRoute;
