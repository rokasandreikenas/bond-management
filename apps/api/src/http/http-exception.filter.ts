import type { ValidationErrorResponse } from '@bond/contract';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

const isErrorBody = (body: unknown): body is ValidationErrorResponse =>
  typeof body === 'object' &&
  body !== null &&
  'message' in body &&
  'errors' in body;

// Every error response has the same shape: { message, errors }.
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      response
        .status(exception.getStatus())
        .json(
          isErrorBody(body) ? body : { message: exception.message, errors: [] },
        );
      return;
    }

    this.logger.error(exception);
    response
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: 'Internal server error', errors: [] });
  }
}
