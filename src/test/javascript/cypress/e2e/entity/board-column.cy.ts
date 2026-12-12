import {
  entityConfirmDeleteButtonSelector,
  entityCreateButtonSelector,
  entityCreateCancelButtonSelector,
  entityCreateSaveButtonSelector,
  entityDeleteButtonSelector,
  entityDetailsBackButtonSelector,
  entityDetailsButtonSelector,
  entityEditButtonSelector,
  entityTableSelector,
} from '../../support/entity';

describe('BoardColumn e2e test', () => {
  const boardColumnPageUrl = '/board-column';
  const boardColumnPageUrlPattern = new RegExp('/board-column(\\?.*)?$');
  const username = Cypress.env('E2E_USERNAME') ?? 'user';
  const password = Cypress.env('E2E_PASSWORD') ?? 'user';
  const boardColumnSample = { name: 'lest why', position: 14857 };

  let boardColumn;
  let board;

  beforeEach(() => {
    cy.login(username, password);
  });

  beforeEach(() => {
    // create an instance at the required relationship entity:
    cy.authenticatedRequest({
      method: 'POST',
      url: '/api/boards',
      body: { name: 'till', description: 'Li4vZmFrZS1kYXRhL2Jsb2IvaGlwc3Rlci50eHQ=', createdAt: '2026-12-12T06:24:14.145Z' },
    }).then(({ body }) => {
      board = body;
    });
  });

  beforeEach(() => {
    cy.intercept('GET', '/api/board-columns+(?*|)').as('entitiesRequest');
    cy.intercept('POST', '/api/board-columns').as('postEntityRequest');
    cy.intercept('DELETE', '/api/board-columns/*').as('deleteEntityRequest');
  });

  beforeEach(() => {
    // Simulate relationships api for better performance and reproducibility.
    cy.intercept('GET', '/api/tasks', {
      statusCode: 200,
      body: [],
    });

    cy.intercept('GET', '/api/boards', {
      statusCode: 200,
      body: [board],
    });
  });

  afterEach(() => {
    if (boardColumn) {
      cy.authenticatedRequest({
        method: 'DELETE',
        url: `/api/board-columns/${boardColumn.id}`,
      }).then(() => {
        boardColumn = undefined;
      });
    }
  });

  afterEach(() => {
    if (board) {
      cy.authenticatedRequest({
        method: 'DELETE',
        url: `/api/boards/${board.id}`,
      }).then(() => {
        board = undefined;
      });
    }
  });

  it('BoardColumns menu should load BoardColumns page', () => {
    cy.visit('/');
    cy.clickOnEntityMenuItem('board-column');
    cy.wait('@entitiesRequest').then(({ response }) => {
      if (response?.body.length === 0) {
        cy.get(entityTableSelector).should('not.exist');
      } else {
        cy.get(entityTableSelector).should('exist');
      }
    });
    cy.getEntityHeading('BoardColumn').should('exist');
    cy.url().should('match', boardColumnPageUrlPattern);
  });

  describe('BoardColumn page', () => {
    describe('create button click', () => {
      beforeEach(() => {
        cy.visit(boardColumnPageUrl);
        cy.wait('@entitiesRequest');
      });

      it('should load create BoardColumn page', () => {
        cy.get(entityCreateButtonSelector).click();
        cy.url().should('match', new RegExp('/board-column/new$'));
        cy.getEntityCreateUpdateHeading('BoardColumn');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardColumnPageUrlPattern);
      });
    });

    describe('with existing value', () => {
      beforeEach(() => {
        cy.authenticatedRequest({
          method: 'POST',
          url: '/api/board-columns',
          body: {
            ...boardColumnSample,
            board,
          },
        }).then(({ body }) => {
          boardColumn = body;

          cy.intercept(
            {
              method: 'GET',
              url: '/api/board-columns+(?*|)',
              times: 1,
            },
            {
              statusCode: 200,
              body: [boardColumn],
            },
          ).as('entitiesRequestInternal');
        });

        cy.visit(boardColumnPageUrl);

        cy.wait('@entitiesRequestInternal');
      });

      it('detail button click should load details BoardColumn page', () => {
        cy.get(entityDetailsButtonSelector).first().click();
        cy.getEntityDetailsHeading('boardColumn');
        cy.get(entityDetailsBackButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardColumnPageUrlPattern);
      });

      it('edit button click should load edit BoardColumn page and go back', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('BoardColumn');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardColumnPageUrlPattern);
      });

      it('edit button click should load edit BoardColumn page and save', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('BoardColumn');
        cy.get(entityCreateSaveButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardColumnPageUrlPattern);
      });

      it('last delete button click should delete instance of BoardColumn', () => {
        cy.get(entityDeleteButtonSelector).last().click();
        cy.getEntityDeleteDialogHeading('boardColumn').should('exist');
        cy.get(entityConfirmDeleteButtonSelector).click();
        cy.wait('@deleteEntityRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(204);
        });
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardColumnPageUrlPattern);

        boardColumn = undefined;
      });
    });
  });

  describe('new BoardColumn page', () => {
    beforeEach(() => {
      cy.visit(`${boardColumnPageUrl}`);
      cy.get(entityCreateButtonSelector).click();
      cy.getEntityCreateUpdateHeading('BoardColumn');
    });

    it('should create an instance of BoardColumn', () => {
      cy.get(`[data-cy="name"]`).type('nudge');
      cy.get(`[data-cy="name"]`).should('have.value', 'nudge');

      cy.get(`[data-cy="position"]`).type('8992');
      cy.get(`[data-cy="position"]`).should('have.value', '8992');

      cy.get(`[data-cy="wipLimit"]`).type('22636');
      cy.get(`[data-cy="wipLimit"]`).should('have.value', '22636');

      cy.get(`[data-cy="board"]`).select(1);

      cy.get(entityCreateSaveButtonSelector).click();

      cy.wait('@postEntityRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(201);
        boardColumn = response.body;
      });
      cy.wait('@entitiesRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(200);
      });
      cy.url().should('match', boardColumnPageUrlPattern);
    });
  });
});
