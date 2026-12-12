import { entityCreateButtonSelector, entityCreateSaveButtonSelector, entityTableSelector } from '../support/entity';

describe('E2E-2 crear una tarea (login por API)', () => {
  const suffix = Date.now();
  const columnName = `Pendientes ${suffix}`;
  let boardId: number;
  let otherBoardId: number;

  beforeEach(() => {
    cy.loginByApi();
    cy.createBoard(`E2E crear ${suffix}`).then(board => {
      boardId = board.id;
      cy.createColumn(board.id, columnName, 0);
    });
    // Una tarea en otro tablero, que el filtro no tiene que mostrar
    cy.createBoard(`E2E otro ${suffix}`).then(board => {
      otherBoardId = board.id;
      cy.createColumn(board.id, `Otra ${suffix}`, 0).then(column => cy.createTask(column.id, `Ajena ${suffix}`));
    });
  });

  afterEach(() => {
    cy.deleteBoard(boardId);
    cy.deleteBoard(otherBoardId);
  });

  it('la crea con prioridad HIGH y aparece en la lista filtrada por el tablero', () => {
    const title = `Tarea ${suffix}`;
    cy.intercept('GET', '/api/tasks?*').as('list');
    cy.intercept('POST', '/api/tasks').as('create');

    cy.visit(`/task?filter[boardId.equals]=${boardId}`);
    cy.wait('@list');
    cy.get(entityCreateButtonSelector).click();
    cy.get('[data-cy="title"]').type(title);
    cy.get('[data-cy="priority"]').select('HIGH');
    cy.get('[data-cy="position"]').type('0');
    cy.get('[data-cy="column"]').select(columnName);
    cy.get(entityCreateSaveButtonSelector).click();

    cy.wait('@create').its('response.statusCode').should('eq', 201);
    cy.location('search').should('contain', 'boardId.equals');
    cy.get(entityTableSelector).should('have.length', 1).and('contain', title).and('contain', columnName);
  });
});
