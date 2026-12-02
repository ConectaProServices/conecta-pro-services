import { createHash, randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type {
  ISessionRepository,
  SessionRecord,
} from '../repositories/session.repository.interface.js';
import type {
  IUserRepository,
  UserAccount,
} from '../repositories/user.repository.interface.js';
import { GetCurrentUserService } from './get-current-user.service.js';

const SESSION_TOKEN = 'valid-session-token';

function createSession(overrides: Partial<SessionRecord> = {}): SessionRecord {
  return {
    sessionId: randomUUID(),
    userId: randomUUID(),
    tokenHash: createHash('sha256').update(SESSION_TOKEN).digest('hex'),
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 60_000),
    revokedAt: null,
    ...overrides,
  };
}

function createUser(overrides: Partial<UserAccount> = {}): UserAccount {
  return {
    userId: randomUUID(),
    email: `client-${randomUUID()}@example.com`,
    passwordHash: '$argon2id$private-hash',
    role: 'CLIENT',
    status: 'ACTIVE',
    ...overrides,
  };
}

function createService(
  session: SessionRecord | null,
  user: UserAccount | null,
) {
  const findByTokenHash = vi.fn(async () => session);
  const findById = vi.fn(async () => user);
  const sessionRepository: ISessionRepository = {
    save: vi.fn(async (record) => record),
    findByTokenHash,
    revokeByTokenHash: vi.fn(async () => undefined),
  };
  const userRepository: IUserRepository = {
    save: vi.fn(async (account) => account),
    findByEmail: vi.fn(async () => null),
    findById,
  };
  return {
    service: new GetCurrentUserService(sessionRepository, userRepository),
    findByTokenHash,
    findById,
  };
}

describe('GetCurrentUserService.getCurrentUser (UC06 F05)', () => {
  it('returns only public fields for a valid session', async () => {
    const user = createUser();
    const { service, findByTokenHash, findById } = createService(
      createSession({ userId: user.userId }),
      user,
    );

    await expect(service.getCurrentUser(SESSION_TOKEN)).resolves.toEqual({
      userId: user.userId,
      email: user.email,
      role: user.role,
    });

    expect(findByTokenHash).toHaveBeenCalledWith(
      createHash('sha256').update(SESSION_TOKEN).digest('hex'),
    );
    expect(findById).toHaveBeenCalledWith(user.userId);
  });

  it('rejects missing, unknown, expired, or revoked sessions', async () => {
    const expiredSession = createSession({
      expiresAt: new Date(Date.now() - 1),
    });
    const revokedSession = createSession({ revokedAt: new Date() });
    await expect(
      createService(null, createUser()).service.getCurrentUser(SESSION_TOKEN),
    ).rejects.toMatchObject({
      status: 401,
    });
    await expect(
      createService(createSession(), createUser()).service.getCurrentUser(
        undefined,
      ),
    ).rejects.toMatchObject({
      status: 401,
    });

    for (const session of [expiredSession, revokedSession]) {
      await expect(
        createService(session, createUser()).service.getCurrentUser(
          SESSION_TOKEN,
        ),
      ).rejects.toMatchObject({
        status: 401,
      });
    }
  });

  it('rejects a user who is no longer active', async () => {
    const blockedUser = createUser({ status: 'BLOCKED' });
    const { service } = createService(
      createSession({ userId: blockedUser.userId }),
      blockedUser,
    );

    await expect(service.getCurrentUser(SESSION_TOKEN)).rejects.toMatchObject({
      status: 401,
    });
  });
});
