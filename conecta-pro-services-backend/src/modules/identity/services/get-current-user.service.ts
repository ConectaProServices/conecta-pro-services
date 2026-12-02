import { createHash } from 'node:crypto';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  SESSION_REPOSITORY,
  type ISessionRepository,
} from '../repositories/session.repository.interface.js';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../repositories/user.repository.interface.js';

export interface CurrentUserProfile {
  userId: string;
  email: string;
  role: 'CLIENT' | 'PROVIDER';
}

@Injectable()
export class GetCurrentUserService {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: ISessionRepository,
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  async getCurrentUser(
    sessionToken: string | undefined,
  ): Promise<CurrentUserProfile> {
    if (!sessionToken) {
      throw new UnauthorizedException('Authentication required.');
    }

    const tokenHash = createHash('sha256').update(sessionToken).digest('hex');
    const session = await this.sessionRepository.findByTokenHash(tokenHash);
    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt.getTime() <= Date.now()
    ) {
      throw new UnauthorizedException('Authentication required.');
    }

    const user = await this.userRepository.findById(session.userId);
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Authentication required.');
    }

    return {
      userId: user.userId,
      email: user.email,
      role: user.role,
    };
  }
}
