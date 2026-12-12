describe('E2E-3 límite WIP (login por API)', () => {
  const suffix = Date.now();
  const fullColumnName = `En curso ${suffix}`;
  let boardId: number;
  let fullColumnId: number;
  let taskId: number;

  beforeEach(() => {
    cy.loginByApi();
    cy.createBoard(`E2E wip ${suffix}`).then(board => {
      boardId = board.id;
      cy.createColumn(board.id, fullColumnName, 1, 1).then(column => {
        fullColumnId = column.id;
        cy.createTask(column.id, `Ocupa el lugar ${suffix}`);
      });
      cy.createColumn(board.id, `Por hacer ${suffix}`, 0).then(column =>
        cy.createTask(column.id, `Quiere pasar ${suffix}`).then(task => {
          taskId = task.id;
        }),
      );
    });
  });

  afterEach(() => cy.deleteBoard(boardId));

  it('no deja mover una tarea a una columna llena y muestra el motivo', () => {
    cy.intercept('PUT', '/api/tasks/*/move').as('move');

    cy.visit(`/task/${taskId}/view`);
    cy.get('[data-cy="moveColumn"]').select(fullColumnName);
    cy.get('[data-cy="moveButton"]').click();

    cy.wait('@move').its('response.statusCode').should('eq', 400);
    cy.contains(`La columna ${fullColumnName} alcanzó su límite WIP (1)`).should('be.visible');
    cy.apiRequest('GET', `/api/tasks/${taskId}`).its('body.column.id').should('not.eq', fullColumnId);
  });
});
