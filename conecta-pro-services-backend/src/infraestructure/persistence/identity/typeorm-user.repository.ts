import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { UserEmailAlreadyExistsException } from '../../../common/exceptions/user-email-already-exists.exception.js';
import type {
  IUserRepository,
  UserAccount,
} from '../../../modules/identity/repositories/user.repository.interface.js';
import { UserEntity } from '../../../modules/identity/entities/user.orm-entity.js';

const UNIQUE_VIOLATION = '23505';
const USER_EMAIL_UNIQUE_INDEX = 'UQ_users_email';

@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {}

  async save(user: UserAccount): Promise<UserAccount> {
    try {
      return await this.repository.save(user);
    } catch (error) {
      if (this.isEmailUniqueViolation(error)) {
        throw new UserEmailAlreadyExistsException();
      }
      throw error;
    }
  }

  findByEmail(email: string): Promise<UserAccount | null> {
    return this.repository.findOneBy({ email });
  }

  findById(userId: string): Promise<UserAccount | null> {
    return this.repository.findOneBy({ userId });
  }

  private isEmailUniqueViolation(error: unknown): boolean {
    if (typeof error !== 'object' || error === null) {
      return false;
    }

    const candidate = error as Record<string, unknown>;
    const driverError = candidate.driverError;
    const databaseError =
      typeof driverError === 'object' && driverError !== null
        ? (driverError as Record<string, unknown>)
        : candidate;

    return (
      databaseError.code === UNIQUE_VIOLATION &&
      databaseError.constraint === USER_EMAIL_UNIQUE_INDEX
    );
  }
}
