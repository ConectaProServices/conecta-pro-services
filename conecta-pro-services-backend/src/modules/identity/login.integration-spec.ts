import { createHash, randomUUID } from 'node:crypto';
import { HttpStatus, type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';

import { AppModule } from '../../app.module.js';
import { DomainHttpExceptionFilter } from '../../common/filters/domain-http-exception.filter.js';
import {
  assertTestDatabaseIdentity,
  createTestDataSource,
  readTestDatabaseConfig,
  type TestDatabaseConfig,
} from '../../../test/helpers/test-data-source.js';

const TEST_ORIGIN = 'http://localhost:5173';
const SESSION_COOKIE_NAME = 'conectapro.sid';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password.';
const DATABASE_ENV_KEYS = ['DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_PASSWORD', 'DB_NAME', 'FRONTEND_ORIGIN'] as const;

describe('POST /auth/login — integração end-to-end com PostgreSQL de teste (UC06 F04)', () => {
  let app: INestApplication | undefined;
  let dataSource: DataSource | undefined;
  let config: TestDatabaseConfig;
  let activeUser: { userId: string; email: string; password: string };
  let blockedUser: { userId: string; email: string; password: string };
  const createdUserIds: string[] = [];
  const originalEnvironment = new Map(DATABASE_ENV_KEYS.map((key) => [key, process.env[key]]));

  beforeAll(async () => {
    config = readTestDatabaseConfig();
    dataSource = createTestDataSource(config);
    await dataSource.initialize();
    await assertTestDatabaseIdentity(dataSource, config);
    await dataSource.runMigrations({ transaction: 'each' });

    process.env.DB_HOST = config.host;
    process.env.DB_PORT = String(config.port);
    process.env.DB_USERNAME = config.username;
    process.env.DB_PASSWORD = config.password;
    process.env.DB_NAME = config.database;
    process.env.FRONTEND_ORIGIN = TEST_ORIGIN;

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalFilters(new DomainHttpExceptionFilter());
    await app.init();

    activeUser = await registerTestUser('active');
    blockedUser = await registerTestUser('blocked');
    createdUserIds.push(activeUser.userId, blockedUser.userId);
    await dataSource.query(`UPDATE identity.users SET status = 'BLOCKED' WHERE "userId" = $1`, [blockedUser.userId]);
  });

  afterAll(async () => {
    try {
      if (dataSource?.isInitialized && createdUserIds.length > 0) {
        const [sessionsTable] = (await dataSource.query(
          `SELECT to_regclass('identity.sessions') AS name`,
        )) as { name: string | null }[];
        if (sessionsTable?.name) {
          await dataSource.query('DELETE FROM identity.sessions WHERE "userId" = ANY($1)', [createdUserIds]);
        }
        await dataSource.query('DELETE FROM identity.users WHERE "userId" = ANY($1)', [createdUserIds]);
      }
      await app?.close();
      if (dataSource?.isInitialized) {
        await dataSource.destroy();
      }
    } finally {
      for (const key of DATABASE_ENV_KEYS) {
        const originalValue = originalEnvironment.get(key);
        if (originalValue === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = originalValue;
        }
      }
    }
  });

  it('should create an eight-hour server session and return the approved cookie (CA09)', async () => {
    if (!app || !dataSource) {
      throw new Error('Test application and database must be initialized before the request.');
    }

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', TEST_ORIGIN)
      .send({ email: activeUser.email, password: activeUser.password })
      .expect(HttpStatus.OK);

    expect(response.body).toEqual({
      userId: activeUser.userId,
      email: activeUser.email,
      role: 'CLIENT',
    });

    const cookieHeader = response.headers['set-cookie']?.[0];
    expect(cookieHeader).toBeDefined();
    if (!cookieHeader) {
      throw new Error('Login response must set the session cookie.');
    }

    expect(cookieHeader).toContain(`${SESSION_COOKIE_NAME}=`);
    expect(cookieHeader).toContain('HttpOnly');
    expect(cookieHeader).toContain('SameSite=Lax');
    expect(cookieHeader).toContain('Path=/');
    expect(cookieHeader).toContain('Max-Age=28800');
    expect(cookieHeader).not.toContain('Secure');

    const token = cookieHeader.split(';', 1)[0]?.slice(SESSION_COOKIE_NAME.length + 1);
    if (!token) {
      throw new Error('Login response must include a non-empty session token.');
    }
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const [persistedSession] = await dataSource.query(
      'SELECT "sessionId", "userId", "tokenHash", "createdAt", "expiresAt" FROM identity.sessions WHERE "tokenHash" = $1',
      [tokenHash],
    );

    expect(persistedSession).toMatchObject({
      userId: activeUser.userId,
      tokenHash,
    });
    expect(persistedSession.sessionId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(new Date(persistedSession.expiresAt).getTime() - new Date(persistedSession.createdAt).getTime()).toBe(
      SESSION_TTL_MS,
    );
    await dataSource.query('DELETE FROM identity.sessions WHERE "tokenHash" = $1', [tokenHash]);
  });

  it('should reject an incorrect password with a generic unauthorized response and no cookie (CA10)', async () => {
    if (!app) {
      throw new Error('Test application must be initialized before the request.');
    }

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', TEST_ORIGIN)
      .send({ email: activeUser.email, password: randomUUID() })
      .expect(HttpStatus.UNAUTHORIZED);

    expect(response.body.message).toBe(INVALID_CREDENTIALS_MESSAGE);
    expect(response.headers['set-cookie']).toBeUndefined();
    await expectNoSessionsForUser(activeUser.userId);
  });

  it('should reject an unknown email with the same generic unauthorized response and no cookie (CA10)', async () => {
    if (!app || !dataSource) {
      throw new Error('Test application and database must be initialized before the request.');
    }

    const email = `missing-${randomUUID()}@example.com`;
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', TEST_ORIGIN)
      .send({ email, password: randomUUID() })
      .expect(HttpStatus.UNAUTHORIZED);

    expect(response.body.message).toBe(INVALID_CREDENTIALS_MESSAGE);
    expect(response.headers['set-cookie']).toBeUndefined();
    const sessions = await dataSource.query(
      `SELECT session."sessionId" FROM identity.sessions AS session
       JOIN identity.users AS account ON account."userId" = session."userId"
       WHERE account.email = $1`,
      [email],
    );
    expect(sessions).toHaveLength(0);
  });

  it('should reject a blocked account with the same generic unauthorized response and no cookie (CA10)', async () => {
    if (!app) {
      throw new Error('Test application must be initialized before the request.');
    }

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', TEST_ORIGIN)
      .send({ email: blockedUser.email, password: blockedUser.password })
      .expect(HttpStatus.UNAUTHORIZED);

    expect(response.body.message).toBe(INVALID_CREDENTIALS_MESSAGE);
    expect(response.headers['set-cookie']).toBeUndefined();
    await expectNoSessionsForUser(blockedUser.userId);
  });

  it('should reject login from an unapproved origin without creating a session (RN01)', async () => {
    if (!app || !dataSource) {
      throw new Error('Test application and database must be initialized before the request.');
    }

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', 'https://untrusted.example')
      .send({ email: activeUser.email, password: activeUser.password })
      .expect(HttpStatus.FORBIDDEN);

    expect(response.headers['set-cookie']).toBeUndefined();
    await expectNoSessionsForUser(activeUser.userId);
  });

  async function expectNoSessionsForUser(userId: string): Promise<void> {
    if (!dataSource) {
      throw new Error('Test database must be initialized before checking sessions.');
    }

    const sessions = await dataSource.query(
      'SELECT "sessionId" FROM identity.sessions WHERE "userId" = $1',
      [userId],
    );
    expect(sessions).toHaveLength(0);
  }

  async function registerTestUser(prefix: string): Promise<{ userId: string; email: string; password: string }> {
    if (!app) {
      throw new Error('Test application must be initialized before registering fixture users.');
    }

    const email = `${prefix}-${randomUUID()}@example.com`;
    const password = randomUUID();
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', TEST_ORIGIN)
      .send({ email, password })
      .expect(HttpStatus.CREATED);

    return { userId: response.body.userId as string, email, password };
  }
});
