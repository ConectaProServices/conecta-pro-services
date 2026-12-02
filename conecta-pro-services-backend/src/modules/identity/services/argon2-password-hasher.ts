import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';
import type { IPasswordHasher } from '../ports/password-hasher.interface.js';

@Injectable()
export class Argon2PasswordHasher implements IPasswordHasher {
  hash(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  verify(passwordHash: string, password: string): Promise<boolean> {
    return argon2.verify(passwordHash, password);
  }
}
