import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types.js';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

describe('Categories and course-category relationship (e2e)', () => {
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

  it('GET /categories and GET /categories/:id retrieve categories', async () => {
    const all = await request(app.getHttpServer())
      .get('/categories')
      .expect(200);
    expect(all.body).toHaveLength(2);

    await request(app.getHttpServer())
      .get('/categories/1')
      .expect(200)
      .expect(({ body }) => expect(body.name).toBe('Frontend Development'));
    await request(app.getHttpServer()).get('/categories/999').expect(404);
    await request(app.getHttpServer()).get('/categories/0').expect(400);
    await request(app.getHttpServer()).get('/categories/not-an-id').expect(400);
  });

  it('POST /categories creates a category with a server-generated ID', async () => {
    const created = await request(app.getHttpServer())
      .post('/categories')
      .send({ name: 'Testing', description: 'Testing tools' })
      .expect(201);

    expect(created.body).toEqual({
      id: 3,
      name: 'Testing',
      description: 'Testing tools',
    });

    await request(app.getHttpServer())
      .post('/categories')
      .send({ id: 99, name: 'Invalid', description: 'Client ID' })
      .expect(400);
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: '', description: 'Empty name' })
      .expect(400);
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: 'Missing description' })
      .expect(400);
  });

  it('PATCH /categories/:id partially updates and rejects invalid updates', async () => {
    const updated = await request(app.getHttpServer())
      .patch('/categories/2')
      .send({ name: 'Backend' })
      .expect(200);

    expect(updated.body).toEqual({
      id: 2,
      name: 'Backend',
      description: 'Node.js, NestJS and backend technologies',
    });

    await request(app.getHttpServer()).patch('/categories/2').send({}).expect(400);
    await request(app.getHttpServer()).patch('/categories/2').expect(400);
    await request(app.getHttpServer())
      .patch('/categories/2')
      .send({ id: 99 })
      .expect(400);
    await request(app.getHttpServer())
      .patch('/categories/2')
      .send({ description: '' })
      .expect(400);
    await request(app.getHttpServer())
      .patch('/categories/999')
      .send({ name: 'Missing' })
      .expect(404);
  });

  it('DELETE /categories/:id deletes unreferenced categories and rejects missing IDs', async () => {
    const deleted = await request(app.getHttpServer())
      .delete('/categories/2')
      .expect(200);
    expect(deleted.body.id).toBe(2);

    await request(app.getHttpServer()).delete('/categories/999').expect(404);
    await request(app.getHttpServer()).get('/categories/2').expect(404);
  });

  it('validates course category references on create and patch without partial mutation', async () => {
    const validCourse = {
      title: 'NestJS',
      description: 'NestJS fundamentals',
      duration: 10,
      categoryId: 2,
    };
    const created = await request(app.getHttpServer())
      .post('/courses')
      .set('x-authenticated', 'true')
      .send(validCourse)
      .expect(201);
    expect(created.body.categoryId).toBe(2);

    await request(app.getHttpServer())
      .post('/courses')
      .set('x-authenticated', 'true')
      .send({ ...validCourse, categoryId: 999 })
      .expect(400);
    const afterInvalidCreate = await request(app.getHttpServer())
      .get('/courses')
      .expect(200);
    expect(afterInvalidCreate.body).toHaveLength(4);

    const updated = await request(app.getHttpServer())
      .patch('/courses/1')
      .send({ categoryId: 2 })
      .expect(200);
    expect(updated.body).toMatchObject({
      id: 1,
      title: 'React Advanced',
      description: 'Advanced React training',
      categoryId: 2,
    });

    await request(app.getHttpServer())
      .patch('/courses/1')
      .send({ categoryId: 999 })
      .expect(400);
    const unchanged = await request(app.getHttpServer())
      .get('/courses/1')
      .expect(200);
    expect(unchanged.body.categoryId).toBe(2);
    expect(unchanged.body.title).toBe('React Advanced');
  });

  it('prevents deleting a category while courses reference it', async () => {
    await request(app.getHttpServer()).delete('/categories/1').expect(409);

    await request(app.getHttpServer()).patch('/courses/1').send({ categoryId: 2 }).expect(200);
    await request(app.getHttpServer()).delete('/categories/2').expect(409);

    await request(app.getHttpServer())
      .delete('/courses/1')
      .set('x-authenticated', 'true')
      .expect(200);
    await request(app.getHttpServer()).delete('/categories/2').expect(200);
    await request(app.getHttpServer()).get('/courses/1').expect(404);
  });
});
