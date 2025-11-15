import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  ConflictException,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';

interface HttpExceptionResponse {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

// Type guard untuk check apakah object punya property tertentu
function isHttpExceptionResponse(
  value: unknown,
): value is HttpExceptionResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    ('message' in value || 'error' in value || 'statusCode' in value)
  );
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

@Catch()
export class CustomExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = 500;
    let message = 'Internal Server Error';
    let errors: Array<{ field: string; message: string }> | undefined;

    // Handle BadRequestException
    if (exception instanceof BadRequestException) {
      status = 400;
      message = 'Validation failed';

      const exceptionResponse = exception.getResponse();
      if (isHttpExceptionResponse(exceptionResponse)) {
        if (isStringArray(exceptionResponse.message)) {
          errors = exceptionResponse.message.map((msg) => ({
            field: 'general',
            message: msg,
          }));
        } else if (typeof exceptionResponse.message === 'string') {
          errors = [{ field: 'general', message: exceptionResponse.message }];
        }
      }
    } else if (exception instanceof UnauthorizedException) {
      status = 401;
      message = 'Unauthorized';
    } else if (exception instanceof NotFoundException) {
      status = 404;
      message = 'Resource not found';
    } else if (exception instanceof ConflictException) {
      status = 409;
      message = exception.message || 'Conflict';
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.message || 'HTTP Exception';

      const exceptionResponse = exception.getResponse();
      if (
        isHttpExceptionResponse(exceptionResponse) &&
        typeof exceptionResponse.message === 'string'
      ) {
        message = exceptionResponse.message;
      }
    } else if (exception instanceof Error) {
      status = 500;
      message = exception.message || 'Internal Server Error';
    }

    response.status(status).json({
      success: false,
      code: status,
      message,
      errors,
    });
  }
}
