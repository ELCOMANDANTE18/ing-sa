/* eslint-disable @typescript-eslint/no-namespace */

// Datos propios de cada test: se crean y se borran por API, con el token que deja loginByApi.

Cypress.Commands.add('apiRequest', (method: string, url: string, body?: object) => {
  const token = JSON.parse(window.localStorage.getItem('jhi-authenticationToken') ?? 'null') as string;
  return cy.request({ method, url, body, auth: { bearer: token } });
});

Cypress.Commands.add('createBoard', (name: string) => cy.apiRequest('POST', '/api/boards', { name }).its('body'));

Cypress.Commands.add('createColumn', (boardId: number, name: string, position: number, wipLimit?: number) =>
  cy.apiRequest('POST', '/api/board-columns', { name, position, wipLimit, board: { id: boardId } }).its('body'),
);

Cypress.Commands.add('createTask', (columnId: number, title: string, position = 0) =>
  cy.apiRequest('POST', '/api/tasks', { title, position, priority: 'LOW', column: { id: columnId } }).its('body'),
);

/** Borra el tablero con sus tareas y columnas. */
Cypress.Commands.add('deleteBoard', (boardId: number) => {
  cy.apiRequest('GET', `/api/tasks?boardId.equals=${boardId}&size=100`)
    .its('body')
    .each((task: { id: number }) => {
      cy.apiRequest('DELETE', `/api/tasks/${task.id}`);
    });
  cy.apiRequest('GET', '/api/board-columns')
    .its('body')
    .each((column: { id: number; board: { id: number } }) => {
      if (column.board.id === boardId) {
        cy.apiRequest('DELETE', `/api/board-columns/${column.id}`);
      }
    });
  cy.apiRequest('DELETE', `/api/boards/${boardId}`);
});

declare global {
  namespace Cypress {
    interface Chainable {
      apiRequest(method: string, url: string, body?: object): Cypress.Chainable<Cypress.Response<any>>;
      createBoard(name: string): Cypress.Chainable<any>;
      createColumn(boardId: number, name: string, position: number, wipLimit?: number): Cypress.Chainable<any>;
      createTask(columnId: number, title: string, position?: number): Cypress.Chainable<any>;
      deleteBoard(boardId: number): Cypress.Chainable;
    }
  }
}

// Convert this to a module instead of a script (allows import/export)
export {};
