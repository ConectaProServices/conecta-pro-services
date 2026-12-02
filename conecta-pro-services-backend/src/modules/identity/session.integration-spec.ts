import { createHash, randomUUID } from 'node:crypto';
import {
  HttpStatus,
  type INestApplication,
  ValidationPipe,
} from '@nestjs/common';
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
const DATABASE_ENV_KEYS = [
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_NAME',
  'FRONTEND_ORIGIN',
] as const;

describe('GET /auth/me and POST /auth/logout — integração end-to-end (UC06 F05)', () => {
  let app: INestApplication | undefined;
  let dataSource: DataSource | undefined;
  let config: TestDatabaseConfig;
  let activeUser: { userId: string; email: string; password: string };
  const originalEnvironment = new Map(
    DATABASE_ENV_KEYS.map((key) => [key, process.env[key]]),
  );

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

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.useGlobalFilters(new DomainHttpExceptionFilter());
    await app.init();

    activeUser = await registerTestUser();
  });

  afterAll(async () => {
    try {
      if (dataSource?.isInitialized && activeUser?.userId) {
        await dataSource.query(
          'DELETE FROM identity.sessions WHERE "userId" = $1',
          [activeUser.userId],
        );
        await dataSource.query(
          'DELETE FROM identity.users WHERE "userId" = $1',
          [activeUser.userId],
        );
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

  it('should return the public profile for a valid session without renewing its expiry (CA11)', async () => {
    if (!app || !dataSource) {
      throw new Error(
        'Test application and database must be initialized before the request.',
      );
    }

    const { cookie, tokenHash } = await loginWithCookie();
    const [before] = await dataSource.query(
      'SELECT "expiresAt" FROM identity.sessions WHERE "tokenHash" = $1',
      [tokenHash],
    );

    const response = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect(HttpStatus.OK);

    expect(response.body).toEqual({
      userId: activeUser.userId,
      email: activeUser.email,
      role: 'CLIENT',
    });

    const [after] = await dataSource.query(
      'SELECT "expiresAt" FROM identity.sessions WHERE "tokenHash" = $1',
      [tokenHash],
    );
    expect(after.expiresAt).toEqual(before.expiresAt);
  });

  it('should reject a missing session cookie (CA11)', async () => {
    if (!app) {
      throw new Error(
        'Test application must be initialized before the request.',
      );
    }

    await request(app.getHttpServer())
      .get('/auth/me')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should reject an expired session and keep its expiration unchanged (CA11)', async () => {
    if (!app || !dataSource) {
      throw new Error(
        'Test application and database must be initialized before the request.',
      );
    }

    const { cookie, tokenHash } = await loginWithCookie();
    const expiredAt = new Date(Date.now() - 1000);
    await dataSource.query(
      'UPDATE identity.sessions SET "expiresAt" = $1 WHERE "tokenHash" = $2',
      [expiredAt, tokenHash],
    );

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect(HttpStatus.UNAUTHORIZED);

    const [session] = await dataSource.query(
      'SELECT "expiresAt" FROM identity.sessions WHERE "tokenHash" = $1',
      [tokenHash],
    );
    expect(new Date(session.expiresAt).getTime()).toBeLessThan(Date.now());
  });

  it('should reject a revoked session (CA11)', async () => {
    if (!app || !dataSource) {
      throw new Error(
        'Test application and database must be initialized before the request.',
      );
    }

    const { cookie, tokenHash } = await loginWithCookie();
    await dataSource.query(
      'UPDATE identity.sessions SET "revokedAt" = now() WHERE "tokenHash" = $1',
      [tokenHash],
    );

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should revoke the session, clear the cookie, and make the session unusable (CA12)', async () => {
    if (!app || !dataSource) {
      throw new Error(
        'Test application and database must be initialized before the request.',
      );
    }

    const { cookie, tokenHash } = await loginWithCookie();
    const response = await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Origin', TEST_ORIGIN)
      .set('Cookie', cookie)
      .expect(HttpStatus.NO_CONTENT);

    const clearCookie = response.headers['set-cookie']?.[0];
    expect(clearCookie).toContain(`${SESSION_COOKIE_NAME}=`);
    expect(clearCookie).toContain('HttpOnly');
    expect(clearCookie).toContain('SameSite=Lax');
    expect(clearCookie).toContain('Path=/');
    expect(clearCookie).toContain('Max-Age=0');

    const [session] = await dataSource.query(
      'SELECT "revokedAt" FROM identity.sessions WHERE "tokenHash" = $1',
      [tokenHash],
    );
    expect(session.revokedAt).toBeInstanceOf(Date);

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should make logout idempotent when no valid session cookie is present (CA12)', async () => {
    if (!app) {
      throw new Error(
        'Test application must be initialized before the request.',
      );
    }

    const first = await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Origin', TEST_ORIGIN)
      .expect(HttpStatus.NO_CONTENT);
    const second = await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Origin', TEST_ORIGIN)
      .expect(HttpStatus.NO_CONTENT);

    expect(first.headers['set-cookie']?.[0]).toContain('Max-Age=0');
    expect(second.headers['set-cookie']?.[0]).toContain('Max-Age=0');
  });

  it('should reject logout from an unapproved origin without revoking the session (RN01)', async () => {
    if (!app || !dataSource) {
      throw new Error(
        'Test application and database must be initialized before the request.',
      );
    }

    const { cookie, tokenHash } = await loginWithCookie();
    await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Origin', 'https://untrusted.example')
      .set('Cookie', cookie)
      .expect(HttpStatus.FORBIDDEN);

    const [session] = await dataSource.query(
      'SELECT "revokedAt" FROM identity.sessions WHERE "tokenHash" = $1',
      [tokenHash],
    );
    expect(session.revokedAt).toBeNull();
  });

  async function registerTestUser(): Promise<{
    userId: string;
    email: string;
    password: string;
  }> {
    if (!app) {
      throw new Error(
        'Test application must be initialized before registering fixture users.',
      );
    }

    const email = `f05-${randomUUID()}@example.com`;
    const password = randomUUID();
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', TEST_ORIGIN)
      .send({ email, password })
      .expect(HttpStatus.CREATED);

    if (typeof response.body.userId !== 'string') {
      throw new Error(
        'Registration response must include the fixture user ID.',
      );
    }
    return { userId: response.body.userId, email, password };
  }

  async function loginWithCookie(): Promise<{
    cookie: string;
    tokenHash: string;
  }> {
    if (!app) {
      throw new Error(
        'Test application must be initialized before creating a test session.',
      );
    }

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', TEST_ORIGIN)
      .send({ email: activeUser.email, password: activeUser.password })
      .expect(HttpStatus.OK);
    const setCookie = response.headers['set-cookie']?.[0];
    if (!setCookie) {
      throw new Error('Login response must set the session cookie.');
    }

    const cookie = setCookie.split(';', 1)[0];
    if (!cookie.startsWith(`${SESSION_COOKIE_NAME}=`)) {
      throw new Error('Login response must set the expected session cookie.');
    }
    const token = cookie.slice(SESSION_COOKIE_NAME.length + 1);

    return {
      cookie,
      tokenHash: createHash('sha256').update(token).digest('hex'),
    };
  }
});
