import request from 'supertest';
import app from '../src/app';
import { applyTestDatabaseHooks } from './test-db';
import { createTestUser, resetFeedData } from '../src/test-utils/factories';
import { prisma } from '../src/lib/prisma';
import { verifyToken } from '../src/utils/jwt';

describe('Auth', () => {
  applyTestDatabaseHooks({
    resetBeforeEach: true,
    resetAfterAll: true,
    disconnectAfterAll: true,
  });

  it('deve cadastrar um usuário com sucesso e criar sessão inicial com sessionId no JWT', async () => {
    const payload = {
      name: 'Test User',
      email: 'auth-signup@test.com',
      password: '123456',
    };

    const res = await request(app)
      .post('/auth/signup')
      .set('user-agent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)')
      .set('x-forwarded-for', '198.51.100.42')
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('user');
    expect(res.body).toHaveProperty('token');

    expect(res.body.user).toMatchObject({
      id: expect.any(String),
      name: payload.name,
      email: payload.email,
      createdAt: expect.any(String),
    });

    const decoded = verifyToken(res.body.token);
    expect(decoded.sessionId).toEqual(expect.any(String));

    const sessions = await prisma.$queryRaw<
      Array<{ id: string; ipAddress: string | null; deviceName: string | null }>
    >`
      SELECT "id", "ipAddress", "deviceName"
      FROM "UserSession"
      WHERE "userId" = ${res.body.user.id}
        AND "revokedAt" IS NULL
    `;

    expect(sessions).toHaveLength(1);
    expect(sessions[0]).toMatchObject({
      id: decoded.sessionId,
      ipAddress: '198.51.100.42',
      deviceName: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
    });
  });

  it('não deve permitir cadastro com e-mail duplicado', async () => {
    const payload = {
      name: 'Duplicate User',
      email: 'auth-duplicate@test.com',
      password: '123456',
    };

    await request(app).post('/auth/signup').send(payload);

    const res = await request(app).post('/auth/signup').send(payload);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: 'Já existe uma conta com este e-mail',
    });
  });

  it('deve fazer login com sucesso', async () => {
    const user = {
      name: 'Login User',
      email: 'auth-login@test.com',
      password: '123456',
    };

    await createTestUser(user);

    const res = await request(app).post('/auth/login').send({
      email: user.email,
      password: user.password,
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('user');
    expect(res.body).toHaveProperty('token');

    expect(res.body.user).toMatchObject({
      id: expect.any(String),
      name: user.name,
      email: user.email,
      createdAt: expect.any(String),
    });

    const sessions = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT "id"
      FROM "UserSession"
      WHERE "userId" = ${res.body.user.id}
        AND "revokedAt" IS NULL
    `;

    expect(sessions).toHaveLength(1);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('deve registrar dados do dispositivo ao fazer login', async () => {
    const user = {
      name: 'Login Device User',
      email: 'auth-login-device@test.com',
      password: '123456',
    };

    await createTestUser(user);

    const res = await request(app)
      .post('/auth/login')
      .set('x-forwarded-for', '203.0.113.10')
      .send({
        email: user.email,
        password: user.password,
        deviceName: 'iPhone 15',
        platform: 'ios',
      });

    const [session] = await prisma.$queryRaw<
      Array<{
        deviceName: string | null;
        platform: string | null;
        ipAddress: string | null;
        revokedAt: Date | null;
      }>
    >`
      SELECT "deviceName", "platform", "ipAddress", "revokedAt"
      FROM "UserSession"
      WHERE "userId" = ${res.body.user.id}
      LIMIT 1
    `;

    expect(res.status).toBe(200);
    expect(session).toMatchObject({
      deviceName: 'iPhone 15',
      platform: 'ios',
      ipAddress: '203.0.113.10',
      revokedAt: null,
    });
  });

  it('deve falhar no login com senha incorreta', async () => {
    await createTestUser({
      name: 'Wrong Password User',
      email: 'auth-wrong-password@test.com',
      password: '123456',
    });

    const res = await request(app).post('/auth/login').send({
      email: 'auth-wrong-password@test.com',
      password: 'wrongpassword',
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: 'E-mail ou senha inválidos',
    });
  });

  it('deve falhar no login quando o usuário não existir', async () => {
    await resetFeedData();

    const res = await request(app).post('/auth/login').send({
      email: 'not-found@test.com',
      password: '123456',
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: 'E-mail ou senha inválidos',
    });
  });

  it('deve falhar no login quando o usuario estiver deletado', async () => {
    const user = await createTestUser({
      name: 'Deleted User',
      email: 'auth-deleted-user@test.com',
      password: '123456',
    });

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    const res = await request(app).post('/auth/login').send({
      email: 'auth-deleted-user@test.com',
      password: '123456',
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: 'E-mail ou senha inválidos',
    });
  });

  it('deve aplicar rate limit (HTTP 429) após 5 tentativas de login por minuto para o mesmo IP + e-mail', async () => {
    await createTestUser({
      name: 'Rate Limit User',
      email: 'auth-ratelimit@test.com',
      password: '123456',
    });

    for (let i = 0; i < 5; i += 1) {
      const attempt = await request(app).post('/auth/login').send({
        email: 'auth-ratelimit@test.com',
        password: 'wrong-password',
      });
      expect(attempt.status).toBe(400);
    }

    const blockedAttempt = await request(app).post('/auth/login').send({
      email: 'auth-ratelimit@test.com',
      password: '123456',
    });

    expect(blockedAttempt.status).toBe(429);
    expect(blockedAttempt.body).toMatchObject({
      code: 'RATE_LIMIT_EXCEEDED',
    });
  });
});
