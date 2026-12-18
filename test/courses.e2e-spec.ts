import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types.js';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

describe('Courses endpoints (e2e)', () => {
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
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /courses returns all courses', async () => {
    const response = await request(app.getHttpServer())
      .get('/courses')
      .expect(200);

    expect(response.body).toHaveLength(3);
    expect(response.body[0]).toMatchObject({ id: 1, title: 'React Advanced' });
  });

  it('GET /courses/:id returns a course and rejects invalid or missing IDs', async () => {
    await request(app.getHttpServer())
      .get('/courses/1')
      .expect(200)
      .expect(({ body }) => expect(body.id).toBe(1));

    for (const id of ['0', '-1', '1.5', 'abc']) {
      await request(app.getHttpServer()).get(`/courses/${id}`).expect(400);
    }

    await request(app.getHttpServer()).get('/courses/999').expect(404);
  });

  it('POST /courses creates one course with a server-generated ID', async () => {
    const created = await request(app.getHttpServer())
      .post('/courses')
      .set('x-authenticated', 'true')
      .send({
        title: 'NestJS',
        description: 'NestJS fundamentals',
        duration: 12,
        categoryId: 2,
      })
      .expect(201);

    expect(created.body).toEqual({
      id: 4,
      title: 'NestJS',
      description: 'NestJS fundamentals',
      duration: 12,
      categoryId: 2,
    });
    const courses = await request(app.getHttpServer())
      .get('/courses')
      .expect(200);
    expect(courses.body).toHaveLength(4);
    expect(courses.body[3]).toEqual(created.body);
  });

  it('POST /courses rejects client IDs, missing fields, empty strings and invalid numbers', async () => {
    const validCourse = {
      title: 'NestJS',
      description: 'NestJS fundamentals',
      duration: 12,
      categoryId: 2,
    };

    await request(app.getHttpServer())
      .post('/courses')
      .set('x-authenticated', 'true')
      .send({ ...validCourse, id: 50 })
      .expect(400);
    await request(app.getHttpServer())
      .post('/courses')
      .set('x-authenticated', 'true')
      .send({})
      .expect(400);
    await request(app.getHttpServer())
      .post('/courses')
      .set('x-authenticated', 'true')
      .send({ ...validCourse, title: '' })
      .expect(400);
    await request(app.getHttpServer())
      .post('/courses')
      .set('x-authenticated', 'true')
      .send({ ...validCourse, duration: 0 })
      .expect(400);
    await request(app.getHttpServer())
      .post('/courses')
      .set('x-authenticated', 'true')
      .send({ ...validCourse, categoryId: 1.2 })
      .expect(400);
  });

  it('PATCH /courses/:id partially updates and rejects empty, invalid, ID, and missing-course updates', async () => {
    const updated = await request(app.getHttpServer())
      .patch('/courses/1')
      .send({ title: 'Updated React' })
      .expect(200);

    expect(updated.body).toEqual({
      id: 1,
      title: 'Updated React',
      description: 'Advanced React training',
      duration: 20,
      categoryId: 1,
    });

    await request(app.getHttpServer()).patch('/courses/1').send({}).expect(400);
    await request(app.getHttpServer()).patch('/courses/1').expect(400);
    await request(app.getHttpServer())
      .patch('/courses/1')
      .send({ id: 500 })
      .expect(400);
    await request(app.getHttpServer())
      .patch('/courses/1')
      .send({ duration: -1 })
      .expect(400);
    await request(app.getHttpServer())
      .patch('/courses/999')
      .send({ title: 'Missing' })
      .expect(404);
  });

  it('DELETE /courses/:id deletes an existing course', async () => {
    const deleted = await request(app.getHttpServer())
      .delete('/courses/2')
      .set('x-authenticated', 'true')
      .expect(200);

    expect(deleted.body.id).toBe(2);
    await request(app.getHttpServer()).get('/courses/2').expect(404);
    const remaining = await request(app.getHttpServer())
      .get('/courses')
      .expect(200);
    expect(remaining.body.map((course: { id: number }) => course.id)).toEqual([
      1,
      3,
    ]);
  });

  it('DELETE /courses/:id does not remove a course when the ID is missing', async () => {
    await request(app.getHttpServer())
      .delete('/courses/999')
      .set('x-authenticated', 'true')
      .expect(404);

    const remaining = await request(app.getHttpServer())
      .get('/courses')
      .expect(200);
    expect(remaining.body.map((course: { id: number }) => course.id)).toEqual([
      1,
      2,
      3,
    ]);
  });
});
