import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import {
  SESSION_REPOSITORY,
  type ISessionRepository,
} from '../repositories/session.repository.interface.js';

@Injectable()
export class LogoutUserService {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: ISessionRepository,
  ) {}

  async logout(sessionToken: string | undefined): Promise<void> {
    if (!sessionToken) {
      return;
    }

    const tokenHash = createHash('sha256').update(sessionToken).digest('hex');
    await this.sessionRepository.revokeByTokenHash(tokenHash, new Date());
  }
}
