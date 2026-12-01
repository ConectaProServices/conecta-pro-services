import { HttpStatus, type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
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
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATABASE_ENV_KEYS = ['DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_PASSWORD', 'DB_NAME', 'FRONTEND_ORIGIN'] as const;

describe('POST /auth/register — integração end-to-end com PostgreSQL de teste (UC06 F03)', () => {
  let app: INestApplication | undefined;
  let dataSource: DataSource | undefined;
  let config: TestDatabaseConfig;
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
  });

  afterAll(async () => {
    try {
      if (dataSource?.isInitialized) {
        for (const userId of createdUserIds) {
          await dataSource.query('DELETE FROM identity.users WHERE "userId" = $1', [userId]);
        }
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

  it('should register an active Client account with valid credentials and persist it (CA06)', async () => {
    if (!app || !dataSource) {
      throw new Error('Test application and database must be initialized before the request.');
    }

    const normalizedEmail = `client-${randomUUID()}@example.com`;
    const email = ` ${normalizedEmail.toUpperCase()} `;
    const password = randomUUID();

    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', TEST_ORIGIN)
      .send({ email, password })
      .expect(HttpStatus.CREATED);

    const userId = response.body.userId;
    createdUserIds.push(userId);

    expect(userId).toMatch(UUID_PATTERN);
    expect(response.body).toMatchObject({ userId, email: normalizedEmail, role: 'CLIENT' });
    expect(response.body).not.toHaveProperty('passwordHash');
    expect(response.headers['set-cookie']).toBeUndefined();

    const [persistedUser] = await dataSource.query(
      'SELECT "userId", email, "passwordHash", role, status FROM identity.users WHERE "userId" = $1',
      [userId],
    );
    expect(persistedUser).toMatchObject({
      userId,
      email: normalizedEmail,
      role: 'CLIENT',
      status: 'ACTIVE',
    });
    expect(persistedUser.passwordHash).toMatch(/^\$argon2id\$/);
    expect(persistedUser.passwordHash).not.toBe(password);
  });

  it('should reject invalid registration data without persisting an account (CA07)', async () => {
    if (!app || !dataSource) {
      throw new Error('Test application and database must be initialized before the request.');
    }

    const invalidEmail = `client-${randomUUID()}`;
    const shortPasswordEmail = `client-${randomUUID()}@example.com`;
    const shortPassword = randomUUID().slice(0, 7);

    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', TEST_ORIGIN)
      .send({ email: invalidEmail, password: randomUUID() })
      .expect(HttpStatus.BAD_REQUEST);

    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', TEST_ORIGIN)
      .send({ email: shortPasswordEmail, password: shortPassword })
      .expect(HttpStatus.BAD_REQUEST);

    const persistedUsers = await dataSource.query(
      'SELECT email FROM identity.users WHERE email IN ($1, $2)',
      [invalidEmail, shortPasswordEmail],
    );
    expect(persistedUsers).toHaveLength(0);
  });

  it('should reject registration from an unapproved origin without persisting an account (RN01)', async () => {
    if (!app || !dataSource) {
      throw new Error('Test application and database must be initialized before the request.');
    }

    const email = `client-${randomUUID()}@example.com`;
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', 'https://untrusted.example')
      .send({ email, password: randomUUID() })
      .expect(HttpStatus.FORBIDDEN);

    expect(response.body.statusCode).toBe(HttpStatus.FORBIDDEN);
    const persistedUsers = await dataSource.query(
      'SELECT email FROM identity.users WHERE email = $1',
      [email],
    );
    expect(persistedUsers).toHaveLength(0);
  });

  it('should reject registration with an existing email (CA08)', async () => {
    if (!app || !dataSource) {
      throw new Error('Test application and database must be initialized before the request.');
    }

    const email = `client-${randomUUID()}@example.com`;
    const password = randomUUID();
    const created = await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', TEST_ORIGIN)
      .send({ email, password })
      .expect(HttpStatus.CREATED);

    const userId = created.body.userId;
    createdUserIds.push(userId);
    expect(userId).toMatch(UUID_PATTERN);

    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', TEST_ORIGIN)
      .send({ email: ` ${email.toUpperCase()} `, password: randomUUID() })
      .expect(HttpStatus.CONFLICT);

    const persistedUsers = await dataSource.query(
      'SELECT "userId" FROM identity.users WHERE email = $1',
      [email],
    );
    expect(persistedUsers).toEqual([{ userId }]);
  });
});
