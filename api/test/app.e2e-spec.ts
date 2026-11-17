/**
 * E2E tests against the real app + the seeded MySQL database.
 * Prerequisites: `docker compose up -d`, `npx prisma migrate deploy`, `npm run db:seed`.
 */
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { createApp } from '../src/main';

describe('Apex Digital API (e2e)', () => {
  let app: INestApplication<App>;
  const bob = {
    email: process.env.SEED_SUPERADMIN_EMAIL ?? 'bob@apex-digital.local',
    password: process.env.SEED_SUPERADMIN_PASSWORD ?? 'ApexBob!2026',
  };
  const alice = {
    email: process.env.SEED_CONTENT_EMAIL ?? 'alice@apex-digital.local',
    password: process.env.SEED_CONTENT_PASSWORD ?? 'ApexAlice!2026',
  };
  const login = async (creds: { email: string; password: string }) => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send(creds)
      .expect(200);
    return (res.body as { data: { accessToken: string } }).data.accessToken;
  };

  beforeAll(async () => {
    process.env.SWAGGER_ENABLED = 'false';
    app = await createApp();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health reports the database up', () =>
    request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect((res) => {
        expect((res.body as { data: { database: string } }).data.database).toBe(
          'up',
        );
      }));

  it('serves localised public content', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/public/home?locale=en')
      .expect(200);
    const body = res.body as {
      data: { page: { sections: Record<string, { title: string }> } };
    };
    expect(body.data.page.sections.hero.title).toContain('Apex');
  });

  it('rejects admin routes without a token', () =>
    request(app.getHttpServer()).get('/api/v1/admin/services').expect(401));

  it('lets the Content Creator manage content but not users', async () => {
    const token = await login(alice);
    await request(app.getHttpServer())
      .get('/api/v1/admin/services')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('lets the Super Admin manage users', async () => {
    const token = await login(bob);
    await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });
});
