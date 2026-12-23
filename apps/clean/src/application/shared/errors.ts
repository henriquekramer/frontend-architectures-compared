/**
 * Base dos erros que a aplicação entrega à presentation.
 * A mensagem é técnica (para log); o texto que a pessoa lê é escolhido pela presentation.
 */
export class AppError extends Error {
  constructor(message: string) {
    super(message)
    this.name = new.target.name
  }
}

/** Falha de rede ou erro 5xx: pode valer a pena tentar de novo. */
export class ServiceUnavailableError extends AppError {}

/** Pedido recusado sem significado de negócio (4xx): repetir não muda o resultado. */
export class RequestFailedError extends AppError {}

/** A sessão não vale mais (401 num endpoint autenticado). */
export class UnauthorizedError extends AppError {}
