import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PASSWORD_HASHER, type IPasswordHasher } from '../ports/password-hasher.interface.js';
import { USER_REPOSITORY, type IUserRepository, type UserAccount } from '../repositories/user.repository.interface.js';

export interface RegisterUserInput {
    email: string;
    password: string;
}

@Injectable()
export class RegisterUserService {
    constructor(
        @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
        @Inject(PASSWORD_HASHER) private readonly passwordHasher: IPasswordHasher,
    ) {}

    async register(input: RegisterUserInput): Promise<UserAccount> {
        const user: UserAccount = {
            userId: randomUUID(),
            email: input.email.trim().toLowerCase(),
            passwordHash: await this.passwordHasher.hash(input.password),
            role: 'CLIENT',
            status: 'ACTIVE',
        };
        return this.userRepository.save(user);
    }
}
