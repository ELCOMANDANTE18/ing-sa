import {
  accountMenuSelector,
  errorLoginSelector,
  logoutItemSelector,
  passwordLoginSelector,
  submitLoginSelector,
  usernameLoginSelector,
} from '../support/commands';

describe('E2E-1 login por la interfaz', () => {
  beforeEach(() => {
    cy.intercept('POST', '/api/authenticate').as('authenticate');
    cy.visit('/login');
  });

  const signIn = (username: string, password: string): void => {
    cy.get(usernameLoginSelector).type(username);
    cy.get(passwordLoginSelector).type(password);
    cy.get(submitLoginSelector).click();
  };

  it('con credenciales inválidas muestra un mensaje de error', () => {
    signIn('admin', 'clave-incorrecta');

    cy.wait('@authenticate').its('response.statusCode').should('eq', 401);
    cy.get(errorLoginSelector).should('be.visible');
  });

  it('con credenciales válidas muestra el menú de usuario', () => {
    signIn('admin', 'admin');

    cy.wait('@authenticate').its('response.statusCode').should('eq', 200);
    cy.get(accountMenuSelector).click();
    cy.get(logoutItemSelector).should('be.visible');
  });
});
