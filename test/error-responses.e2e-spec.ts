import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types.js';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { HttpExceptionFilter } from '../src/common/filter/http-exception/http-exception.filter.js';

describe('Consistent error responses (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  function expectErrorEnvelope(
    body: Record<string, unknown>,
    statusCode: number,
    path: string,
  ): void {
    expect(body).toMatchObject({
      success: false,
      statusCode,
      error: expect.anything(),
      timestamp: expect.any(String),
      path,
    });
    expect(Number.isNaN(Date.parse(body.timestamp as string))).toBe(false);
  }

  it('returns the same envelope for validation 400 errors', async () => {
    const response = await request(app.getHttpServer())
      .post('/courses')
      .set('x-authenticated', 'true')
      .send({})
      .expect(400);

    expectErrorEnvelope(response.body, 400, '/courses');
    expect(response.body.error).toBe('Bad Request');
    expect(Array.isArray(response.body.message)).toBe(true);
  });

  it('returns the same envelope for 404 Not Found errors', async () => {
    const response = await request(app.getHttpServer())
      .get('/courses/999')
      .expect(404);

    expectErrorEnvelope(response.body, 404, '/courses/999');
    expect(response.body.message).toBe('Course with ID 999 not found');
    expect(response.body.error).toBe('Not Found');
  });

  it('returns the same envelope for 409 Conflict errors', async () => {
    const response = await request(app.getHttpServer())
      .delete('/categories/1')
      .expect(409);

    expectErrorEnvelope(response.body, 409, '/categories/1');
    expect(response.body.error).toBe('Conflict');
  });

  it('returns the same envelope for intentional 500 HTTP errors', async () => {
    const response = await request(app.getHttpServer())
      .get('/product/server-error')
      .expect(500);

    expectErrorEnvelope(response.body, 500, '/product/server-error');
    expect(response.body.message).toBe('something went wrong');
    expect(response.body.error).toBe('Internal Server Error');
  });
});
