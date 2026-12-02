import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type { IPasswordHasher } from '../ports/password-hasher.interface.js';
import type { IUserRepository, UserAccount } from '../repositories/user.repository.interface.js';
import { RegisterUserService } from './register-user.service.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe('RegisterUserService.register (UC06 F03)', () => {
    it('should register an active Client account with valid credentials (CA06)', async () => {
        const normalizedEmail = `client-${randomUUID()}@example.com`;
        const input = { email: ` ${normalizedEmail.toUpperCase()} `, password: randomUUID() };
        const passwordHash = '$argon2id$test-hash';
        const saveMock = vi.fn(async (user: UserAccount) => user);
        const hashMock = vi.fn(async () => passwordHash);
        const userRepository: IUserRepository = {
            save: saveMock,
            findByEmail: vi.fn(async () => null),
            findById: vi.fn(async () => null),
        };
        const passwordHasher: IPasswordHasher = {
            hash: hashMock,
            verify: vi.fn(async () => false),
        };
        const service = new RegisterUserService(userRepository, passwordHasher);

        const registeredUser = await service.register(input);

        expect(registeredUser.userId).toMatch(UUID_PATTERN);
        expect(registeredUser.email).toBe(normalizedEmail);
        expect(registeredUser.passwordHash).toBe(passwordHash);
        expect(registeredUser.passwordHash).not.toBe(input.password);
        expect(registeredUser.role).toBe('CLIENT');
        expect(registeredUser.status).toBe('ACTIVE');
        expect(hashMock).toHaveBeenCalledWith(input.password);
        expect(saveMock).toHaveBeenCalledWith(registeredUser);
    });
});
