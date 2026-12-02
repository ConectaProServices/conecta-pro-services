import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { PASSWORD_HASHER, type IPasswordHasher } from '../ports/password-hasher.interface.js';
import { SESSION_REPOSITORY, type ISessionRepository } from '../repositories/session.repository.interface.js';
import { USER_REPOSITORY, type IUserRepository, type UserAccount } from '../repositories/user.repository.interface.js';
import { SESSION_TTL_MS } from '../cookies/session-cookie.js';

export interface LoginUserInput {
  email: string;
  password: string;
}

export interface LoginUserResult {
  user: UserAccount;
  sessionToken: string;
}

const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password.';

@Injectable()
export class LoginUserService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: IPasswordHasher,
    @Inject(SESSION_REPOSITORY) private readonly sessionRepository: ISessionRepository,
  ) {}

  async login(input: LoginUserInput): Promise<LoginUserResult> {
    const user = await this.userRepository.findByEmail(input.email.trim().toLowerCase());
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const passwordMatches = await this.passwordHasher.verify(user.passwordHash, input.password);
    if (!passwordMatches) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const sessionToken = randomBytes(32).toString('base64url');
    const createdAt = new Date();
    await this.sessionRepository.save({
      sessionId: randomUUID(),
      userId: user.userId,
      tokenHash: createHash('sha256').update(sessionToken).digest('hex'),
      createdAt,
      expiresAt: new Date(createdAt.getTime() + SESSION_TTL_MS),
      revokedAt: null,
    });

    return { user, sessionToken };
  }
}
