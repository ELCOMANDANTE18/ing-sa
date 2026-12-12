import { Routes } from '@angular/router';

import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';
import { ASC } from 'app/config/navigation.constants';
import BoardColumnResolve from './route/board-column-routing-resolve.service';

const boardColumnRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/board-column.component').then(m => m.BoardColumnComponent),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/board-column-detail.component').then(m => m.BoardColumnDetailComponent),
    resolve: {
      boardColumn: BoardColumnResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/board-column-update.component').then(m => m.BoardColumnUpdateComponent),
    resolve: {
      boardColumn: BoardColumnResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/board-column-update.component').then(m => m.BoardColumnUpdateComponent),
    resolve: {
      boardColumn: BoardColumnResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default boardColumnRoute;
