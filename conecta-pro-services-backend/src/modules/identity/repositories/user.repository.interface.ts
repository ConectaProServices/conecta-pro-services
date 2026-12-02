export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface UserAccount {
    userId: string;
    email: string;
    passwordHash: string;
    role: 'CLIENT' | 'PROVIDER';
    status: 'ACTIVE' | 'BLOCKED';
}

export interface IUserRepository {
    save(user: UserAccount): Promise<UserAccount>;
    findByEmail(email: string): Promise<UserAccount | null>;
    findById(userId: string): Promise<UserAccount | null>;
}
