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

describe('Board e2e test', () => {
  const boardPageUrl = '/board';
  const boardPageUrlPattern = new RegExp('/board(\\?.*)?$');
  const username = Cypress.env('E2E_USERNAME') ?? 'user';
  const password = Cypress.env('E2E_PASSWORD') ?? 'user';
  const boardSample = { name: 'till' };

  let board;

  beforeEach(() => {
    cy.login(username, password);
  });

  beforeEach(() => {
    cy.intercept('GET', '/api/boards+(?*|)').as('entitiesRequest');
    cy.intercept('POST', '/api/boards').as('postEntityRequest');
    cy.intercept('DELETE', '/api/boards/*').as('deleteEntityRequest');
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

  it('Boards menu should load Boards page', () => {
    cy.visit('/');
    cy.clickOnEntityMenuItem('board');
    cy.wait('@entitiesRequest').then(({ response }) => {
      if (response?.body.length === 0) {
        cy.get(entityTableSelector).should('not.exist');
      } else {
        cy.get(entityTableSelector).should('exist');
      }
    });
    cy.getEntityHeading('Board').should('exist');
    cy.url().should('match', boardPageUrlPattern);
  });

  describe('Board page', () => {
    describe('create button click', () => {
      beforeEach(() => {
        cy.visit(boardPageUrl);
        cy.wait('@entitiesRequest');
      });

      it('should load create Board page', () => {
        cy.get(entityCreateButtonSelector).click();
        cy.url().should('match', new RegExp('/board/new$'));
        cy.getEntityCreateUpdateHeading('Board');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardPageUrlPattern);
      });
    });

    describe('with existing value', () => {
      beforeEach(() => {
        cy.authenticatedRequest({
          method: 'POST',
          url: '/api/boards',
          body: boardSample,
        }).then(({ body }) => {
          board = body;

          cy.intercept(
            {
              method: 'GET',
              url: '/api/boards+(?*|)',
              times: 1,
            },
            {
              statusCode: 200,
              headers: {
                link: '<http://localhost/api/boards?page=0&size=20>; rel="last",<http://localhost/api/boards?page=0&size=20>; rel="first"',
              },
              body: [board],
            },
          ).as('entitiesRequestInternal');
        });

        cy.visit(boardPageUrl);

        cy.wait('@entitiesRequestInternal');
      });

      it('detail button click should load details Board page', () => {
        cy.get(entityDetailsButtonSelector).first().click();
        cy.getEntityDetailsHeading('board');
        cy.get(entityDetailsBackButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardPageUrlPattern);
      });

      it('edit button click should load edit Board page and go back', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('Board');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardPageUrlPattern);
      });

      it('edit button click should load edit Board page and save', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('Board');
        cy.get(entityCreateSaveButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardPageUrlPattern);
      });

      it('last delete button click should delete instance of Board', () => {
        cy.get(entityDeleteButtonSelector).last().click();
        cy.getEntityDeleteDialogHeading('board').should('exist');
        cy.get(entityConfirmDeleteButtonSelector).click();
        cy.wait('@deleteEntityRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(204);
        });
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', boardPageUrlPattern);

        board = undefined;
      });
    });
  });

  describe('new Board page', () => {
    beforeEach(() => {
      cy.visit(`${boardPageUrl}`);
      cy.get(entityCreateButtonSelector).click();
      cy.getEntityCreateUpdateHeading('Board');
    });

    it('should create an instance of Board', () => {
      cy.get(`[data-cy="name"]`).type('including');
      cy.get(`[data-cy="name"]`).should('have.value', 'including');

      cy.get(`[data-cy="description"]`).type('../fake-data/blob/hipster.txt');
      cy.get(`[data-cy="description"]`).invoke('val').should('match', new RegExp('../fake-data/blob/hipster.txt'));

      cy.get(`[data-cy="createdAt"]`).type('2026-12-12T04:24');
      cy.get(`[data-cy="createdAt"]`).blur();
      cy.get(`[data-cy="createdAt"]`).should('have.value', '2026-12-12T04:24');

      cy.get(entityCreateSaveButtonSelector).click();

      cy.wait('@postEntityRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(201);
        board = response.body;
      });
      cy.wait('@entitiesRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(200);
      });
      cy.url().should('match', boardPageUrlPattern);
    });
  });
});
