import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type { ISessionRepository } from '../repositories/session.repository.interface.js';
import { LogoutUserService } from './logout-user.service.js';

describe('LogoutUserService.logout (UC06 F05)', () => {
  it('revokes the session by the hash of its token', async () => {
    const revokeByTokenHash = vi.fn(async () => undefined);
    const sessionRepository: ISessionRepository = {
      save: vi.fn(async (session) => session),
      findByTokenHash: vi.fn(async () => null),
      revokeByTokenHash,
    };
    const service = new LogoutUserService(sessionRepository);
    const token = 'session-token';

    await service.logout(token);

    expect(revokeByTokenHash).toHaveBeenCalledWith(
      createHash('sha256').update(token).digest('hex'),
      expect.any(Date),
    );
  });

  it('does nothing when no session token is provided', async () => {
    const revokeByTokenHash = vi.fn(async () => undefined);
    const sessionRepository: ISessionRepository = {
      save: vi.fn(async (session) => session),
      findByTokenHash: vi.fn(async () => null),
      revokeByTokenHash,
    };
    const service = new LogoutUserService(sessionRepository);

    await service.logout(undefined);

    expect(revokeByTokenHash).not.toHaveBeenCalled();
  });
});
