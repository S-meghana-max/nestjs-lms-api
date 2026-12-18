import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    const isHttpException = exception instanceof HttpException;
    const status = isHttpException ? exception.getStatus() : 500;

    if (!isHttpException) {
      this.logger.error(
        'Unhandled exception',
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const exceptionResponse = isHttpException
      ? exception.getResponse()
      : undefined;
    const responseBody =
      typeof exceptionResponse === 'object' && exceptionResponse !== null
        ? (exceptionResponse as Record<string, unknown>)
        : undefined;
    const responseMessage = responseBody?.message;
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : typeof responseMessage === 'string' || Array.isArray(responseMessage)
          ? responseMessage
          : isHttpException
            ? exception.message
            : 'Internal server error';
    const error =
      typeof responseBody?.error === 'string'
        ? responseBody.error
        : status === 500
          ? 'Internal Server Error'
          : null;

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
