import { ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

describe('Backend API', () => {
  let app: Awaited<ReturnType<TestingModule['createNestApplication']>>;

  beforeAll(async () => {
    delete process.env.DATABASE_URL;
    delete process.env.R2_ACCOUNT_ID;
    delete process.env.R2_ACCESS_KEY_ID;
    delete process.env.R2_SECRET_ACCESS_KEY;
    delete process.env.R2_BUCKET;

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('reports health', async () => {
    const response = await request(app.getHttpServer()).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('registers, logs in, and manages an owned project', async () => {
    const register = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'editor@example.com', password: 'secure-pass', name: 'Editor' });
    expect(register.status).toBe(201);
    expect(register.body.accessToken).toBeTruthy();

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'editor@example.com', password: 'secure-pass' });
    expect(login.status).toBe(201);
    const token = login.body.accessToken as string;

    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.email).toBe('editor@example.com');

    const create = await request(app.getHttpServer())
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'First project', description: 'Test project' });
    expect(create.status).toBe(201);

    const list = await request(app.getHttpServer())
      .get('/projects')
      .set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('rejects invalid registration input', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'not-an-email', password: 'short' });
    expect(response.status).toBe(400);
  });
});
