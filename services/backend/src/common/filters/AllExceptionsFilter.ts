import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof Error
        ? exception.message
        : 'FLY_SYS_999: Internal Server Error';

    // Parse structured FLY_* code if available
    const errorCodeMatch = message.match(/(FLY_[A-Z]+_\d+)/);
    const errorCode = errorCodeMatch ? errorCodeMatch[1] : 'FLY_SYS_500';

    response.status(status).json({
      success: false,
      statusCode: status,
      data: null,
      error: {
        code: errorCode,
        message: message,
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  }
}
