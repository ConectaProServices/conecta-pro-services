// src/common/filters/domain-http-exception.filter.ts
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

import { CatalogServiceNotFoundException } from '../exceptions/catalog-service-not-found.exception.js';
import { SchedulingTooSoonException } from '../exceptions/scheduling-too-soon.exception.js';
import { SchedulingConflictException } from '../exceptions/scheduling-conflict.exception.js';
import { SchedulingNotFoundException } from '../exceptions/scheduling-not-found-exception.js';
import { SchedulingAlreadyConfirmedException } from '../exceptions/scheduling-already-confirmed.exception.js';
import { ServiceNotAvailableException } from '../exceptions/service-not-available.exception.js';
import { SameParticipantSchedulingException } from '../exceptions/same-participant-scheduling.exception.js';
import { CustomerDailySchedulingLimitException } from '../exceptions/customer-daily-scheduling-limit.exception.js';
import { UserEmailAlreadyExistsException } from '../exceptions/user-email-already-exists.exception.js';

const DOMAIN_EXCEPTION_STATUS = new Map<any, HttpStatus>([
  [CatalogServiceNotFoundException, HttpStatus.NOT_FOUND],
  [SchedulingNotFoundException, HttpStatus.NOT_FOUND],
  [ServiceNotAvailableException, HttpStatus.UNPROCESSABLE_ENTITY],
  [SchedulingTooSoonException, HttpStatus.UNPROCESSABLE_ENTITY],
  [SchedulingConflictException, HttpStatus.CONFLICT],
  [CustomerDailySchedulingLimitException, HttpStatus.CONFLICT],
  [SchedulingAlreadyConfirmedException, HttpStatus.CONFLICT],
  [SameParticipantSchedulingException, HttpStatus.UNPROCESSABLE_ENTITY],
  [UserEmailAlreadyExistsException, HttpStatus.CONFLICT],
]);

@Catch()
export class DomainHttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    // Exceções HTTP do próprio Nest (ex.: 400 do ValidationPipe) mantêm status e corpo originais.
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      return response
        .status(exception.getStatus())
        .json(typeof body === 'string' ? { statusCode: exception.getStatus(), message: body } : body);
    }

    const status = this.resolveStatus(exception);

    if (status !== undefined) {
      const error = exception as Error;
      return response.status(status).json({
        statusCode: status,
        error: error.name,
        message: error.message,
      });
    }

    // Log para erros inesperados
    console.error('❌ [DomainHttpExceptionFilter] Erro não mapeado:', exception);

    const isDev = process.env.NODE_ENV !== 'production';
    const message = exception instanceof Error ? exception.message : 'Internal Server Error';

    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'InternalServerError',
      message: isDev ? message : 'Erro interno do servidor',
    });
  }

  private resolveStatus(exception: unknown): HttpStatus | undefined {
    for (const [exceptionClass, status] of DOMAIN_EXCEPTION_STATUS) {
      if (exception instanceof exceptionClass) {
        return status;
      }
    }
    return undefined;
  }
}