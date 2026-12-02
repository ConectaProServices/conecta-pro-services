import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type { IPasswordHasher } from '../ports/password-hasher.interface.js';
import type { ISessionRepository, SessionRecord } from '../repositories/session.repository.interface.js';
import type { IUserRepository, UserAccount } from '../repositories/user.repository.interface.js';
import { LoginUserService } from './login-user.service.js';
import { SESSION_TTL_MS } from '../cookies/session-cookie.js';

const createUser = (status: UserAccount['status'] = 'ACTIVE'): UserAccount => ({
  userId: randomUUID(),
  email: `client-${randomUUID()}@example.com`,
  passwordHash: '$argon2id$test-hash',
  role: 'CLIENT',
  status,
});

describe('LoginUserService.login (UC06 F04)', () => {
  it('verifies credentials and persists only a hash of an eight-hour session token (CA09)', async () => {
    const user = createUser();
    const input = { email: ` ${user.email.toUpperCase()} `, password: randomUUID() };
    const findByEmailMock = vi.fn(async () => user);
    const verifyMock = vi.fn(async () => true);
    const saveMock = vi.fn(async (session: SessionRecord) => session);
    const userRepository: IUserRepository = {
      findByEmail: findByEmailMock,
      save: vi.fn(async (account) => account),
      findById: vi.fn(async () => null),
    };
    const passwordHasher: IPasswordHasher = {
      hash: vi.fn(async () => user.passwordHash),
      verify: verifyMock,
    };
    const sessionRepository: ISessionRepository = {
      save: saveMock,
      findByTokenHash: vi.fn(async () => null),
      revokeByTokenHash: vi.fn(async () => undefined),
    };
    const service = new LoginUserService(userRepository, passwordHasher, sessionRepository);

    const result = await service.login(input);

    expect(result.user).toEqual(user);
    expect(result.sessionToken).toHaveLength(43);
    expect(findByEmailMock).toHaveBeenCalledWith(user.email);
    expect(verifyMock).toHaveBeenCalledWith(user.passwordHash, input.password);
    expect(saveMock).toHaveBeenCalledOnce();
    const [session] = saveMock.mock.calls[0];
    expect(session.tokenHash).not.toBe(result.sessionToken);
    expect(session.userId).toBe(user.userId);
    expect(session.revokedAt).toBeNull();
    expect(session.expiresAt.getTime() - session.createdAt.getTime()).toBe(SESSION_TTL_MS);
  });

  it('returns the same unauthorized error for an unknown account, wrong password, or blocked account (CA10)', async () => {
    const activeUser = createUser();
    const blockedUser = createUser('BLOCKED');
    const findByEmailMock = vi.fn(async (email: string) => {
      if (email === activeUser.email) {
        return activeUser;
      }
      if (email === blockedUser.email) {
        return blockedUser;
      }
      return null;
    });
    const verifyMock = vi.fn(async (_hash: string, password: string) => password === 'correct-pass');
    const saveMock = vi.fn(async (session: SessionRecord) => session);
    const service = new LoginUserService(
      { findByEmail: findByEmailMock, save: vi.fn(async (account) => account), findById: vi.fn(async () => null) },
      { hash: vi.fn(async () => 'unused'), verify: verifyMock },
      {
        save: saveMock,
        findByTokenHash: vi.fn(async () => null),
        revokeByTokenHash: vi.fn(async () => undefined),
      },
    );

    const attempts = [
      { email: activeUser.email, password: 'wrong-pass' },
      { email: `missing-${randomUUID()}@example.com`, password: 'correct-pass' },
      { email: blockedUser.email, password: 'correct-pass' },
    ];

    for (const attempt of attempts) {
      await expect(service.login(attempt)).rejects.toMatchObject({
        status: 401,
        response: { message: 'Invalid email or password.' },
      });
    }
    expect(saveMock).not.toHaveBeenCalled();
  });
});
