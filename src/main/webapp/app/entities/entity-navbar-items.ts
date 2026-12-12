import NavbarItem from 'app/layouts/navbar/navbar-item.model';

export const EntityNavbarItems: NavbarItem[] = [
  {
    name: 'Board',
    route: '/board',
    translationKey: 'global.menu.entities.board',
  },
  {
    name: 'BoardColumn',
    route: '/board-column',
    translationKey: 'global.menu.entities.boardColumn',
  },
  {
    name: 'Task',
    route: '/task',
    translationKey: 'global.menu.entities.task',
  },
  {
    name: 'Comment',
    route: '/comment',
    translationKey: 'global.menu.entities.comment',
  },
  {
    name: 'Tag',
    route: '/tag',
    translationKey: 'global.menu.entities.tag',
  },
];
