import {
  ArgumentsHost,
  BadRequestException,
  ConflictException,
  HttpException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter.js';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let response: { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> };
  let json: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
    json = vi.fn();
    response = {
      status: vi.fn().mockReturnValue({ json }),
      json,
    };
  });

  function catchException(exception: unknown) {
    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
        getRequest: () => ({ url: '/audit' }),
      }),
    } as unknown as ArgumentsHost;

    filter.catch(exception, host);
  }

  function expectConsistentError(status: number, message: string | string[], error: string | null) {
    expect(response.status).toHaveBeenCalledWith(status);
    expect(json).toHaveBeenCalledWith({
      success: false,
      statusCode: status,
      message,
      error,
      timestamp: expect.any(String),
      path: '/audit',
    });
  }

  it('formats 400 validation errors while preserving the validation messages', () => {
    const validationException = new BadRequestException({
      message: ['name should not be empty', 'name must be a string'],
      error: 'Bad Request',
      statusCode: 400,
    });

    catchException(validationException);

    expectConsistentError(
      400,
      ['name should not be empty', 'name must be a string'],
      'Bad Request',
    );
  });

  it('formats 404 and 409 HTTP exceptions consistently', () => {
    catchException(new NotFoundException('Course not found'));
    expectConsistentError(404, 'Course not found', 'Not Found');

    json.mockClear();
    response.status.mockClear();
    catchException(new ConflictException('Category is in use'));
    expectConsistentError(409, 'Category is in use', 'Conflict');
  });

  it('preserves an intentional 500 HttpException message', () => {
    catchException(new InternalServerErrorException('Service unavailable'));
    expectConsistentError(500, 'Service unavailable', 'Internal Server Error');
  });

  it('formats unexpected errors without exposing internal messages or stack traces', () => {
    const loggerSpy = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const internalError = new Error('database password is secret');

    catchException(internalError);

    expectConsistentError(
      500,
      'Internal server error',
      'Internal Server Error',
    );
    const serializedResponse = JSON.stringify(json.mock.calls[0][0]);
    expect(serializedResponse).not.toContain(internalError.message);
    expect(serializedResponse).not.toContain(internalError.stack);
    expect(loggerSpy).toHaveBeenCalled();
    loggerSpy.mockRestore();
  });

  it('formats plain HttpException string responses', () => {
    catchException(new HttpException('Forbidden action', 403));
    expectConsistentError(403, 'Forbidden action', null);
  });
});
