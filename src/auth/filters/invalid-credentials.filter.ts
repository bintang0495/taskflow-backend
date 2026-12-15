import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { InvalidCredentialsError } from '../domain/invalid-credentials.error.js';

// Satu-satunya tempat error domain auth diterjemahkan menjadi respons HTTP 401.
@Catch(InvalidCredentialsError)
export class InvalidCredentialsFilter implements ExceptionFilter {
  catch(invalidCredentialsError: InvalidCredentialsError, argumentsHost: ArgumentsHost): void {
    const response = argumentsHost.switchToHttp().getResponse<Response>();
    response.status(401).json({
      statusCode: 401,
      error: 'Unauthorized',
      message: invalidCredentialsError.message,
    });
  }
}
