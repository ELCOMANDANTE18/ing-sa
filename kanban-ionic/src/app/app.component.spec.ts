import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { environment } from '../environments/environment';

import { authInterceptor } from './core/auth.interceptor';
import { Connection } from './core/connection.service';
import { errorMessage } from './core/errors';

describe('autenticación y errores', () => {
  let http: HttpClient;
  let server: HttpTestingController;
  const url = `${environment.apiUrl}/api/boards`;

  beforeEach(() => {
    localStorage.setItem('kanban-token', 'abc');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => localStorage.clear());

  it('agrega el token a los pedidos a la API', () => {
    http.get(url).subscribe();
    expect(server.expectOne(url).request.headers.get('Authorization')).toBe('Bearer abc');
  });

  it('con un 401 borra el token y vuelve al login', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    http.get(url).subscribe({ error: () => undefined });
    server.expectOne(url).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('kanban-token')).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });

  it('muestra el motivo del límite WIP', () => {
    const detail = 'La columna En curso alcanzó su límite WIP (3)';
    expect(errorMessage(new HttpErrorResponse({ status: 400, error: { message: 'error.wiplimit', detail } }))).toBe(
      detail,
    );
    expect(errorMessage(new HttpErrorResponse({ status: 0 }))).toBe('No hay conexión con el servidor');
  });
});

describe('modo sin conexión', () => {
  afterEach(() => vi.restoreAllMocks());

  it('sigue los eventos online y offline del navegador', () => {
    const connection = TestBed.inject(Connection);
    window.dispatchEvent(new Event('offline'));
    expect(connection.online()).toBe(false);
    window.dispatchEvent(new Event('online'));
    expect(connection.online()).toBe(true);
  });

  it('trata el 504 del service worker como falta de conexión', () => {
    expect(errorMessage(new HttpErrorResponse({ status: 504 }))).toBe('No hay conexión con el servidor');
  });
});
